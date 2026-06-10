"use client";

import { css } from "@/styled-system/css";
import { MessageCircle, NotebookText, Hash, MessageSquare, GitBranch, Terminal } from "lucide-react";
import type { Platform } from "@/types";

const iconMap: Record<Platform, typeof MessageCircle> = {
  weibo: MessageCircle, zhihu: NotebookText, twitter: Hash,
  reddit: MessageSquare, github: GitBranch, hackernews: Terminal,
};
const labelMap: Record<Platform, string> = {
  weibo: "WB", zhihu: "ZH", twitter: "X", reddit: "RD", github: "GH", hackernews: "HN",
};
const colorMap: Record<Platform, string> = {
  weibo: "#E6162D", zhihu: "#0084FF", twitter: "#8B949E",
  reddit: "#FF4500", github: "#8B949E", hackernews: "#FF6600",
};

export function PlatformIcon({ platform, size = 14, showLabel = false }: { platform: Platform; size?: number; showLabel?: boolean }) {
  const Icon = iconMap[platform];
  return (
    <span className={css({ display: "inline-flex", alignItems: "center", gap: 1 })} style={{ color: colorMap[platform] }}>
      <Icon size={size} />
      {showLabel && <span className={css({ fontSize: "2xs", fontFamily: "mono", fontWeight: 500 })}>{labelMap[platform]}</span>}
    </span>
  );
}
