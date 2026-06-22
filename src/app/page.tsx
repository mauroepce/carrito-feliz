import { Package } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { SiteNav } from "@/components/site-nav";
import { ProductCard } from "@/components/product-card";
import type { Producto } from "@/lib/types";

// Catálogo: lectura pública de crvk_productos (RLS permite select a todos).
export default async function HomePage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("crvk_productos")
    .select("id, name, precio, created_at")
    .order("name", { ascending: true });

  const productos = (data ?? []) as Producto[];

  return (
    <div className="min-h-screen bg-ink-800">
      <SiteNav />

      {/* Hero */}
      <section className="mx-auto max-w-5xl px-4 pt-16 pb-10 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-ink-50 sm:text-5xl">
          El catálogo, <span className="text-brand-400">simple</span>.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-ink-200">
          Elige tus productos, agrégalos al carrito y paga. Tus boletas quedan
          guardadas en tu perfil.
        </p>
      </section>

      {/* Catálogo */}
      <section className="mx-auto max-w-5xl px-4 pb-24">
        {error ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center text-sm text-red-400">
            No pudimos cargar el catálogo. Intenta de nuevo en un momento.
          </div>
        ) : productos.length === 0 ? (
          <div className="rounded-xl border border-dashed border-ink-600 bg-ink-700/30 p-12 text-center">
            <Package className="mx-auto h-10 w-10 text-ink-300" />
            <h2 className="mt-4 font-semibold text-ink-50">
              Aún no hay productos
            </h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-ink-300">
              Cuando se carguen productos en el catálogo, aparecerán aquí.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {productos.map((p) => (
              <ProductCard key={p.id} producto={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
