import { prisma } from "@/lib/prisma";
import { calculateHeatScore, calculateTrend, findDuplicates } from "@/lib/utils";
import type { HeatDataPoint, Platform, Sentiment } from "@/types";

/**
 * Hot Topic Engine
 *
 * Handles topic ingestion, heat score calculation,
 * duplicate detection, and auto-classification.
 */

interface IngestTopicInput {
  title: string;
  summary: string;
  platform: Platform;
  url: string;
  mentions?: number;
  engagement?: number;
  category?: string;
  sourceCreatedAt?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Ingest a single topic — with duplicate detection + heat calculation
 */
export async function ingestTopic(input: IngestTopicInput) {
  // Check for duplicates
  const existing = await prisma.hotTopic.findMany({
    where: { platform: input.platform },
    select: { title: true },
  });

  const duplicates = findDuplicates(
    input.title,
    existing.map((t) => t.title)
  );

  if (duplicates.length > 0) {
    // Update existing topic's heat score instead of creating duplicate
    const existingTopic = await prisma.hotTopic.findFirst({
      where: { title: duplicates[0] },
    });

    if (existingTopic) {
      const newScore = calculateHeatScore(
        input.mentions || 100,
        input.engagement || 100,
        0
      );

      const history: HeatDataPoint[] = JSON.parse(existingTopic.heatHistory);
      history.push({
        time: new Date().toISOString(),
        score: newScore,
      });

      // Keep last 100 data points
      const trimmedHistory = history.slice(-100);

      return prisma.hotTopic.update({
        where: { id: existingTopic.id },
        data: {
          heatScore: newScore,
          heatHistory: JSON.stringify(trimmedHistory),
          trendDirection: calculateTrend(trimmedHistory),
          metadata: input.metadata ? JSON.stringify(input.metadata) : undefined,
          updatedAt: new Date(),
        },
      });
    }
  }

  // New topic
  const heatScore = calculateHeatScore(
    input.mentions || 50,
    input.engagement || 50,
    0
  );

  const history: HeatDataPoint[] = [
    { time: new Date(Date.now() - 3600000).toISOString(), score: heatScore * 0.8 },
    { time: new Date().toISOString(), score: heatScore },
  ];

  // Simple auto-classification
  const category = input.category || autoClassify(input.title, input.summary);

  return prisma.hotTopic.create({
    data: {
      title: input.title,
      summary: input.summary,
      platform: input.platform,
      url: input.url,
      heatScore,
      heatHistory: JSON.stringify(history),
      trendDirection: "rising",
      category,
      metadata: input.metadata ? JSON.stringify(input.metadata) : null,
      // Use the original source time if available, otherwise default to now()
      ...(input.sourceCreatedAt && {
        createdAt: new Date(input.sourceCreatedAt),
      }),
    },
  });
}

/**
 * Batch ingest multiple topics
 */
export async function ingestTopics(topics: IngestTopicInput[]) {
  const results = [];
  for (const topic of topics) {
    try {
      const result = await ingestTopic(topic);
      results.push({ success: true, data: result });
    } catch (error) {
      results.push({ success: false, error: String(error) });
    }
  }
  return results;
}

/**
 * Simple keyword-based auto-classification
 */
function autoClassify(title: string, summary: string): string {
  const text = `${title} ${summary}`.toLowerCase();

  const classifiers: Record<string, string[]> = {
    tech: ["ai", "app", "apple", "google", "microsoft", "tesla", "chatgpt", "gpt",
      "react", "javascript", "python", "api", "github", "startup", "tech", "手机",
      "芯片", "机器人", "自动驾驶", "编程", "代码"],
    entertainment: ["电影", "音乐", "游戏", "综艺", "明星", "预告片", "上映",
      "movie", "music", "game", "trailer", "格莱美"],
    sports: ["足球", "篮球", "世界杯", "nba", "cba", "联赛", "soccer", "football",
      "basketball", "champion"],
    science: ["nasa", "卫星", "space", "科学", "研究", "发现", "climate", "气候",
      "医学", "基因", "疫苗", "火星"],
    business: ["ipo", "股票", "投资", "裁员", "市场", "经济", "startup", "funding",
      "dollar", "人民币", "房价"],
    health: ["减肥", "健康", "药物", "fda", "medical", "health", "疾病", "病毒"],
    lifestyle: ["生活", "旅行", "美食", "教育", "买房", "租房", "消费"],
  };

  for (const [category, keywords] of Object.entries(classifiers)) {
    if (keywords.some((kw) => text.includes(kw))) {
      return category;
    }
  }

  return "tech"; // Default
}

/**
 * Refresh heat scores for all topics (simulate time decay)
 */
export async function refreshAllHeatScores() {
  const topics = await prisma.hotTopic.findMany({
    select: { id: true, heatScore: true, heatHistory: true, updatedAt: true },
  });

  const now = new Date();
  for (const topic of topics) {
    const history: HeatDataPoint[] = JSON.parse(topic.heatHistory);
    const hoursSinceLastUpdate =
      (now.getTime() - new Date(history[history.length - 1]?.time || topic.updatedAt).getTime()) /
      (1000 * 60 * 60);

    // Apply time decay
    const decayedScore = topic.heatScore * Math.exp(-hoursSinceLastUpdate / 24);
    const newScore = Math.round(Math.max(5, Math.min(98, decayedScore)) * 10) / 10;

    history.push({ time: now.toISOString(), score: newScore });
    const trimmedHistory = history.slice(-100);

    await prisma.hotTopic.update({
      where: { id: topic.id },
      data: {
        heatScore: newScore,
        heatHistory: JSON.stringify(trimmedHistory),
        trendDirection: calculateTrend(trimmedHistory),
      },
    });
  }

  return { refreshed: topics.length };
}

/**
 * Check alerts against current topics
 */
export async function checkAlerts() {
  const alerts = await prisma.alert.findMany({
    where: { enabled: true },
  });
  const topics = await prisma.hotTopic.findMany({
    select: {
      id: true,
      title: true,
      heatScore: true,
      sentiment: true,
      platform: true,
      trendDirection: true,
    },
  });

  const triggered: { alert: typeof alerts[0]; topic: typeof topics[0] }[] = [];

  for (const alert of alerts) {
    for (const topic of topics) {
      let match = false;

      switch (alert.type) {
        case "heat":
          match = topic.heatScore >= alert.threshold;
          break;
        case "sentiment":
          match = topic.sentiment === "negative";
          break;
        case "trend_change":
          match = topic.trendDirection === "surging" || topic.trendDirection === "falling";
          break;
      }

      // Optional filters
      if (match && alert.keyword) {
        match = topic.title.toLowerCase().includes(alert.keyword.toLowerCase());
      }
      if (match && alert.platform) {
        match = topic.platform === alert.platform;
      }

      if (match) {
        triggered.push({ alert, topic });
        await prisma.alert.update({
          where: { id: alert.id },
          data: { notifiedAt: new Date() },
        });
      }
    }
  }

  return triggered;
}
