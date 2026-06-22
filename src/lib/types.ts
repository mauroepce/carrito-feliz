// Tipos espejo de las tablas crvk_ (ver supabase/migrations/001_schema.sql).

export interface Producto {
  id: string;
  name: string;
  precio: number;
  created_at: string;
}

export interface Profile {
  id: string;
  name: string | null;
  created_at: string;
  updated_at: string;
}

export interface BoletaItem {
  id: string;
  boleta_id: string;
  producto_id: string | null;
  nombre: string;
  precio: number;
  cantidad: number;
}

export interface Boleta {
  id: string;
  perfil_id: string;
  total: number; // bruto
  impuesto: number;
  neto: number;
  created_at: string;
  // Cargado por join en el historial.
  crvk_boleta_items?: Pick<BoletaItem, "nombre" | "precio" | "cantidad">[];
}
