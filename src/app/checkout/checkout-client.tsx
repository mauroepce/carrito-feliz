"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useCart, setQty, removeFromCart, clearCart, cartTotal } from "@/lib/cart";
import { formatPrice, productEmoji } from "@/lib/utils";
import { calcBoleta } from "@/lib/tax";
import { trackEvent } from "@/lib/posthog";

export function CheckoutClient() {
  const items = useCart();
  const bruto = cartTotal(items);
  const { total, impuesto, neto } = calcBoleta(bruto);

  const [generating, setGenerating] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerar() {
    setGenerating(true);
    setError("");
    try {
      const res = await fetch("/api/boletas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ id: i.id, qty: i.qty })),
        }),
      });
      if (res.status === 401) {
        throw new Error("No se pudo iniciar la sesión de invitado. Recarga la página.");
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No se pudo generar la boleta");
      trackEvent("boleta_generada", { total, impuesto, neto, items: items.length });
      clearCart();
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al generar la boleta");
    } finally {
      setGenerating(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-xl border border-brand-600 bg-glow-green p-10 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-brand-400" />
        <h1 className="mt-4 text-xl font-bold text-ink-50">¡Boleta generada!</h1>
        <p className="mx-auto mt-1 max-w-sm text-sm text-ink-200">
          Tu boleta quedó registrada con el desglose de impuesto. Puedes verla en
          tu historial.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            href="/profile?tab=boletas"
            className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
          >
            Ver historial
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-ink-600 px-5 py-2.5 text-sm font-medium text-ink-100 transition-colors hover:bg-ink-700"
          >
            Seguir comprando
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-ink-600 bg-ink-700/30 p-12 text-center">
        <ShoppingCart className="mx-auto h-10 w-10 text-ink-300" />
        <h1 className="mt-4 font-semibold text-ink-50">Tu carrito está vacío</h1>
        <p className="mx-auto mt-1 max-w-sm text-sm text-ink-300">
          Agrega productos desde el catálogo para generar una boleta.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
        >
          Ir al catálogo
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-ink-50">Carrito</h1>

      <div className="space-y-3">
        {items.map((it) => (
          <div
            key={it.id}
            className="flex items-center gap-4 rounded-xl border border-ink-600 bg-ink-700/50 p-4"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-ink-600 bg-ink-800 text-xl">
              <span role="img" aria-label={it.name}>
                {productEmoji(it.name)}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-ink-50">{it.name}</p>
              <p className="text-sm text-ink-300">{formatPrice(it.precio)} c/u</p>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-ink-600 bg-ink-800 p-1">
              <button
                onClick={() => setQty(it.id, it.qty - 1)}
                className="rounded p-1 text-ink-200 hover:bg-ink-700 hover:text-ink-50"
                aria-label="Quitar uno"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-6 text-center text-sm tabular-nums text-ink-50">
                {it.qty}
              </span>
              <button
                onClick={() => setQty(it.id, it.qty + 1)}
                className="rounded p-1 text-ink-200 hover:bg-ink-700 hover:text-ink-50"
                aria-label="Agregar uno"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="w-24 text-right font-semibold tabular-nums text-ink-50">
              {formatPrice(it.precio * it.qty)}
            </div>
            <button
              onClick={() => removeFromCart(it.id)}
              className="rounded p-2 text-ink-300 hover:bg-ink-700 hover:text-red-400"
              aria-label="Eliminar"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Desglose de la boleta */}
      <div className="mt-6 rounded-xl border border-ink-600 bg-ink-700/50 p-5">
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between text-ink-200">
            <span>Total a pagar (bruto)</span>
            <span className="tabular-nums text-ink-100">{formatPrice(total)}</span>
          </div>
          <div className="flex items-center justify-between text-ink-200">
            <span>Impuesto (15%)</span>
            <span className="tabular-nums text-ink-100">{formatPrice(impuesto)}</span>
          </div>
          <div className="flex items-center justify-between border-t border-ink-600 pt-2 text-base font-bold text-ink-50">
            <span>Valor neto</span>
            <span className="tabular-nums">{formatPrice(neto)}</span>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <button
          onClick={handleGenerar}
          disabled={generating}
          className="mt-4 w-full rounded-lg bg-brand-600 py-3 text-sm font-semibold text-white shadow-glow-brand transition-colors hover:bg-brand-700 disabled:opacity-50"
        >
          {generating ? "Generando..." : "Generar boleta"}
        </button>
      </div>
    </div>
  );
}
