"use client";

import { css } from "@/styled-system/css";

interface LoadingPulseProps {
  text?: string;
}

export function LoadingPulse({ text = "加载中" }: LoadingPulseProps) {
  return (
    <div
      className={css({
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        py: 20,
      })}
    >
      <div
        className={css({
          position: "relative",
          width: "48px",
          height: "48px",
          mb: 4,
        })}
      >
        <div
          className={css({
            position: "absolute",
            inset: 0,
            borderRadius: "full",
            border: "2px solid rgba(0, 240, 255, 0.15)",
            borderTopColor: "accent.cyan",
            animation: "spin 0.8s linear infinite",
          })}
        />
        <div
          className={css({
            position: "absolute",
            inset: "8px",
            borderRadius: "full",
            border: "2px solid rgba(168, 85, 247, 0.15)",
            borderBottomColor: "accent.purple",
            animation: "spin 1.2s linear infinite reverse",
          })}
        />
      </div>
      <span
        className={css({ color: "text.muted", fontSize: "sm" })}
      >
        {text}
      </span>
    </div>
  );
}
