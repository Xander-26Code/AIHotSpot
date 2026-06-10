import { defineConfig } from "@pandacss/dev";

export default defineConfig({
  preflight: true,

  include: ["./src/**/*.{js,jsx,ts,tsx}"],

  exclude: [],

  theme: {
    extend: {
      tokens: {
        colors: {
          // Constellation theme — dark cosmic with neon accents
          bg: {
            primary: { value: "#0a0a1a" },
            secondary: { value: "#0d0d2b" },
            tertiary: { value: "#12123a" },
            card: { value: "rgba(255, 255, 255, 0.03)" },
          },
          surface: {
            glass: { value: "rgba(255, 255, 255, 0.04)" },
            glassHover: { value: "rgba(255, 255, 255, 0.06)" },
            glassBorder: { value: "rgba(255, 255, 255, 0.08)" },
          },
          accent: {
            cyan: { value: "#00f0ff" },
            cyanDim: { value: "rgba(0, 240, 255, 0.15)" },
            cyanGlow: { value: "rgba(0, 240, 255, 0.3)" },
            purple: { value: "#a855f7" },
            purpleDim: { value: "rgba(168, 85, 247, 0.15)" },
            purpleGlow: { value: "rgba(168, 85, 247, 0.3)" },
          },
          heat: {
            cool: { value: "#00f0ff" },
            warm: { value: "#f59e0b" },
            hot: { value: "#ef4444" },
          },
          text: {
            primary: { value: "#e2e8f0" },
            secondary: { value: "#94a3b8" },
            muted: { value: "#64748b" },
          },
          sentiment: {
            positive: { value: "#22c55e" },
            negative: { value: "#ef4444" },
            neutral: { value: "#94a3b8" },
            mixed: { value: "#f59e0b" },
          },
        },
        fonts: {
          heading: { value: "var(--font-geist-sans), Inter, sans-serif" },
          body: { value: "var(--font-geist-sans), Inter, sans-serif" },
          mono: { value: "var(--font-geist-mono), JetBrains Mono, monospace" },
        },
        fontSizes: {
          xs: { value: "0.75rem" },
          sm: { value: "0.875rem" },
          base: { value: "1rem" },
          lg: { value: "1.125rem" },
          xl: { value: "1.25rem" },
          "2xl": { value: "1.5rem" },
          "3xl": { value: "1.875rem" },
          "4xl": { value: "2.25rem" },
          "5xl": { value: "3rem" },
        },
        radii: {
          sm: { value: "0.375rem" },
          md: { value: "0.5rem" },
          lg: { value: "0.75rem" },
          xl: { value: "1rem" },
          "2xl": { value: "1.5rem" },
          full: { value: "9999px" },
        },
        spacing: {
          px: { value: "1px" },
          0: { value: "0" },
          1: { value: "0.25rem" },
          2: { value: "0.5rem" },
          3: { value: "0.75rem" },
          4: { value: "1rem" },
          5: { value: "1.25rem" },
          6: { value: "1.5rem" },
          8: { value: "2rem" },
          10: { value: "2.5rem" },
          12: { value: "3rem" },
          16: { value: "4rem" },
          20: { value: "5rem" },
          24: { value: "6rem" },
        },
        animations: {
          "fade-in": { value: "fadeIn 0.5s ease-out" },
          "slide-up": { value: "slideUp 0.5s ease-out" },
          "pulse-glow": { value: "pulseGlow 2s ease-in-out infinite" },
          float: { value: "float 3s ease-in-out infinite" },
        },
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        slideUp: {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 5px rgba(0, 240, 255, 0.3)" },
          "50%": { boxShadow: "0 0 20px rgba(0, 240, 255, 0.6)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-5px)" },
        },
      },
    },
  },

  patterns: {
    extend: {
      glass: {
        properties: {
          intensity: { type: "enum", value: ["light", "medium", "heavy"] },
        },
        defaultValues: { intensity: "medium" },
        transform(props) {
          const opacities: Record<string, { bg: string; border: string }> = {
            light: { bg: "0.02", border: "0.04" },
            medium: { bg: "0.04", border: "0.08" },
            heavy: { bg: "0.08", border: "0.12" },
          };
          const o = opacities[props.intensity as string];
          return {
            background: `rgba(255, 255, 255, ${o.bg})`,
            border: `1px solid rgba(255, 255, 255, ${o.border})`,
            backdropFilter: "blur(12px)",
            borderRadius: "xl",
          };
        },
      },
      neonText: {
        properties: {
          color: { type: "enum", value: ["cyan", "purple"] },
        },
        defaultValues: { color: "cyan" },
        transform(props) {
          const colorVal = (props.color as string) === "cyan" ? "#00f0ff" : "#a855f7";
          return {
            color: colorVal,
            textShadow: `0 0 10px ${colorVal}66, 0 0 30px ${colorVal}33`,
          };
        },
      },
    },
  },

  outdir: "src/styled-system",
});
