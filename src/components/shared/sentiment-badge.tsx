"use client";

import { css } from "@/styled-system/css";
import type { Sentiment } from "@/types";

const sentimentConfig: Record<Sentiment, { label: string; color: string; bg: string }> = {
  positive: { label: "积极", color: "#22c55e", bg: "rgba(34, 197, 94, 0.1)" },
  negative: { label: "消极", color: "#ef4444", bg: "rgba(239, 68, 68, 0.1)" },
  neutral: { label: "中性", color: "#94a3b8", bg: "rgba(148, 163, 184, 0.1)" },
  mixed: { label: "混合", color: "#f59e0b", bg: "rgba(245, 158, 11, 0.1)" },
};

interface SentimentBadgeProps {
  sentiment: Sentiment | null;
}

export function SentimentBadge({ sentiment }: SentimentBadgeProps) {
  const config = sentiment ? sentimentConfig[sentiment] : sentimentConfig.neutral;

  return (
    <span
      className={css({
        display: "inline-flex",
        alignItems: "center",
        gap: 1,
        px: 2,
        py: 1,
        borderRadius: "full",
        fontSize: "xs",
        fontWeight: 500,
      })}
      style={{ color: config.color, background: config.bg }}
    >
      <span
        className={css({ width: "6px", height: "6px", borderRadius: "full" })}
        style={{ background: config.color }}
      />
      {config.label}
    </span>
  );
}
