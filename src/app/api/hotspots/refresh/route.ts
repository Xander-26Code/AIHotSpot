import { NextResponse } from "next/server";
import { refreshAllSources, getSourceStatus } from "@/lib/sources";

// POST /api/hotspots/refresh — fetch from all external sources
export async function POST() {
  try {
    const results = await refreshAllSources();
    return NextResponse.json({
      success: true,
      results,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Data refresh failed:", error);
    return NextResponse.json(
      { error: "Data refresh failed", details: String(error) },
      { status: 500 }
    );
  }
}

// GET /api/hotspots/refresh — check source status
export async function GET() {
  const status = getSourceStatus();
  return NextResponse.json({
    sources: status,
    nextRefresh: "手动触发",
  });
}
