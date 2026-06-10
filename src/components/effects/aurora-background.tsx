"use client";
import { css } from "@/styled-system/css";

export function AuroraBackground() {
  return (
    <div className={css({ position: "fixed", inset: 0, zIndex: 0, overflow: "hidden", pointerEvents: "none" })}>
      <div className={css({ position: "absolute", width: "55vw", height: "55vw", borderRadius: "full", filter: "blur(130px)", opacity: 0.05, bg: "#FF6B2C", animation: "aurora-1", top: "-15%", left: "-5%" })} />
      <div className={css({ position: "absolute", width: "45vw", height: "45vw", borderRadius: "full", filter: "blur(110px)", opacity: 0.04, bg: "#FFB020", animation: "aurora-2", bottom: "-10%", right: "-5%" })} />
      <div className={css({ position: "absolute", width: "35vw", height: "35vw", borderRadius: "full", filter: "blur(100px)", opacity: 0.03, bg: "#FF3B30", animation: "aurora-1", top: "50%", left: "25%", animationDelay: "-10s" })} />
      {/* Grid overlay */}
      <div className={css({
        position: "absolute", inset: 0,
        backgroundImage: `linear-gradient(rgba(255,107,44,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,107,44,0.015) 1px, transparent 1px)`,
        backgroundSize: "60px 60px",
        maskImage: "radial-gradient(ellipse 70% 50% at 50% 35%, black 25%, transparent 70%)",
        WebkitMaskImage: "radial-gradient(ellipse 70% 50% at 50% 35%, black 25%, transparent 70%)",
      })} />
    </div>
  );
}
