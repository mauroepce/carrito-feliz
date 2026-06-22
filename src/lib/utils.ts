import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Precio en CLP (contexto chileno, igual que honorarios-cl). El campo precio es
// numeric(12,2); lo redondeamos al peso para mostrar.
export function formatPrice(value: number): string {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(value);
}

// Emoji "imagen" del producto según su nombre. Sin assets ni red ni licencias.
// Coincidencia por palabra clave; fallback genérico para productos nuevos.
const PRODUCT_EMOJI: Array<[RegExp, string]> = [
  [/leche/i, "🥛"],
  [/pan/i, "🍞"],
  [/aceite/i, "🫒"],
  [/agua/i, "💧"],
  [/huevo/i, "🥚"],
  [/arroz/i, "🍚"],
  [/caf[eé]/i, "☕"],
  [/az[uú]car/i, "🧂"],
];

export function productEmoji(name: string): string {
  for (const [re, emoji] of PRODUCT_EMOJI) {
    if (re.test(name)) return emoji;
  }
  return "🛒";
}
