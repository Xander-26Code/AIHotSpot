"use client";
import { css } from "@/styled-system/css";

interface HeatMeterProps { score: number; size?: "sm" | "md" | "lg"; showLabel?: boolean; }

export function HeatMeter({ score, size = "md", showLabel = true }: HeatMeterProps) {
  const color = score >= 80 ? "#FF3333" : score >= 60 ? "#FFB020" : score >= 40 ? "#FF8C42" : "#A89F96";
  const dims = { sm: { w: 56, h: 3 }, md: { w: 90, h: 4 }, lg: { w: 150, h: 5 } };
  const { w, h } = dims[size];

  return (
    <div className={css({ display: "flex", alignItems: "center", gap: 1.5 })}>
      <div className={css({ position: "relative", w: `${w}px`, h: `${h}px`, borderRadius: "full", bg: "#26211A", overflow: "hidden" })}>
        <div className={css({ h: "100%", borderRadius: "full", transition: "width 0.6s cubic-bezier(0.16, 1, 0.3, 1)" })}
          style={{ width: `${Math.min(100, score)}%`, background: `linear-gradient(90deg, #FF8C42, ${color})`, boxShadow: `0 0 6px ${color}33` }} />
      </div>
      {showLabel && (
        <span className={css({ fontSize: size === "lg" ? "sm" : "xs", fontWeight: 600, fontFamily: "mono" })} style={{ color }}>
          {Math.round(score)}°
        </span>
      )}
    </div>
  );
}
