import type { PlatformConfig } from "@/types";

export const PLATFORMS: Record<string, PlatformConfig> = {
  weibo: {
    id: "weibo",
    name: "Weibo",
    label: "微博",
    color: "#e6162d",
    icon: "MessageCircle",
    baseUrl: "https://s.weibo.com",
    enabled: true,
  },
  zhihu: {
    id: "zhihu",
    name: "Zhihu",
    label: "知乎",
    color: "#0084ff",
    icon: "BookOpen",
    baseUrl: "https://www.zhihu.com",
    enabled: true,
  },
  twitter: {
    id: "twitter",
    name: "Twitter",
    label: "Twitter",
    color: "#1da1f2",
    icon: "Twitter",
    baseUrl: "https://twitter.com",
    enabled: true,
  },
  reddit: {
    id: "reddit",
    name: "Reddit",
    label: "Reddit",
    color: "#ff4500",
    icon: "MessageSquare",
    baseUrl: "https://www.reddit.com",
    enabled: true,
  },
  github: {
    id: "github",
    name: "GitHub",
    label: "GitHub Trending",
    color: "#8b5cf6",
    icon: "Github",
    baseUrl: "https://github.com/trending",
    enabled: true,
  },
  hackernews: {
    id: "hackernews",
    name: "HackerNews",
    label: "HackerNews",
    color: "#ff6600",
    icon: "Terminal",
    baseUrl: "https://news.ycombinator.com",
    enabled: true,
  },
} as const;

export const ENABLED_PLATFORMS = Object.values(PLATFORMS).filter(
  (p) => p.enabled
);

export function getPlatform(id: string): PlatformConfig | undefined {
  return PLATFORMS[id];
}

export function getPlatformColor(id: string): string {
  return PLATFORMS[id]?.color || "#94a3b8";
}
