import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/stats — accurate dashboard stats from full database
export async function GET() {
  try {
    const topics = await prisma.hotTopic.findMany({
      select: {
        heatScore: true,
        platform: true,
        trendDirection: true,
        sentiment: true,
        category: true,
        createdAt: true,
      },
    });

    const totalTopics = topics.length;
    const avgHeatScore = totalTopics > 0
      ? Math.round(topics.reduce((s, t) => s + t.heatScore, 0) / totalTopics)
      : 0;
    const surgingTopics = topics.filter((t) => t.trendDirection === "surging").length;
    const platformsCovered = new Set(topics.map((t) => t.platform)).size;

    // Platform breakdown
    const platformCounts: Record<string, number> = {};
    for (const t of topics) {
      platformCounts[t.platform] = (platformCounts[t.platform] || 0) + 1;
    }

    // Category breakdown
    const categoryCounts: Record<string, number> = {};
    for (const t of topics) {
      const cat = t.category || "unknown";
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    }

    // Recent activity (topics added in last 24h)
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentlyAdded = topics.filter((t) => new Date(t.createdAt) > oneDayAgo).length;

    // Most common sentiment
    const sentimentCounts: Record<string, number> = {};
    for (const t of topics) {
      const s = t.sentiment || "neutral";
      sentimentCounts[s] = (sentimentCounts[s] || 0) + 1;
    }
    const topSentiment = Object.entries(sentimentCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "neutral";

    return NextResponse.json({
      totalTopics,
      avgHeatScore,
      surgingTopics,
      platformsCovered,
      topSentiment,
      recentlyAdded,
      platformCounts,
      categoryCounts,
      lastUpdated: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Failed to fetch stats:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
