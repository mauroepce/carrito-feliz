-- prueba-carvuk ("Carrito Feliz") — tablas prefijadas crvk_ para compartir el
-- proyecto Supabase central de Revenue Lab.

-- ── perfil: 1 por usuario (auth.users) ───────────────────────────────────────
create table if not exists crvk_profiles (
  id          uuid primary key references auth.users on delete cascade,
  name        text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table crvk_profiles enable row level security;
create policy "crvk: users read own profile" on crvk_profiles for select using (auth.uid() = id);
create policy "crvk: users update own profile" on crvk_profiles for update using (auth.uid() = id);

-- al crearse un usuario en auth.users, se le crea su perfil
create or replace function crvk_handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.crvk_profiles (id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

create or replace trigger crvk_on_auth_user_created
  after insert on auth.users
  for each row execute procedure crvk_handle_new_user();

-- ── catálogo de productos (name + precio) ────────────────────────────────────
create table if not exists crvk_productos (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  precio      numeric(12,2) not null check (precio >= 0),
  created_at  timestamptz not null default now()
);

alter table crvk_productos enable row level security;
-- catálogo de lectura pública; escritura vía service role (seed/admin)
create policy "crvk: productos public read" on crvk_productos for select using (true);

-- ── boletas: documento generado desde el carrito ─────────────────────────────
-- total = bruto (lo que paga el cliente) · impuesto = 15% del bruto · neto = total - impuesto
create table if not exists crvk_boletas (
  id          uuid primary key default gen_random_uuid(),
  perfil_id   uuid references crvk_profiles (id) on delete cascade not null,
  total       numeric(12,2) not null check (total >= 0),
  impuesto    numeric(12,2) not null check (impuesto >= 0),
  neto        numeric(12,2) not null check (neto >= 0),
  created_at  timestamptz not null default now()
);

alter table crvk_boletas enable row level security;
create policy "crvk: users CRUD own boletas" on crvk_boletas for all using (auth.uid() = perfil_id);
create index crvk_boletas_perfil_idx on crvk_boletas (perfil_id, created_at desc);

-- ── detalle de boleta: snapshot de los productos del carrito al generarla ─────
-- Guardamos nombre/precio como snapshot para que el historial sea inmutable
-- aunque el producto cambie o se borre del catálogo después.
create table if not exists crvk_boleta_items (
  id          uuid primary key default gen_random_uuid(),
  boleta_id   uuid references crvk_boletas (id) on delete cascade not null,
  producto_id uuid references crvk_productos (id) on delete set null,
  nombre      text not null,
  precio      numeric(12,2) not null check (precio >= 0),
  cantidad    integer not null check (cantidad > 0),
  created_at  timestamptz not null default now()
);

alter table crvk_boleta_items enable row level security;
create policy "crvk: users read own boleta items" on crvk_boleta_items for select
  using (exists (select 1 from crvk_boletas b where b.id = boleta_id and b.perfil_id = auth.uid()));
create policy "crvk: users insert own boleta items" on crvk_boleta_items for insert
  with check (exists (select 1 from crvk_boletas b where b.id = boleta_id and b.perfil_id = auth.uid()));
create index crvk_boleta_items_boleta_idx on crvk_boleta_items (boleta_id);

-- ── seed: catálogo de ejemplo (solo si está vacío, idempotente) ──────────────
insert into crvk_productos (name, precio)
select v.name, v.precio
from (values ('Leche', 1100::numeric), ('Pan', 1500), ('Aceite', 2000)) as v(name, precio)
where not exists (select 1 from crvk_productos);
