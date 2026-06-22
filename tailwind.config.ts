import type { Config } from "tailwindcss";

// Paleta alineada con honorarios-cl: emerald "brand" + escala oscura "ink" + glow.
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Emerald green — acción primaria
        brand: {
          50: "#ecfdf5",
          100: "#d1fae5",
          200: "#a7f3d0",
          300: "#6ee7b7",
          400: "#34d399",
          500: "#10b981",
          600: "#10b981", // primary action
          700: "#059669", // hover
          800: "#047857",
          900: "#065f46",
          950: "#022c22",
        },
        // Escala oscura "ink" para superficies y estructura
        ink: {
          50: "#f9fafb", // text-primary on dark
          100: "#d1d5db", // text-secondary
          200: "#9ca3af", // text-muted
          300: "#6b7280", // text-faint
          400: "#4b5563",
          500: "#374151", // input borders
          600: "#1f2937", // border-soft / overlay
          700: "#111827", // bg-elevated
          800: "#0a0e1a", // bg-base / bg-surface
          900: "#070a13", // footer band
          950: "#020407",
        },
        // Acentos glow (cards destacadas)
        glow: {
          green: "#0d1f1a",
        },
      },
      boxShadow: {
        "glow-brand":
          "0 0 0 1px rgba(16,185,129,0.4), 0 0 24px -4px rgba(16,185,129,0.3)",
      },
    },
  },
  plugins: [],
};

export default config;
