"use client";
import { css } from "@/styled-system/css";
import type { ReactNode } from "react";

interface GlowBorderProps { children: ReactNode; glowColor?: string; }

export function GlowBorder({ children, glowColor = "rgba(255, 107, 44, 0.3)" }: GlowBorderProps) {
  return (
    <div className={css({
      position: "relative", borderRadius: "lg", background: "bg.card",
      border: "1px solid", borderColor: "surface.border",
      transition: "all 0.3s ease",
      _hover: { borderColor: `${glowColor}`, boxShadow: `0 0 20px rgba(255,107,44,0.08)` },
    })}>
      {children}
    </div>
  );
}
