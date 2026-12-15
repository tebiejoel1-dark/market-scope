import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./hooks/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        jakarta: ["var(--font-jakarta)", "\"Manrope Variable\"", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        border: "var(--border)",
        dyvox: {
          dark: "rgb(var(--dyvox-dark-rgb) / <alpha-value>)",
          darker: "rgb(var(--dyvox-darker-rgb) / <alpha-value>)",
          panel: "rgb(var(--dyvox-panel-rgb) / <alpha-value>)",
          panelHover: "rgb(var(--dyvox-panel-hover-rgb) / <alpha-value>)",
          border: "rgb(var(--dyvox-border-rgb) / <alpha-value>)",
          yellow: "rgb(var(--dyvox-yellow-rgb) / <alpha-value>)",
          yellowDark: "rgb(var(--dyvox-yellow-dark-rgb) / <alpha-value>)",
          brand: "rgb(var(--dyvox-brand-rgb) / <alpha-value>)",
          ink: "#09090B",
          text: "rgb(var(--dyvox-text-rgb) / <alpha-value>)",
          muted: "rgb(var(--dyvox-muted-rgb) / <alpha-value>)",
          mutedHover: "rgb(var(--dyvox-muted-hover-rgb) / <alpha-value>)",
          success: "rgb(var(--dyvox-success-rgb) / <alpha-value>)",
          warning: "rgb(var(--dyvox-warning-rgb) / <alpha-value>)",
          danger: "rgb(var(--dyvox-danger-rgb) / <alpha-value>)",
          info: "rgb(var(--dyvox-info-rgb) / <alpha-value>)",
          purple: "rgb(var(--dyvox-purple-rgb) / <alpha-value>)",
          cyan: "rgb(var(--dyvox-cyan-rgb) / <alpha-value>)",
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "dyvox-glow": "radial-gradient(ellipse 80% 50% at 50% 0%, rgb(var(--primary-rgb) / 0.09), transparent)",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        slideIn: {
          from: { opacity: "0", transform: "translateX(-16px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        radarSweep: {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
      },
      animation: {
        "fade-in": "fadeIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards",
        "slide-in": "slideIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards",
        shimmer: "shimmer 1.8s linear infinite",
        "spin-slow": "radarSweep 6s linear infinite",
        "radar-sweep": "radarSweep 2.4s linear infinite",
      },
      boxShadow: {
        "dyvox-glow": "0 0 24px rgb(var(--primary-rgb) / 0.22), 0 0 48px rgb(var(--primary-rgb) / 0.06)",
        "dyvox-card": "var(--dyvox-card-shadow)",
      },
    },
  },
  plugins: [],
};

export default config;
