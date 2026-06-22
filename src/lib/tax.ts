// Impuesto fijo del negocio: 15% del bruto, siempre, sin importar los productos.
// Centralizado aquí para que el cálculo sea consistente en front y back.
export const TAX_RATE = 0.15;

export interface BoletaTotals {
  total: number; // bruto: lo que paga el cliente (suma del carrito)
  impuesto: number; // 15% del bruto, redondeado al peso
  neto: number; // total - impuesto
}

// Calcula los montos de una boleta a partir del bruto (total del carrito).
// Ej: bruto 4200 → impuesto 630 → neto 3570.
export function calcBoleta(bruto: number): BoletaTotals {
  const total = Math.round(bruto);
  const impuesto = Math.round(total * TAX_RATE);
  const neto = total - impuesto;
  return { total, impuesto, neto };
}
