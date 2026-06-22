import { SiteNav } from "@/components/site-nav";
import { CheckoutClient } from "./checkout-client";

export const metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <div className="min-h-screen bg-ink-800">
      <SiteNav />
      <main className="mx-auto max-w-2xl px-4 py-10">
        <CheckoutClient />
      </main>
    </div>
  );
}
