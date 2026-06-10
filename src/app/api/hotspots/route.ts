import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/hotspots — list hot topics with filtering, sorting, pagination
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get("pageSize") || "12")));
  const platform = searchParams.get("platform");
  const category = searchParams.get("category");
  const sentiment = searchParams.get("sentiment");
  const sortBy = searchParams.get("sortBy") || "heatScore";
  const sortOrder = searchParams.get("sortOrder") || "desc";
  const search = searchParams.get("search");

  // Build where clause
  const where: Record<string, unknown> = {};
  if (platform) where.platform = platform;
  if (category) where.category = category;
  if (sentiment) where.sentiment = sentiment;
  if (search) {
    where.OR = [
      { title: { contains: search } },
      { summary: { contains: search } },
    ];
  }

  // Build orderBy
  const orderBy: Record<string, string> = {};
  orderBy[sortBy] = sortOrder;

  try {
    const [topics, total] = await Promise.all([
      prisma.hotTopic.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true,
          title: true,
          summary: true,
          platform: true,
          url: true,
          heatScore: true,
          heatHistory: true,
          sentiment: true,
          category: true,
          trendDirection: true,
          aiSummary: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.hotTopic.count({ where }),
    ]);

    // Parse heatHistory from JSON string
    const parsed = topics.map((t) => ({
      ...t,
      heatHistory: JSON.parse(t.heatHistory),
    }));

    return NextResponse.json({
      data: parsed,
      total,
      page,
      pageSize,
      hasMore: page * pageSize < total,
    });
  } catch (error) {
    console.error("Failed to fetch hotspots:", error);
    return NextResponse.json(
      { error: "Failed to fetch hotspots" },
      { status: 500 }
    );
  }
}

// POST /api/hotspots — ingest/refresh hot topics
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (Array.isArray(body)) {
      // Batch create
      const created = [];
      for (const topic of body) {
        const t = await prisma.hotTopic.create({
          data: {
            title: topic.title,
            summary: topic.summary || "",
            platform: topic.platform,
            url: topic.url || "",
            heatScore: topic.heatScore || 0,
            heatHistory: topic.heatHistory
              ? JSON.stringify(topic.heatHistory)
              : "[]",
            sentiment: topic.sentiment,
            category: topic.category,
            trendDirection: topic.trendDirection,
          },
        });
        created.push(t);
      }
      return NextResponse.json(created, { status: 201 });
    }

    // Single create
    const topic = await prisma.hotTopic.create({
      data: {
        title: body.title,
        summary: body.summary || "",
        platform: body.platform,
        url: body.url || "",
        heatScore: body.heatScore || 0,
        heatHistory: body.heatHistory ? JSON.stringify(body.heatHistory) : "[]",
        sentiment: body.sentiment,
        category: body.category,
        trendDirection: body.trendDirection,
      },
    });

    return NextResponse.json(topic, { status: 201 });
  } catch (error) {
    console.error("Failed to create hotspot:", error);
    return NextResponse.json(
      { error: "Failed to create hotspot" },
      { status: 500 }
    );
  }
}
