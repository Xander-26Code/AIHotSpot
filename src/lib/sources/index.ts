/**
 * Data source aggregator — fetches from all enabled sources,
 * ingests into database via the hot topic engine.
 */

import { prisma } from "@/lib/prisma";
import { hackernewsSource } from "./hackernews";
import { twitterSource } from "./twitter";
import { redditSource } from "./reddit";
import { githubSource } from "./github-trending";
import { ingestTopic } from "@/lib/hot-topic-engine";
import type { DataSource, HotTopicInput } from "./types";

// All available sources
const ALL_SOURCES: DataSource[] = [
  hackernewsSource,
  twitterSource,
  redditSource,
  githubSource,
];

// Sources that don't need API keys (always enabled)
const FREE_SOURCES = ["hackernews", "github"];

export interface RefreshResult {
  source: string;
  fetched: number;
  ingested: number;
  errors: number;
  duration: number;
  error?: string;
}

/**
 * Refresh all enabled sources and ingest into database
 */
export async function refreshAllSources(): Promise<RefreshResult[]> {
  const results: RefreshResult[] = [];

  for (const source of ALL_SOURCES) {
    const start = Date.now();
    const result: RefreshResult = {
      source: source.name,
      fetched: 0,
      ingested: 0,
      errors: 0,
      duration: 0,
    };

    try {
      // Skip Twitter if no API key
      if (source.platform === "twitter" && !process.env.X_API_KEY) {
        result.error = "X_API_KEY not set — skipped";
        results.push(result);
        continue;
      }

      console.log(`🔄 Fetching from ${source.name}...`);
      const topics = await source.fetchTopics();
      result.fetched = topics.length;

      // Ingest each topic
      for (const topic of topics) {
        try {
          await ingestTopic({
            title: topic.title,
            summary: topic.summary,
            platform: topic.platform as "twitter" | "reddit" | "github" | "hackernews",
            url: topic.url,
            category: topic.category || undefined,
            sourceCreatedAt: topic.sourceCreatedAt,
            metadata: topic.metadata,
            mentions: (topic.metadata?.likes as number) || (topic.metadata?.score as number) || 50,
            engagement:
              ((topic.metadata?.retweets as number) || 0) +
              ((topic.metadata?.replies as number) || (topic.metadata?.comments as number) || 0),
          });
          result.ingested++;
        } catch (e) {
          result.errors++;
          console.warn(`  Failed to ingest "${topic.title.slice(0, 60)}":`, e);
        }
      }

      console.log(`✅ ${source.name}: ${result.ingested}/${result.fetched} topics ingested`);
    } catch (error) {
      result.error = String(error);
      console.error(`❌ ${source.name} failed:`, error);
    }

    result.duration = Date.now() - start;
    results.push(result);
  }

  return results;
}

/**
 * Check if any data sources need API keys
 */
export function getSourceStatus(): {
  source: string;
  available: boolean;
  reason?: string;
}[] {
  return ALL_SOURCES.map((s) => {
    if (s.platform === "twitter" && !process.env.X_API_KEY) {
      return { source: s.name, available: false, reason: "需要 X_API_KEY" };
    }
    if (s.platform === "reddit") {
      return { source: s.name, available: true, reason: "免费，有频率限制" };
    }
    if (FREE_SOURCES.includes(s.platform)) {
      return { source: s.name, available: true, reason: "免费，无需 API Key" };
    }
    return { source: s.name, available: true, reason: "已配置" };
  });
}
