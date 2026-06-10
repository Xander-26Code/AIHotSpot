"use client";

import { css } from "@/styled-system/css";
import {
  MessageCircle,
  NotebookText,
  Hash,
  MessageSquare,
  GitBranch,
  Terminal,
} from "lucide-react";
import type { Platform } from "@/types";
import { getPlatformColor } from "@/lib/platforms";

const iconMap: Record<Platform, typeof MessageCircle> = {
  weibo: MessageCircle,
  zhihu: NotebookText,
  twitter: Hash,
  reddit: MessageSquare,
  github: GitBranch,
  hackernews: Terminal,
};

const labelMap: Record<Platform, string> = {
  weibo: "微博",
  zhihu: "知乎",
  twitter: "Twitter",
  reddit: "Reddit",
  github: "GitHub",
  hackernews: "HN",
};

interface PlatformIconProps {
  platform: Platform;
  size?: number;
  showLabel?: boolean;
}

export function PlatformIcon({ platform, size = 16, showLabel = false }: PlatformIconProps) {
  const color = getPlatformColor(platform);
  const Icon = iconMap[platform];

  return (
    <span
      className={css({ display: "inline-flex", alignItems: "center", gap: 1 })}
      style={{ color }}
    >
      <Icon size={size} />
      {showLabel && (
        <span className={css({ fontSize: "xs", fontWeight: 500 })}>
          {labelMap[platform]}
        </span>
      )}
    </span>
  );
}
