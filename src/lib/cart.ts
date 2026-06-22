"use client";

import { useEffect, useState } from "react";

// Carrito client-side (localStorage). Sin tabla de carrito en DB: el carrito vive
// en el navegador hasta el checkout, que crea la orden (mock por ahora, ver D3).

export interface CartItem {
  id: string;
  name: string;
  precio: number;
  qty: number;
}

const KEY = "crvk_cart";
// Evento propio para notificar cambios dentro de la misma pestaña
// (el evento "storage" del browser solo dispara entre pestañas distintas).
const EVENT = "crvk_cart_change";

function read(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

function write(items: CartItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(EVENT));
}

export function addToCart(item: Omit<CartItem, "qty">, qty = 1) {
  const items = read();
  const existing = items.find((i) => i.id === item.id);
  if (existing) {
    existing.qty += qty;
  } else {
    items.push({ ...item, qty });
  }
  write(items);
}

export function setQty(id: string, qty: number) {
  let items = read();
  if (qty <= 0) {
    items = items.filter((i) => i.id !== id);
  } else {
    const it = items.find((i) => i.id === id);
    if (it) it.qty = qty;
  }
  write(items);
}

export function removeFromCart(id: string) {
  write(read().filter((i) => i.id !== id));
}

export function clearCart() {
  write([]);
}

export function cartTotal(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.precio * i.qty, 0);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.qty, 0);
}

// Hook reactivo: re-renderiza ante cambios del carrito (misma pestaña u otra).
export function useCart(): CartItem[] {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    setItems(read()); // hidrata tras montar (evita mismatch SSR)
    const sync = () => setItems(read());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return items;
}
