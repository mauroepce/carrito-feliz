"use client";

import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { addToCart } from "@/lib/cart";
import { formatPrice, productEmoji } from "@/lib/utils";
import { trackEvent } from "@/lib/posthog";
import type { Producto } from "@/lib/types";

export function ProductCard({ producto }: { producto: Producto }) {
  const [added, setAdded] = useState(false);

  function handleAdd() {
    addToCart({ id: producto.id, name: producto.name, precio: producto.precio });
    trackEvent("cart_add", { producto_id: producto.id, precio: producto.precio });
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  return (
    <div className="flex flex-col rounded-xl border border-ink-600 bg-ink-700/50 p-5 transition-colors hover:border-ink-500">
      <div className="mb-3 flex h-28 items-center justify-center rounded-lg border border-ink-600 bg-ink-800 text-6xl">
        <span role="img" aria-label={producto.name}>
          {productEmoji(producto.name)}
        </span>
      </div>
      <h3 className="font-semibold text-ink-50">{producto.name}</h3>
      <p className="mt-1 text-2xl font-bold tabular-nums text-brand-300">
        {formatPrice(producto.precio)}
      </p>
      <button
        onClick={handleAdd}
        className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
      >
        {added ? (
          <>
            <Check className="h-4 w-4" /> Agregado
          </>
        ) : (
          <>
            <Plus className="h-4 w-4" /> Agregar
          </>
        )}
      </button>
    </div>
  );
}
