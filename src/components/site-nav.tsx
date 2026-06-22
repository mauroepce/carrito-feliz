"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart, cartCount } from "@/lib/cart";

const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "Prueba Carvuk";

export function SiteNav() {
  const items = useCart();
  const count = cartCount(items);

  return (
    <nav className="border-b border-ink-600 bg-ink-800/80 backdrop-blur sticky top-0 z-10">
      <div className="mx-auto max-w-5xl px-4 py-4 flex items-center justify-between">
        <Link href="/" className="text-lg font-bold text-ink-50">
          {appName}
        </Link>
        <div className="flex items-center gap-4">
          <Link
            href="/profile"
            className="text-sm text-ink-200 hover:text-ink-50 transition-colors"
          >
            Mi perfil
          </Link>
          <Link
            href="/checkout"
            className="relative flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 transition-colors"
          >
            <ShoppingCart className="h-4 w-4" />
            Carrito
            {count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink-50 px-1 text-xs font-bold text-ink-800">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
}
