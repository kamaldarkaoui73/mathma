import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1rem",
        sm: "1.5rem",
        lg: "2rem",
      },
      screens: {
        "2xl": "1280px",
      },
    },
    extend: {
      colors: {
        // Primary — deep navy blue
        navy: {
          50: "#f1f5fb",
          100: "#e0e9f5",
          200: "#c2d3ea",
          300: "#94b2d8",
          400: "#5f8bc1",
          500: "#3d6ca8",
          600: "#2d548c",
          700: "#264472",
          800: "#1c3256",
          900: "#132540",
          950: "#0a1730",
        },
        // Secondary — turquoise
        turquoise: {
          50: "#effcfa",
          100: "#d5f7f2",
          200: "#aeeee6",
          300: "#76dfd6",
          400: "#3fc8c0",
          500: "#1aaba6",
          600: "#128a8a",
          700: "#126e6f",
          800: "#12585a",
          900: "#12494b",
          950: "#062c2f",
        },
        surface: {
          DEFAULT: "#ffffff",
          muted: "#f5f7fa",
          subtle: "#eef1f6",
        },
        ink: {
          DEFAULT: "#0f1b2d",
          muted: "#4a5a70",
          soft: "#728196",
        },
        border: "#e2e8f0",
      },
      fontFamily: {
        // Self-hosted via @font-face in src/app/globals.css (public/fonts/*.woff2).
        arabic: ["Cairo", "Tahoma", "Segoe UI", "sans-serif"],
        latin: ["Plus Jakarta Sans", "system-ui", "Segoe UI", "sans-serif"],
        sans: ["Cairo", "Plus Jakarta Sans", "system-ui", "Segoe UI", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px 0 rgb(10 23 48 / 0.04), 0 8px 24px -8px rgb(10 23 48 / 0.10)",
        "card-hover": "0 2px 4px 0 rgb(10 23 48 / 0.05), 0 16px 40px -12px rgb(10 23 48 / 0.18)",
        glow: "0 0 0 1px rgb(26 171 166 / 0.15), 0 18px 50px -18px rgb(26 171 166 / 0.45)",
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.125rem",
        "3xl": "1.5rem",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s ease-out both",
        "float-slow": "float-slow 7s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
