import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { PostHogProvider } from "@/components/posthog-provider";

const inter = Inter({ subsets: ["latin"] });

const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "Prueba Carvuk";
const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

const DESCRIPTION = "Catálogo de productos — compra simple y boletas.";

export const metadata: Metadata = {
  title: {
    default: appName,
    template: `%s | ${appName}`,
  },
  description: DESCRIPTION,
  metadataBase: new URL(appUrl),
  openGraph: {
    title: appName,
    description: DESCRIPTION,
    url: appUrl,
    siteName: appName,
    type: "website",
    locale: "es_CL",
  },
  twitter: {
    card: "summary_large_image",
    title: appName,
    description: DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="dark">
      <body className={`${inter.className} flex min-h-screen flex-col`}>
        <PostHogProvider>
          <div className="flex-1">{children}</div>
          <footer className="border-t border-ink-600 bg-ink-900 py-6">
            <div className="mx-auto max-w-5xl px-4 text-center text-sm text-ink-300">
              Un producto de{" "}
              <a
                href="https://kindtools.co"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-brand-400 hover:text-brand-300"
              >
                kindtools.co
              </a>
            </div>
          </footer>
        </PostHogProvider>
      </body>
    </html>
  );
}
