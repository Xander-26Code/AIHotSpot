/**
 * Reddit data source — uses the free JSON API (.json suffix)
 * No API key required, but rate-limited (60 req/min)
 *
 * Endpoints:
 *   /r/all/hot.json?limit=N
 *   /r/{subreddit}/hot.json?limit=N
 */

import type { DataSource, HotTopicInput } from "./types";

const REDDIT_BASE = "https://www.reddit.com";
const USER_AGENT = "AIHotSpot/1.0 (content discovery tool)";

// Subreddits to aggregate — diverse coverage
const SUBREDDITS = [
  "all",          // front page
  "technology",
  "science",
  "worldnews",
  "MachineLearning",
];

interface RedditPost {
  data: {
    title: string;
    selftext: string;
    url: string;
    subreddit: string;
    score: number;
    num_comments: number;
    ups: number;
    downs: number;
    created_utc: number;
    over_18: boolean;
    stickied: boolean;
    permalink: string;
  };
}

interface RedditResponse {
  data: {
    children: RedditPost[];
  };
}

function calculateHeat(post: RedditPost["data"]): number {
  const engagement = post.score + post.num_comments * 2;
  const hoursAgo = (Date.now() / 1000 - post.created_utc) / 3600;
  const raw = Math.log(engagement + 1) * 12 / Math.pow(hoursAgo + 2, 1.2);
  return Math.min(98, Math.round(raw));
}

function categorizeReddit(subreddit: string, title: string): string {
  const techSubs = ["technology", "programming", "MachineLearning", "artificial"];
  const scienceSubs = ["science", "space", "askscience"];
  const entertainmentSubs = ["movies", "music", "gaming", "television"];
  const newsSubs = ["worldnews", "news"];

  const t = title.toLowerCase();
  if (techSubs.includes(subreddit) || t.includes("ai") || t.includes("tech")) return "tech";
  if (scienceSubs.includes(subreddit) || t.includes("science") || t.includes("nasa")) return "science";
  if (entertainmentSubs.includes(subreddit)) return "entertainment";
  if (newsSubs.includes(subreddit)) return "politics";
  if (t.includes("health") || t.includes("medical")) return "health";
  if (t.includes("sport")) return "sports";
  return "tech";
}

async function fetchSubreddit(subreddit: string, limit: number = 10): Promise<HotTopicInput[]> {
  try {
    const res = await fetch(
      `${REDDIT_BASE}/r/${subreddit}/hot.json?limit=${limit}`,
      { headers: { "User-Agent": USER_AGENT } }
    );

    if (!res.ok) {
      console.warn(`Reddit r/${subreddit} returned ${res.status}`);
      return [];
    }

    const data: RedditResponse = await res.json();

    return data.data.children
      .filter((child) => !child.data.stickied && !child.data.over_18)
      .map((child) => {
        const post = child.data;
        return {
          title: post.title,
          summary: post.selftext
            ? post.selftext.slice(0, 200).replace(/\n/g, " ")
            : `r/${post.subreddit} · ${post.score} 赞 · ${post.num_comments} 评论`,
          platform: "reddit",
          url: post.url.startsWith("http") ? post.url : `${REDDIT_BASE}${post.permalink}`,
          heatScore: calculateHeat(post),
          category: categorizeReddit(post.subreddit, post.title),
          metadata: {
            subreddit: post.subreddit,
            score: post.score,
            comments: post.num_comments,
            permalink: `${REDDIT_BASE}${post.permalink}`,
          },
        };
      });
  } catch (error) {
    console.warn(`Reddit r/${subreddit} fetch failed:`, error);
    return [];
  }
}

export const redditSource: DataSource = {
  platform: "reddit",
  name: "Reddit",

  async fetchTopics() {
    const results = await Promise.all(
      SUBREDDITS.map((sub) => fetchSubreddit(sub, 5))
    );
    return results.flat();
  },
};
