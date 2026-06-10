"use client";

import { css } from "@/styled-system/css";
import { getHeatColor } from "@/lib/utils";

interface HeatMeterProps {
  score: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

export function HeatMeter({ score, size = "md", showLabel = true }: HeatMeterProps) {
  const color = getHeatColor(score);
  const sizes = { sm: { w: 60, h: 4 }, md: { w: 120, h: 6 }, lg: { w: 200, h: 8 } };
  const { w, h } = sizes[size];

  return (
    <div className={css({ display: "flex", alignItems: "center", gap: 2 })}>
      <div
        className={css({
          position: "relative",
          width: `${w}px`,
          height: `${h}px`,
          borderRadius: "full",
          bg: "rgba(255, 255, 255, 0.06)",
          overflow: "hidden",
        })}
      >
        <div
          className={css({
            height: "100%",
            borderRadius: "full",
            transition: "width 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
          })}
          style={{
            width: `${score}%`,
            background: `linear-gradient(90deg, #00f0ff, #f59e0b, ${color})`,
            boxShadow: `0 0 8px ${color}44`,
          }}
        />
      </div>
      {showLabel && (
        <span
          className={css({
            fontSize: size === "lg" ? "lg" : "sm",
            fontWeight: 600,
            fontFamily: "mono",
          })}
          style={{ color }}
        >
          {Math.round(score)}°
        </span>
      )}
    </div>
  );
}
