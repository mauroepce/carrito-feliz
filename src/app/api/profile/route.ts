import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// PATCH /api/profile — actualiza el nombre del perfil del usuario autenticado.
export async function PATCH(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  let body: { name?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (name.length > 120) {
    return NextResponse.json({ error: "Nombre demasiado largo" }, { status: 400 });
  }

  // RLS garantiza que solo se actualice el propio perfil (auth.uid() = id).
  const { error } = await supabase
    .from("crvk_profiles")
    .update({ name: name || null, updated_at: new Date().toISOString() })
    .eq("id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
