import type { HeatDataPoint, TrendDirection, Sentiment, ContentIdea } from "@/types";

/**
 * Calculate trend direction from heat history
 */
export function calculateTrend(history: HeatDataPoint[]): TrendDirection {
  if (history.length < 4) return "stable";

  const recent = history.slice(-12); // Last 12 data points
  const firstHalf = recent.slice(0, 6);
  const secondHalf = recent.slice(6);

  const firstAvg = firstHalf.reduce((s, p) => s + p.score, 0) / firstHalf.length;
  const secondAvg = secondHalf.reduce((s, p) => s + p.score, 0) / secondHalf.length;

  const change = secondAvg - firstAvg;

  if (change > 10) return "surging";
  if (change > 3) return "rising";
  if (change < -3) return "falling";
  return "stable";
}

/**
 * Calculate a normalized heat score (0-100)
 */
export function calculateHeatScore(
  mentions: number,
  engagement: number,
  timeDecayHours: number
): number {
  const rawScore = Math.log(mentions + 1) * Math.log(engagement + 1) * 10;
  const decay = Math.exp(-timeDecayHours / 24); // Decay over 24h
  const normalized = Math.min(100, Math.max(0, rawScore * decay));
  return Math.round(normalized * 10) / 10;
}

/**
 * Simple duplication detection via title similarity
 */
export function findDuplicates(
  title: string,
  existingTitles: string[]
): string[] {
  const normalized = title.toLowerCase().trim();
  return existingTitles.filter((t) => {
    const n = t.toLowerCase().trim();
    // Simple overlap coefficient
    const words1 = new Set(normalized.split(/\s+/));
    const words2 = new Set(n.split(/\s+/));
    const intersection = new Set([...words1].filter((w) => words2.has(w)));
    const union = new Set([...words1, ...words2]);
    return intersection.size / union.size > 0.5;
  });
}

/**
 * Format date for display
 */
export function formatDate(date: string | Date): string {
  const d = new Date(date);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);

  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (hours < 48) return "昨天";

  return d.toLocaleDateString("zh-CN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Format large numbers
 */
export function formatNumber(n: number): string {
  if (n >= 1e8) return `${(n / 1e8).toFixed(1)}亿`;
  if (n >= 1e4) return `${(n / 1e4).toFixed(1)}万`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}k`;
  return n.toString();
}

/**
 * Get color for heat score
 */
export function getHeatColor(score: number): string {
  if (score >= 80) return "#ef4444"; // Red hot
  if (score >= 60) return "#f59e0b"; // Warm
  if (score >= 40) return "#00f0ff"; // Cool
  return "#94a3b8"; // Cold
}

/**
 * Get emoji for sentiment
 */
export function getSentimentEmoji(sentiment: Sentiment | null): string {
  switch (sentiment) {
    case "positive":
      return "😊";
    case "negative":
      return "😡";
    case "mixed":
      return "🤔";
    default:
      return "😐";
  }
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + "...";
}
