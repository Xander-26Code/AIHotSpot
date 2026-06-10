"use client";
import { css } from "@/styled-system/css";

interface HUDPulseProps { label?: string; color?: string; }

export function HUDPulse({ label = "LIVE", color = "#FF6B2C" }: HUDPulseProps) {
  return (
    <span className={css({ display: "inline-flex", alignItems: "center", gap: 2, fontSize: "2xs", fontFamily: "mono", color: "accent.primary", letterSpacing: "0.04em" })}>
      <span className={css({ position: "relative", display: "inline-flex", w: "7px", h: "7px" })}>
        <span className={css({ position: "absolute", inset: 0, borderRadius: "full", bg: color, animation: "pulse-hud" })} />
        <span className={css({ position: "absolute", inset: "-3px", borderRadius: "full", bg: color, opacity: 0.2, animation: "pulse-hud" })} />
      </span>
      {label}
    </span>
  );
}
