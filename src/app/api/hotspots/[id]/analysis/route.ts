import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAIConfigured } from "@/lib/openrouter";
import {
  generateSummary,
  analyzeSentiment,
  predictTrend,
  generateContentIdeas,
} from "@/lib/ai-service";

// POST /api/hotspots/[id]/analysis — trigger AI analysis for one topic
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (!isAIConfigured()) {
    return NextResponse.json(
      { error: "AI service not configured. Set OPENROUTER_API_KEY in .env" },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const analysisType = body.type || "full";

    const topic = await prisma.hotTopic.findUnique({
      where: { id },
    });

    if (!topic) {
      return NextResponse.json(
        { error: "Topic not found" },
        { status: 404 }
      );
    }

    const results: Record<string, unknown> = {};
    const heatHistory = JSON.parse(topic.heatHistory);

    // Run requested analysis types
    if (analysisType === "summary" || analysisType === "full") {
      const summary = await generateSummary(
        topic.title,
        topic.summary,
        topic.platform,
        topic.heatScore
      );

      if (summary) {
        await prisma.hotTopic.update({
          where: { id },
          data: { aiSummary: summary },
        });
        await prisma.aIAnalysisLog.create({
          data: {
            topicId: id,
            type: "summary",
            model: "claude-sonnet",
            prompt: `Summarize: ${topic.title}`,
            output: summary,
          },
        });
        results.summary = summary;
      }
    }

    if (analysisType === "sentiment" || analysisType === "full") {
      const sentiment = await analyzeSentiment(topic.title, topic.summary);

      if (sentiment) {
        await prisma.hotTopic.update({
          where: { id },
          data: { sentiment: sentiment.sentiment },
        });
        await prisma.aIAnalysisLog.create({
          data: {
            topicId: id,
            type: "sentiment",
            model: "gemini-flash",
            prompt: `Analyze sentiment: ${topic.title}`,
            output: JSON.stringify(sentiment),
          },
        });
        results.sentiment = sentiment;
      }
    }

    if (analysisType === "prediction" || analysisType === "full") {
      const prediction = await predictTrend(
        topic.title,
        topic.heatScore,
        topic.trendDirection || "stable",
        heatHistory
      );

      if (prediction) {
        await prisma.hotTopic.update({
          where: { id },
          data: { trendDirection: prediction.direction },
        });
        await prisma.aIAnalysisLog.create({
          data: {
            topicId: id,
            type: "prediction",
            model: "claude-sonnet",
            prompt: `Predict trend: ${topic.title}`,
            output: JSON.stringify(prediction),
          },
        });
        results.prediction = prediction;
      }
    }

    if (analysisType === "content_ideas" || analysisType === "full") {
      const ideas = await generateContentIdeas(
        topic.title,
        topic.summary,
        topic.category
      );

      if (ideas) {
        await prisma.hotTopic.update({
          where: { id },
          data: { aiContentIdeas: JSON.stringify(ideas) },
        });
        await prisma.aIAnalysisLog.create({
          data: {
            topicId: id,
            type: "content_ideas",
            model: "claude-sonnet",
            prompt: `Generate content ideas: ${topic.title}`,
            output: JSON.stringify(ideas),
          },
        });
        results.contentIdeas = ideas;
      }
    }

    return NextResponse.json({
      topicId: id,
      type: analysisType,
      results,
      model: "mixed",
    });
  } catch (error) {
    console.error("AI analysis failed:", error);
    return NextResponse.json(
      { error: "AI analysis failed" },
      { status: 500 }
    );
  }
}
