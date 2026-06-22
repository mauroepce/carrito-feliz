import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { calcBoleta } from "@/lib/tax";

// POST /api/boletas — genera una boleta desde el carrito.
//
// El cliente envía solo { items: [{ id, qty }] }. Los precios se leen del
// catálogo en el servidor (NO se confía en los del cliente) y el impuesto se
// calcula con la tasa fija (ver lib/tax.ts), garantizando consistencia.
export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  let body: { items?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const rawItems = Array.isArray(body.items) ? body.items : [];
  // Normaliza { id, qty } y suma cantidades repetidas.
  const qtyById = new Map<string, number>();
  for (const it of rawItems) {
    if (it && typeof it === "object") {
      const id = (it as { id?: unknown }).id;
      const qty = Number((it as { qty?: unknown }).qty);
      if (typeof id === "string" && Number.isFinite(qty) && qty > 0) {
        qtyById.set(id, (qtyById.get(id) ?? 0) + Math.floor(qty));
      }
    }
  }

  if (qtyById.size === 0) {
    return NextResponse.json({ error: "Carrito vacío" }, { status: 400 });
  }

  // Lee los productos reales del catálogo (precio autoritativo).
  const ids = [...qtyById.keys()];
  const { data: productos, error: prodErr } = await supabase
    .from("crvk_productos")
    .select("id, name, precio")
    .in("id", ids);

  if (prodErr) {
    return NextResponse.json({ error: prodErr.message }, { status: 500 });
  }
  if (!productos || productos.length !== ids.length) {
    return NextResponse.json(
      { error: "Algún producto del carrito ya no existe" },
      { status: 400 }
    );
  }

  // Bruto = suma(precio_catalogo * cantidad). Impuesto/neto desde lib/tax.
  let bruto = 0;
  const itemRows = productos.map((p) => {
    const cantidad = qtyById.get(p.id)!;
    bruto += Number(p.precio) * cantidad;
    return {
      producto_id: p.id,
      nombre: p.name,
      precio: Number(p.precio),
      cantidad,
    };
  });

  const { total, impuesto, neto } = calcBoleta(bruto);

  // 1) cabecera de la boleta (RLS exige perfil_id = auth.uid())
  const { data: boleta, error: boletaErr } = await supabase
    .from("crvk_boletas")
    .insert({ perfil_id: user.id, total, impuesto, neto })
    .select("id")
    .single();

  if (boletaErr || !boleta) {
    return NextResponse.json(
      { error: boletaErr?.message ?? "No se pudo crear la boleta" },
      { status: 500 }
    );
  }

  // 2) detalle (snapshot). Si falla, limpiamos la cabecera para no dejar
  // boletas sin items.
  const { error: itemsErr } = await supabase
    .from("crvk_boleta_items")
    .insert(itemRows.map((r) => ({ ...r, boleta_id: boleta.id })));

  if (itemsErr) {
    await supabase.from("crvk_boletas").delete().eq("id", boleta.id);
    return NextResponse.json({ error: itemsErr.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, boleta_id: boleta.id, total, impuesto, neto });
}
