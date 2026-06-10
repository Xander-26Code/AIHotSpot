"use client";

import { useState, useEffect } from "react";
import { css } from "@/styled-system/css";

/**
 * TerminalText — Aceternity "Text Generate" effect.
 * Characters appear one by one like a terminal typing.
 */
interface TerminalTextProps {
  text: string;
  speed?: number;
  showCursor?: boolean;
  className?: string;
}

export function TerminalText({
  text,
  speed = 30,
  showCursor = true,
}: TerminalTextProps) {
  const [displayed, setDisplayed] = useState("");
  const [cursor, setCursor] = useState(true);

  useEffect(() => {
    setDisplayed("");
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) clearInterval(interval);
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed]);

  // Blinking cursor
  useEffect(() => {
    if (!showCursor) return;
    const blink = setInterval(() => setCursor((c) => !c), 530);
    return () => clearInterval(blink);
  }, [showCursor]);

  return (
    <span className={css({ fontFamily: "mono", color: "accent.primary" })}>
      {displayed}
      {showCursor && cursor && (
        <span className={css({ opacity: 0.7, ml: "1px" })}>▌</span>
      )}
    </span>
  );
}
