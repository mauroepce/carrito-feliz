import { createClient } from "@/lib/supabase/server";
import { SiteNav } from "@/components/site-nav";
import { ProfileClient } from "./profile-client";
import type { Boleta, Profile } from "@/lib/types";

export const metadata = { title: "Mi perfil" };

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { tab } = await searchParams;

  // Sin login: el middleware garantiza una sesión anónima. Si por carrera aún no
  // existe (p. ej. cookies bloqueadas), mostramos un estado vacío amable.
  if (!user) {
    return (
      <div className="min-h-screen bg-ink-800">
        <SiteNav />
        <main className="mx-auto max-w-3xl px-4 py-10">
          <div className="rounded-xl border border-dashed border-ink-600 bg-ink-700/30 p-12 text-center text-ink-300">
            Iniciando sesión de invitado… recarga la página si no aparece tu perfil.
          </div>
        </main>
      </div>
    );
  }

  // Perfil (lo crea el trigger al registrarse) + historial de boletas con su
  // detalle (items snapshot) en un solo query.
  const [{ data: profile }, { data: boletas }] = await Promise.all([
    supabase
      .from("crvk_profiles")
      .select("id, name, created_at, updated_at")
      .eq("id", user.id)
      .single(),
    supabase
      .from("crvk_boletas")
      .select(
        "id, perfil_id, total, impuesto, neto, created_at, crvk_boleta_items(nombre, precio, cantidad)"
      )
      .eq("perfil_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <div className="min-h-screen bg-ink-800">
      <SiteNav />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <ProfileClient
          email={user.email ?? ""}
          profile={(profile as Profile) ?? null}
          boletas={(boletas as Boleta[]) ?? []}
          initialTab={tab === "boletas" ? "boletas" : "perfil"}
        />
      </main>
    </div>
  );
}
