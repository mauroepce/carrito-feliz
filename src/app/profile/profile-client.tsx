"use client";

import { useState } from "react";
import { ChevronDown, FileText, Receipt } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { trackEvent } from "@/lib/posthog";
import type { Boleta, Profile } from "@/lib/types";

type Tab = "perfil" | "boletas";

interface Props {
  email: string;
  profile: Profile | null;
  boletas: Boleta[];
  initialTab?: Tab;
}

export function ProfileClient({ email, profile, boletas, initialTab = "perfil" }: Props) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const [name, setName] = useState(profile?.name ?? "");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // Patrón de toggle segmentado de honorarios-cl.
  const segmentBtn = (active: boolean) =>
    `flex-1 flex items-center justify-center gap-2 rounded-md py-2 text-sm font-medium transition-colors ${
      active
        ? "bg-brand-600 text-white shadow-sm"
        : "text-ink-200 hover:text-ink-50 hover:bg-ink-700"
    }`;

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error al guardar");
      trackEvent("profile_updated", {});
      setMsg({ type: "ok", text: "Perfil actualizado" });
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Error al guardar",
      });
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-ink-500 bg-ink-700 px-3 py-2.5 text-sm text-ink-50 placeholder-ink-300 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 transition-colors";
  const labelClass = "block text-sm font-medium text-ink-100 mb-1.5";

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-ink-50">Mi perfil</h1>

      {/* Tabs */}
      <div className="mb-6 flex gap-1 rounded-lg border border-ink-600 bg-ink-800 p-1">
        <button onClick={() => setTab("perfil")} className={segmentBtn(tab === "perfil")}>
          <FileText className="h-4 w-4" /> Perfil
        </button>
        <button onClick={() => setTab("boletas")} className={segmentBtn(tab === "boletas")}>
          <Receipt className="h-4 w-4" /> Ver boletas
        </button>
      </div>

      {tab === "perfil" ? (
        <div className="rounded-xl border border-ink-600 bg-ink-700/50 p-6">
          <form onSubmit={saveName} className="space-y-4">
            {msg && (
              <div
                className={`rounded-lg border p-3 text-sm ${
                  msg.type === "ok"
                    ? "border-brand-600 bg-glow-green text-brand-300"
                    : "border-red-500/30 bg-red-500/10 text-red-400"
                }`}
              >
                {msg.text}
              </div>
            )}
            <div>
              <label className={labelClass}>Sesión</label>
              <input
                value={email || "Invitado (sesión anónima)"}
                disabled
                className={`${inputClass} opacity-60`}
              />
            </div>
            <div>
              <label className={labelClass}>Nombre</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tu nombre"
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-50"
            >
              {saving ? "Guardando..." : "Guardar cambios"}
            </button>
          </form>
        </div>
      ) : (
        <BoletasTab boletas={boletas} />
      )}
    </div>
  );
}

function BoletasTab({ boletas }: { boletas: Boleta[] }) {
  if (boletas.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-ink-600 bg-ink-700/30 p-12 text-center">
        <Receipt className="mx-auto h-10 w-10 text-ink-300" />
        <h2 className="mt-4 font-semibold text-ink-50">Sin boletas todavía</h2>
        <p className="mx-auto mt-1 max-w-sm text-sm text-ink-300">
          Genera una boleta desde el carrito y aparecerá aquí.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {boletas.map((b) => (
        <BoletaRow key={b.id} boleta={b} />
      ))}
    </div>
  );
}

function BoletaRow({ boleta }: { boleta: Boleta }) {
  const [open, setOpen] = useState(false);
  const items = boleta.crvk_boleta_items ?? [];

  return (
    <div className="overflow-hidden rounded-xl border border-ink-600 bg-ink-700/50">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-ink-700"
      >
        <div className="min-w-0">
          <p className="font-medium text-ink-50">
            Boleta <span className="font-mono text-xs text-ink-300">{boleta.id.slice(0, 8)}</span>
          </p>
          <p className="text-xs text-ink-300">
            {new Date(boleta.created_at).toLocaleDateString("es-CL", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}{" "}
            · {items.length} {items.length === 1 ? "producto" : "productos"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-semibold tabular-nums text-ink-50">
            {formatPrice(boleta.total)}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-ink-300 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </div>
      </button>

      {open && (
        <div className="border-t border-ink-600 px-4 py-3">
          {/* Productos */}
          <ul className="space-y-1.5 text-sm">
            {items.map((it, idx) => (
              <li key={idx} className="flex items-center justify-between text-ink-200">
                <span className="truncate">
                  {it.nombre}{" "}
                  <span className="text-ink-400">× {it.cantidad}</span>
                </span>
                <span className="tabular-nums text-ink-100">
                  {formatPrice(it.precio * it.cantidad)}
                </span>
              </li>
            ))}
          </ul>

          {/* Desglose */}
          <div className="mt-3 space-y-1 border-t border-ink-600 pt-3 text-sm">
            <div className="flex justify-between text-ink-200">
              <span>Total (bruto)</span>
              <span className="tabular-nums text-ink-100">{formatPrice(boleta.total)}</span>
            </div>
            <div className="flex justify-between text-ink-200">
              <span>Impuesto (15%)</span>
              <span className="tabular-nums text-ink-100">{formatPrice(boleta.impuesto)}</span>
            </div>
            <div className="flex justify-between font-bold text-ink-50">
              <span>Valor neto</span>
              <span className="tabular-nums">{formatPrice(boleta.neto)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
