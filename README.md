# Carrito Feliz 🧾

Mini e-commerce de barrio: catálogo de productos → carrito → **generar boleta** con cálculo
automático de impuesto (15%) → historial de boletas con desglose.

**Demo en vivo:** https://carvuk.kindtools.co

---

## Casos de uso implementados

1. **Catálogo** — productos con nombre y precio (seed: Leche, Pan, Aceite). Lectura pública.
2. **Carrito** — agregar / quitar / cambiar cantidad. Vive solo en el front (localStorage).
3. **Generar boleta** — desde el carrito, calcula:
   - `Total (bruto)` = suma del carrito (lo que paga el cliente)
   - `Impuesto` = 15% del bruto
   - `Neto` = Total − Impuesto
   - Ej: carrito $4.200 → impuesto $630 → neto $3.570
4. **Historial** — lista de boletas; al abrir una, muestra los productos incluidos y el
   desglose neto / impuesto / total.
5. **Impuesto fijo 15%** — constante centralizada (`src/lib/tax.ts`) y calculada
   **en el servidor** (`POST /api/boletas` relee los precios del catálogo, ignora los del
   cliente para evitar manipulación).

> Sin login: cada visitante obtiene una **sesión anónima** automática (Supabase Anonymous
> Sign-in), así las boletas quedan aisladas por usuario vía RLS, sin pantallas de auth.

## Stack

- **Next.js 15** (App Router, React Server Components) + TypeScript
- **Tailwind CSS** (UI a mano, sin librería de componentes)
- **Supabase** (Postgres + Auth anónima + RLS)
- Deploy en **Vercel**

## Modelo de datos

Migración en [`supabase/migrations/001_schema.sql`](supabase/migrations/001_schema.sql):

- `crvk_profiles` — 1 por usuario (auth), creado por trigger.
- `crvk_productos` — catálogo (`name`, `precio`). Lectura pública.
- `crvk_boletas` — cabecera con montos (`total`, `impuesto`, `neto`).
- `crvk_boleta_items` — detalle **snapshot** del carrito (nombre y precio copiados, para que
  el historial sea inmutable aunque el catálogo cambie después).

*(Las tablas usan prefijo `crvk_` porque el proyecto Supabase es compartido.)*

## Correr local

Requiere **Node 18+** (hay `.nvmrc` con 20).

```bash
npm install
cp .env.example .env.local   # ya trae la URL + publishable key públicas
npm run dev
```

Abre http://localhost:3000 → catálogo → agrega productos → **Carrito** → *Generar boleta*
→ revisa el **historial** en *Mi perfil → Ver boletas*.

## Estructura

```
src/
  app/
    page.tsx                 # catálogo (RSC)
    checkout/                # carrito + generar boleta
    profile/                 # perfil + historial de boletas (tabs)
    api/boletas/route.ts     # genera boleta (cálculo server-side)
    api/profile/route.ts     # actualiza nombre del perfil
  components/                # site-nav, product-card
  lib/
    cart.ts                  # carrito en localStorage
    tax.ts                   # tasa fija 15% + cálculo
    supabase/                # clientes + middleware (sesión anónima)
```
