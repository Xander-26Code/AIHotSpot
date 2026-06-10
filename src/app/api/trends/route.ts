import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/trends — get trend data
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const hours = parseInt(searchParams.get("hours") || "24");
  const platform = searchParams.get("platform");

  try {
    const where: Record<string, unknown> = {};
    if (platform) where.platform = platform;

    const topics = await prisma.hotTopic.findMany({
      where,
      select: {
        platform: true,
        heatHistory: true,
        category: true,
        heatScore: true,
      },
    });

    // Aggregate trend data by time
    const trendMap = new Map<string, { totalHeat: number; count: number }>();

    for (const topic of topics) {
      const history = JSON.parse(topic.heatHistory);
      const recentHistory = history.slice(-hours);

      for (const point of recentHistory) {
        const timeKey = new Date(point.time).toISOString().slice(0, 13); // Hour bucket
        const existing = trendMap.get(timeKey) || { totalHeat: 0, count: 0 };
        existing.totalHeat += point.score;
        existing.count += 1;
        trendMap.set(timeKey, existing);
      }
    }

    const trendData = Array.from(trendMap.entries())
      .map(([time, data]) => ({
        time,
        avgHeat: Math.round((data.totalHeat / data.count) * 10) / 10,
        topicCount: data.count,
      }))
      .sort((a, b) => a.time.localeCompare(b.time));

    // Platform breakdown
    const platformBreakdown = topics.reduce((acc, t) => {
      const p = t.platform as string;
      acc[p] = (acc[p] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Category breakdown
    const categoryBreakdown = topics.reduce((acc, t) => {
      const c = t.category || "unknown";
      acc[c] = (acc[c] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return NextResponse.json({
      trendData,
      platformBreakdown,
      categoryBreakdown,
      totalTopics: topics.length,
      avgHeatScore:
        topics.length > 0
          ? Math.round(
              (topics.reduce((s, t) => s + t.heatScore, 0) / topics.length) * 10
            ) / 10
          : 0,
    });
  } catch (error) {
    console.error("Failed to fetch trends:", error);
    return NextResponse.json(
      { error: "Failed to fetch trends" },
      { status: 500 }
    );
  }
}
