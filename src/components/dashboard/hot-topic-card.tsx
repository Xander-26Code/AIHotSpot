"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { css } from "@/styled-system/css";
import { TrendingUp, TrendingDown, Minus, ExternalLink } from "lucide-react";
import { PlatformIcon } from "@/components/shared/platform-icon";
import { HeatMeter } from "@/components/shared/heat-meter";
import { SentimentBadge } from "@/components/shared/sentiment-badge";
import { CardSpotlight } from "@/components/effects/card-spotlight";
import { truncate, formatDate } from "@/lib/utils";
import type { HotTopic } from "@/types";

const trendIcons = { surging: TrendingUp, rising: TrendingUp, falling: TrendingDown, stable: Minus } as const;
const trendColors = { surging: "#FF3333", rising: "#F59E0B", falling: "#00FF41", stable: "#8B949E" } as const;

interface HotTopicCardProps { topic: HotTopic; index?: number; }

export function HotTopicCard({ topic, index = 0 }: HotTopicCardProps) {
  const TrendIcon = trendIcons[topic.trendDirection || "stable"] || Minus;
  const trendColor = trendColors[topic.trendDirection || "stable"] || "#8B949E";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      <Link href={`/hotspots/${topic.id}`} style={{ textDecoration: "none" }}>
        <CardSpotlight spotlightColor="rgba(0, 255, 65, 0.06)">
          <div className={css({ p: 4 })}>
            {/* Row 1: platform + trend + sentiment */}
            <div className={css({ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2.5 })}>
              <PlatformIcon platform={topic.platform} size={13} showLabel />
              <div className={css({ display: "flex", alignItems: "center", gap: 2 })}>
                <TrendIcon size={13} color={trendColor} />
                <SentimentBadge sentiment={topic.sentiment} />
              </div>
            </div>

            {/* Title */}
            <h3 className={css({
              fontSize: "sm", fontWeight: 600, color: "text.primary", lineHeight: "1.4", mb: 2,
              overflow: "hidden",
            })}
              style={{
                display: "-webkit-box",
                WebkitBoxOrient: "vertical",
                WebkitLineClamp: 2,
              }}>
              {topic.title}
            </h3>

            {/* Summary */}
            <p className={css({ fontSize: "xs", color: "text.secondary", lineHeight: "1.5", mb: 3 })}>
              {topic.aiSummary ? truncate(topic.aiSummary, 90) : truncate(topic.summary, 90)}
            </p>

            {/* Bottom row */}
            <div className={css({ display: "flex", justifyContent: "space-between", alignItems: "flex-end" })}>
              <HeatMeter score={topic.heatScore} size="sm" />
              <span className={css({ fontSize: "2xs", color: "text.muted", display: "flex", alignItems: "center", gap: 1 })}>
                {formatDate(topic.createdAt)}
                <ExternalLink size={11} />
              </span>
            </div>
          </div>
        </CardSpotlight>
      </Link>
    </motion.div>
  );
}
