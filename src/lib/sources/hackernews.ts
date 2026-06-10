/**
 * HackerNews data source — uses the official Firebase API
 * Completely free, no API key required
 *
 * Endpoints:
 *   /v0/topstories.json     — top 500 story IDs
 *   /v0/item/{id}.json      — individual story details
 */

import type { DataSource, HotTopicInput } from "./types";

const HN_BASE = "https://hacker-news.firebaseio.com/v0";

interface HNItem {
  id: number;
  title: string;
  url?: string;
  text?: string;
  score: number;
  by: string;
  descendants: number;
  time: number;
  type: string;
}

async function fetchItem(id: number): Promise<HNItem> {
  const res = await fetch(`${HN_BASE}/item/${id}.json`);
  return res.json();
}

async function fetchTopStories(limit: number = 30): Promise<number[]> {
  const res = await fetch(`${HN_BASE}/topstories.json`);
  const ids: number[] = await res.json();
  return ids.slice(0, limit);
}

function calculateHeat(score: number, comments: number, hoursAgo: number): number {
  // HN-style ranking with time decay
  const gravity = 1.8;
  const raw = (score + comments * 2) / Math.pow(hoursAgo + 2, gravity);
  return Math.min(100, Math.round(raw * 30));
}

function categorizeHN(title: string): string {
  const t = title.toLowerCase();
  if (t.includes("ai") || t.includes("llm") || t.includes("gpt") || t.includes("model")
    || t.includes("code") || t.includes("api") || t.includes("github") || t.includes("web")) {
    return "tech";
  }
  if (t.includes("startup") || t.includes("yc") || t.includes("funding") || t.includes("business")) {
    return "business";
  }
  if (t.includes("science") || t.includes("study") || t.includes("research") || t.includes("nasa")) {
    return "science";
  }
  return "tech";
}

export const hackernewsSource: DataSource = {
  platform: "hackernews",
  name: "HackerNews",

  async fetchTopics() {
    const ids = await fetchTopStories(15);
    const items = await Promise.all(ids.map((id) => fetchItem(id)));

    return items
      .filter((item) => item.type === "story" && item.title)
      .map((item) => {
        const hoursAgo = (Date.now() / 1000 - item.time) / 3600;
        const heat = calculateHeat(item.score, item.descendants || 0, hoursAgo);

        return {
          title: item.title,
          summary: item.text
            ? item.text.slice(0, 200).replace(/<[^>]*>/g, "")
            : `HackerNews 热帖 · ${item.score} 分 · ${item.descendants || 0} 评论`,
          platform: "hackernews",
          url: item.url || `https://news.ycombinator.com/item?id=${item.id}`,
          heatScore: heat,
          sourceCreatedAt: new Date(item.time * 1000).toISOString(), // Unix → ISO
          category: categorizeHN(item.title),
          metadata: {
            originalScore: item.score,
            comments: item.descendants,
            author: item.by,
            hnUrl: `https://news.ycombinator.com/item?id=${item.id}`,
          },
        };
      });
  },
};
