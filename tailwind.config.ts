import type { Config } from "tailwindcss";

export default {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Matches the UnfoldIt webapp palette (dark "clay" surfaces + honey-gold accent).
        surface: {
          DEFAULT: "#17151C", // panel
          raised: "#211F2B", // inputs / raised panels (slightly lifted)
          border: "#2A2838",
        },
        brand: {
          DEFAULT: "#E8B850", // honey gold — UnfoldIt's signature accent
          soft: "#F0CD7A",
        },
      },
      animation: {
        "spin-slow": "spin 3s linear infinite",
        "fade-in": "fadeIn 0.4s ease-out",
        "slide-up": "slideUp 0.3s ease-out",
      },
      keyframes: {
        fadeIn: { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp: { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "translateY(0)" } },
      },
    },
  },
  plugins: [],
} satisfies Config;
