import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/alerts — list alerts
export async function GET() {
  try {
    const alerts = await prisma.alert.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        topic: {
          select: { id: true, title: true, platform: true, heatScore: true },
        },
      },
    });
    return NextResponse.json(alerts);
  } catch (error) {
    console.error("Failed to fetch alerts:", error);
    return NextResponse.json(
      { error: "Failed to fetch alerts" },
      { status: 500 }
    );
  }
}

// POST /api/alerts — create alert
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const alert = await prisma.alert.create({
      data: {
        name: body.name || "",
        keyword: body.keyword,
        threshold: body.threshold || 70,
        platform: body.platform,
        type: body.type || "heat",
        topicId: body.topicId,
        enabled: body.enabled ?? true,
      },
    });
    return NextResponse.json(alert, { status: 201 });
  } catch (error) {
    console.error("Failed to create alert:", error);
    return NextResponse.json(
      { error: "Failed to create alert" },
      { status: 500 }
    );
  }
}
