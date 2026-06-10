"use client";
import { css } from "@/styled-system/css";

export function LoadingPulse({ text = "LOADING" }: { text?: string }) {
  return (
    <div className={css({ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", py: 20 })}>
      <div className={css({ position: "relative", w: "40px", h: "40px", mb: 4 })}>
        <div className={css({ position: "absolute", inset: 0, borderRadius: "full", border: "2px solid rgba(255,107,44,0.1)", borderTopColor: "accent.primary", animation: "spin 0.8s linear infinite" })} />
      </div>
      <span className={css({ fontFamily: "mono", fontSize: "xs", color: "text.muted", animation: "pulse-hud" })}>{text}...</span>
    </div>
  );
}
