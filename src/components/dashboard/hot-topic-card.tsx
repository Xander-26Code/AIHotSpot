"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { css } from "@/styled-system/css";
import { TrendingUp, TrendingDown, Minus, ArrowUpRight } from "lucide-react";
import { PlatformIcon } from "@/components/shared/platform-icon";
import { HeatMeter } from "@/components/shared/heat-meter";
import { SentimentBadge } from "@/components/shared/sentiment-badge";
import { truncate, formatDate } from "@/lib/utils";
import type { HotTopic } from "@/types";

const cardStyles = css({
  position: "relative",
  p: 5,
  borderRadius: "xl",
  background: "rgba(255, 255, 255, 0.03)",
  border: "1px solid rgba(255, 255, 255, 0.06)",
  backdropFilter: "blur(12px)",
  transition: "all 0.2s ease",
  cursor: "pointer",
  textDecoration: "none",
  display: "block",
  _hover: {
    background: "rgba(255, 255, 255, 0.05)",
    borderColor: "rgba(0, 240, 255, 0.2)",
    transform: "translateY(-2px)",
    boxShadow: "0 4px 24px rgba(0, 240, 255, 0.06)",
  },
});

const trendIcons = {
  surging: TrendingUp,
  rising: TrendingUp,
  falling: TrendingDown,
  stable: Minus,
};

const trendColors = {
  surging: "#ef4444",
  rising: "#f59e0b",
  falling: "#22c55e",
  stable: "#94a3b8",
};

interface HotTopicCardProps {
  topic: HotTopic;
  index?: number;
}

export function HotTopicCard({ topic, index = 0 }: HotTopicCardProps) {
  const TrendIcon = trendIcons[topic.trendDirection || "stable"] || Minus;
  const trendColor = trendColors[topic.trendDirection || "stable"] || "#94a3b8";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: index * 0.05,
        duration: 0.4,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      <Link href={`/hotspots/${topic.id}`} className={cardStyles}>
        {/* Top row: platform + heat score */}
        <div
          className={css({
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 3,
          })}
        >
          <PlatformIcon platform={topic.platform} size={14} showLabel />
          <div className={css({ display: "flex", alignItems: "center", gap: 2 })}>
            <TrendIcon size={14} color={trendColor} />
            <SentimentBadge sentiment={topic.sentiment} />
          </div>
        </div>

        {/* Title */}
        <h3
          className={css({
            fontSize: "lg",
            fontWeight: 600,
            color: "text.primary",
            lineHeight: "1.4",
            mb: 2,
            _groupHover: { color: "accent.cyan" },
          })}
        >
          {topic.title}
        </h3>

        {/* Summary preview */}
        <p
          className={css({
            fontSize: "sm",
            color: "text.secondary",
            lineHeight: "1.5",
            mb: 4,
          })}
        >
          {topic.aiSummary ? truncate(topic.aiSummary, 100) : truncate(topic.summary, 100)}
        </p>

        {/* Bottom row: heat meter + time */}
        <div
          className={css({
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
          })}
        >
          <HeatMeter score={topic.heatScore} size="sm" />
          <span
            className={css({
              fontSize: "xs",
              color: "text.muted",
              display: "flex",
              alignItems: "center",
              gap: 1,
            })}
          >
            {formatDate(topic.createdAt)}
            <ArrowUpRight size={12} />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
