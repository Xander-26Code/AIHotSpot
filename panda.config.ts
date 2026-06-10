import { defineConfig } from "@pandacss/dev";

export default defineConfig({
  preflight: true,
  include: ["./src/**/*.{js,jsx,ts,tsx}"],
  exclude: [],

  theme: {
    extend: {
      tokens: {
        colors: {
          // 🔥 Amber Furnace — Warm data ops room
          bg: {
            base: { value: "#0B0A08" },
            elevated: { value: "#141210" },
            card: { value: "#1C1814" },
            hover: { value: "#241E18" },
          },
          surface: {
            muted: { value: "#26211A" },
            border: { value: "#332D26" },
            borderHover: { value: "#4A3F33" },
          },
          accent: {
            primary: { value: "#FF6B2C" },
            primaryDim: { value: "rgba(255, 107, 44, 0.12)" },
            primaryGlow: { value: "rgba(255, 107, 44, 0.25)" },
            secondary: { value: "#FF8C42" },
          },
          alert: {
            red: { value: "#FF3B30" },
            amber: { value: "#FFB020" },
          },
          heat: {
            cool: { value: "#FF8C42" },
            warm: { value: "#FFB020" },
            hot: { value: "#FF3333" },
          },
          text: {
            primary: { value: "#F5F0EB" },
            secondary: { value: "#A89F96" },
            muted: { value: "#7A7068" },
            inverse: { value: "#141210" },
          },
          sentiment: {
            positive: { value: "#3BCC6E" },
            negative: { value: "#FF3B30" },
            neutral: { value: "#A89F96" },
            mixed: { value: "#FFB020" },
          },
        },
        fonts: {
          heading: { value: "'Geist', Inter, system-ui, sans-serif" },
          body: { value: "'Geist', Inter, system-ui, sans-serif" },
          mono: { value: "'Geist Mono', 'JetBrains Mono', monospace" },
        },
        fontSizes: {
          "2xs": { value: "0.625rem" }, xs: { value: "0.75rem" }, sm: { value: "0.8125rem" },
          base: { value: "0.9375rem" }, lg: { value: "1.0625rem" }, xl: { value: "1.25rem" },
          "2xl": { value: "1.5rem" }, "3xl": { value: "1.875rem" }, "4xl": { value: "2.25rem" },
        },
        radii: {
          sm: { value: "4px" }, md: { value: "6px" }, lg: { value: "8px" }, xl: { value: "12px" }, full: { value: "9999px" },
        },
        animations: {
          "fade-in": { value: "fadeIn 0.4s ease-out" },
          "slide-up": { value: "slideUp 0.4s ease-out" },
          "pulse-hud": { value: "pulseHud 2s ease-in-out infinite" },
          "aurora-1": { value: "aurora1 20s ease-in-out infinite" },
          "aurora-2": { value: "aurora2 25s ease-in-out infinite" },
          "glow-pulse": { value: "glowPulse 2.5s ease-in-out infinite" },
        },
      },
      keyframes: {
        fadeIn: { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp: { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        pulseHud: { "0%,100%": { opacity: "1" }, "50%": { opacity: "0.55" } },
        aurora1: {
          "0%,100%": { transform: "translate(0%,0%) scale(1)" },
          "25%": { transform: "translate(30%,-20%) scale(1.1)" },
          "50%": { transform: "translate(-10%,15%) scale(0.95)" },
          "75%": { transform: "translate(-25%,-10%) scale(1.05)" },
        },
        aurora2: {
          "0%,100%": { transform: "translate(0%,0%) scale(1)" },
          "33%": { transform: "translate(-20%,10%) scale(1.08)" },
          "66%": { transform: "translate(15%,-15%) scale(0.92)" },
        },
        glowPulse: {
          "0%,100%": { boxShadow: "0 0 8px rgba(255,107,44,0.15)" },
          "50%": { boxShadow: "0 0 24px rgba(255,107,44,0.35)" },
        },
      },
    },
  },

  patterns: { extend: {} },
  outdir: "src/styled-system",
});
