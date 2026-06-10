"use client";
import { useRef, useState, type ReactNode, type MouseEvent } from "react";
import { motion } from "framer-motion";
import { css } from "@/styled-system/css";

interface CardSpotlightProps { children: ReactNode; spotlightColor?: string; }

export function CardSpotlight({ children, spotlightColor = "rgba(255, 107, 44, 0.06)" }: CardSpotlightProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
  }

  return (
    <motion.div ref={ref} onMouseMove={handleMove} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      className={css({ position: "relative", overflow: "hidden", borderRadius: "lg", bg: "bg.card", border: "1px solid", borderColor: "surface.border", transition: "border-color 0.2s", _hover: { borderColor: "rgba(255,107,44,0.25)" } })}
      style={{ cursor: "pointer" }}>
      {hovered && (
        <div className={css({ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none", transition: "opacity 0.3s" })}
          style={{ background: `radial-gradient(350px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 50%)` }} />
      )}
      <div className={css({ position: "relative", zIndex: 1 })}>{children}</div>
    </motion.div>
  );
}
