import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/hotspots/[id] — get single topic with full details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const topic = await prisma.hotTopic.findUnique({
      where: { id },
      include: {
        alerts: true,
        analysisLogs: {
          orderBy: { createdAt: "desc" },
          take: 5,
        },
      },
    });

    if (!topic) {
      return NextResponse.json(
        { error: "Topic not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ...topic,
      heatHistory: JSON.parse(topic.heatHistory),
      aiContentIdeas: topic.aiContentIdeas
        ? JSON.parse(topic.aiContentIdeas)
        : null,
    });
  } catch (error) {
    console.error("Failed to fetch hotspot:", error);
    return NextResponse.json(
      { error: "Failed to fetch hotspot" },
      { status: 500 }
    );
  }
}
