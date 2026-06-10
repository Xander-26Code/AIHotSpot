/**
 * Twitter/X data source — uses twitterapi.io (third-party API)
 * Requires: X_API_KEY env var
 *
 * Endpoints:
 *   GET /twitter/tweet/advanced_search?query=X&queryType=Top
 */

import type { DataSource, HotTopicInput } from "./types";

const TWITTER_API = "https://api.twitterapi.io";
const API_KEY = process.env.X_API_KEY || "";

interface TwitterTweet {
  id: string;
  url: string;
  text: string;
  retweetCount: number;
  replyCount: number;
  likeCount: number;
  quoteCount: number;
  viewCount: number;
  createdAt: string;
  lang: string;
  author: {
    userName: string;
    name: string;
    isBlueVerified: boolean;
    followers: number;
    profilePicture: string;
  };
  entities?: {
    hashtags?: { text: string }[];
  };
}

interface TwitterSearchResponse {
  tweets: TwitterTweet[];
  has_next_page: boolean;
  next_cursor: string;
}

// Trending search queries — rotate to discover diverse topics
const TRENDING_QUERIES = [
  "AI",
  "breaking news",
  "GPT OR Claude OR Gemini",
  "tech",
  "space OR science",
];

function calculateHeat(tweet: TwitterTweet): number {
  const engagement = tweet.likeCount + tweet.retweetCount * 2 + tweet.replyCount * 3;
  const viewBoost = Math.log(tweet.viewCount + 1) * 0.5;
  const raw = Math.log(engagement + 1) * 7 + viewBoost;
  return Math.min(100, Math.round(raw));
}

function summarize(text: string): string {
  return text.slice(0, 200).replace(/\n/g, " ").trim() + (text.length > 200 ? "..." : "");
}

function categorizeTweet(text: string, hashtags: string[]): string {
  const t = (text + " " + hashtags.join(" ")).toLowerCase();
  if (t.includes("ai") || t.includes("tech") || t.includes("code") || t.includes("model")) return "tech";
  if (t.includes("sport") || t.includes("game") || t.includes("nba") || t.includes("football")) return "sports";
  if (t.includes("movie") || t.includes("music") || t.includes("celebrity")) return "entertainment";
  if (t.includes("science") || t.includes("space") || t.includes("nasa")) return "science";
  if (t.includes("stock") || t.includes("market") || t.includes("startup")) return "business";
  if (t.includes("health") || t.includes("medical")) return "health";
  return "tech";
}

export async function fetchTwitterTopics(query?: string): Promise<HotTopicInput[]> {
  if (!API_KEY) {
    console.warn("X_API_KEY not set — skipping Twitter source");
    return [];
  }

  const searchQuery = query || TRENDING_QUERIES[Math.floor(Math.random() * TRENDING_QUERIES.length)];

  try {
    const url = `${TWITTER_API}/twitter/tweet/advanced_search?queryType=Top&query=${encodeURIComponent(searchQuery)}`;
    const res = await fetch(url, {
      headers: { "x-api-key": API_KEY },
    });

    if (!res.ok) {
      console.error(`Twitter API error: ${res.status}`);
      return [];
    }

    const data: TwitterSearchResponse = await res.json();
    const hashtags = (t: TwitterTweet) => t.entities?.hashtags?.map((h) => h.text) || [];

    return data.tweets
      .filter((t) => t.lang === "en" || t.lang === "zh") // English + Chinese
      .filter((t) => t.likeCount > 100) // Min engagement threshold
      .slice(0, 15)
      .map((tweet) => ({
        title: tweet.text.split("\n")[0].slice(0, 120),
        summary: summarize(tweet.text),
        platform: "twitter",
        url: tweet.url,
        heatScore: calculateHeat(tweet),
        sourceCreatedAt: tweet.createdAt, // Original tweet time
        category: categorizeTweet(tweet.text, hashtags(tweet)),
        sentiment: tweet.likeCount / Math.max(tweet.retweetCount || 1, 1) > 5 ? "positive" : "mixed",
        metadata: {
          author: tweet.author.name,
          username: tweet.author.userName,
          likes: tweet.likeCount,
          retweets: tweet.retweetCount,
          replies: tweet.replyCount,
          views: tweet.viewCount,
          verified: tweet.author.isBlueVerified,
        },
      }));
  } catch (error) {
    console.error("Twitter fetch failed:", error);
    return [];
  }
}

export const twitterSource: DataSource = {
  platform: "twitter",
  name: "Twitter/X",

  async fetchTopics() {
    const allTopics: HotTopicInput[] = [];
    for (const query of TRENDING_QUERIES.slice(0, 2)) {
      const topics = await fetchTwitterTopics(query);
      allTopics.push(...topics);
    }
    // Deduplicate by title similarity
    return allTopics.filter(
      (t, i, arr) => arr.findIndex((x) => x.title.slice(0, 30) === t.title.slice(0, 30)) === i
    );
  },
};
