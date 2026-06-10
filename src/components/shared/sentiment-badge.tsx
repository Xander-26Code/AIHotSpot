"use client";
import { css } from "@/styled-system/css";
import type { Sentiment } from "@/types";

const cfg: Record<Sentiment, { label: string; color: string }> = {
  positive: { label: "BULL", color: "#3BCC6E" },
  negative: { label: "BEAR", color: "#FF3B30" },
  neutral: { label: "NEUT", color: "#A89F96" },
  mixed: { label: "MIXED", color: "#FFB020" },
};

export function SentimentBadge({ sentiment }: { sentiment: Sentiment | null }) {
  const c = sentiment ? cfg[sentiment] : cfg.neutral;
  return (
    <span className={css({ display: "inline-flex", alignItems: "center", gap: 1, px: 1.5, py: 0.5, borderRadius: "sm", fontSize: "2xs", fontFamily: "mono", fontWeight: 600, letterSpacing: "0.04em" })}
      style={{ color: c.color, background: `${c.color}12`, border: `1px solid ${c.color}20` }}>
      {c.label}
    </span>
  );
}
