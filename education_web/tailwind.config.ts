import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand primary — dark navy
        primary: {
          DEFAULT: "#1a2340",
          light: "#243060",
          topbar: "#06142c",
          "topbar-mid": "#0a1f42",
          50:  "#f0f4ff",
          100: "#e0e7ff",
          200: "#c7d2fe",
          300: "#a5b4fc",
          400: "#818cf8",
          500: "#6366f1",
          600: "#4f46e5",
          700: "#1a2340",
          800: "#1a2340",
          900: "#0b1f3a",
        },
        // Brand accent — orange
        accent: {
          DEFAULT: "#f97316",
          hover: "#ea580c",
          light: "#ffd2b3",
          amber: "#f59e0b",
          "amber-hover": "#eb9800",
        },
        // Semantic badge colors (used in Badge component)
        badge: {
          blue:   { bg: "#dbeafe", text: "#1d4ed8" },
          green:  { bg: "#d1fae5", text: "#065f46" },
          yellow: { bg: "#fef3c7", text: "#92400e" },
          red:    { bg: "#fee2e2", text: "#991b1b" },
          purple: { bg: "#ede9fe", text: "#5b21b6" },
          white:  { bg: "#22c55e", text: "#ffffff" },
        },
        // UI neutrals
        background: "#ffffff",
        foreground: "#1e293b",
        muted: {
          DEFAULT: "#f8fafc",
          foreground: "#64748b",
        },
        border: "#e5e7eb",
        secondary: {
          DEFAULT: "#f5f6fa",
          foreground: "#475569",
        },
        ring: "#f97316",
        input: "#e5e7eb",
        // Extended slate
        slate: {
          950: "#020617",
        },
      },
      fontFamily: {
        sans: ["var(--font-poppins)", "Poppins", "sans-serif"],
        inter: ["var(--font-inter)", "Inter", "sans-serif"],
      },
      borderRadius: {
        xl:   "0.75rem",
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
      boxShadow: {
        soft:    "0 4px 20px rgba(0, 0, 0, 0.06)",
        "soft-lg": "0 8px 30px rgba(0, 0, 0, 0.1)",
      },
      spacing: {
        section:    "5rem",
        "section-lg": "6.25rem",
      },
      maxWidth: {
        container: "1280px",
      },
    },
  },
  plugins: [],
};

export default config;
