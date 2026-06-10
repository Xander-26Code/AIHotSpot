import {
  chatCompletion,
  chatCompletionStream,
  AI_MODELS,
  type AIModelKey,
} from "@/lib/openrouter";

// AI service layer — all AI-powered analysis goes through here

const SYSTEM_PROMPTS = {
  summary: `你是一个专业的内容分析助手。你的任务是对热点话题进行简洁的总结，突出对内容创作者最有价值的信息：话题为什么热、核心争议点、以及可以切入的内容角度。请用中文回答，控制在 200 字以内。`,

  sentiment: `你是一个情感分析专家。分析以下热点话题的公众情绪倾向。返回 JSON 格式：
{
  "sentiment": "positive/negative/neutral/mixed",
  "confidence": 0.0-1.0,
  "breakdown": {"positive": 0-100, "negative": 0-100, "neutral": 0-100},
  "keyEmotions": ["情绪1", "情绪2"],
  "briefAnalysis": "简短分析说明"
}`,

  prediction: `你是一个趋势预测专家。基于以下热点话题的当前数据，预测未来24小时的热度变化趋势。返回 JSON 格式：
{
  "direction": "surging/rising/stable/falling",
  "confidence": 0.0-1.0,
  "peakInHours": 预测峰值时间（小时）,
  "predictedPeakScore": 预测峰值热度（0-100）,
  "factors": ["影响因素1", "影响因素2"],
  "advice": "对内容创作者的建议，现在是不是做这个话题的好时机"
}`,

  contentIdeas: `你是一个内容创意专家。针对以下热点话题，为内容创作者生成 3-5 个具体的内容创意方案。返回 JSON 格式：
{
  "ideas": [
    {
      "angle": "内容角度",
      "title": "吸引眼球的标题建议",
      "keywords": ["关键词1", "关键词2", "关键词3"],
      "difficulty": "easy/medium/hard",
      "estimatedEngagement": "low/medium/high",
      "contentType": "视频/图文/长文/短文案",
      "outline": "内容大纲要点"
    }
  ],
  "bestTimeToPost": "建议发布时间",
  "targetAudience": "目标受众描述"
}`,
};

export interface AIAnalysisOptions {
  modelKey?: AIModelKey;
  temperature?: number;
  maxTokens?: number;
}

/**
 * Generate a summary for a hot topic
 */
export async function generateSummary(
  title: string,
  summary: string,
  platform: string,
  heatScore: number,
  options?: AIAnalysisOptions
): Promise<string> {
  const response = await chatCompletion(
    [
      { role: "system", content: SYSTEM_PROMPTS.summary },
      {
        role: "user",
        content: `请分析以下热点话题：\n\n标题：${title}\n摘要：${summary}\n平台：${platform}\n热度：${heatScore}/100`,
      },
    ],
    {
      model: AI_MODELS[options?.modelKey || "balanced"],
      temperature: options?.temperature ?? 0.5,
      maxTokens: options?.maxTokens ?? 400,
    }
  );

  return response.choices[0]?.message?.content || "";
}

/**
 * Analyze sentiment for a hot topic
 */
export async function analyzeSentiment(
  title: string,
  summary: string,
  options?: AIAnalysisOptions
): Promise<{
  sentiment: string;
  confidence: number;
  breakdown: { positive: number; negative: number; neutral: number };
  keyEmotions: string[];
  briefAnalysis: string;
} | null> {
  const response = await chatCompletion(
    [
      { role: "system", content: SYSTEM_PROMPTS.sentiment },
      {
        role: "user",
        content: `分析以下话题的公众情绪：\n\n标题：${title}\n摘要：${summary}`,
      },
    ],
    {
      model: AI_MODELS[options?.modelKey || "fast"],
      temperature: 0.3,
      maxTokens: 500,
    }
  );

  const text = response.choices[0]?.message?.content || "";
  try {
    // Try to extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
    return null;
  } catch {
    return null;
  }
}

/**
 * Predict trend for a hot topic
 */
export async function predictTrend(
  title: string,
  heatScore: number,
  currentDirection: string,
  heatHistory: { time: string; score: number }[],
  options?: AIAnalysisOptions
): Promise<{
  direction: string;
  confidence: number;
  peakInHours: number;
  predictedPeakScore: number;
  factors: string[];
  advice: string;
} | null> {
  const recentHistory = heatHistory.slice(-6).map((h) => ({
    time: new Date(h.time).toLocaleTimeString("zh-CN"),
    score: h.score,
  }));

  const response = await chatCompletion(
    [
      { role: "system", content: SYSTEM_PROMPTS.prediction },
      {
        role: "user",
        content: `预测以下话题的热度趋势：\n\n标题：${title}\n当前热度：${heatScore}/100\n当前趋势：${currentDirection}\n最近6小时热度变化：${JSON.stringify(recentHistory)}`,
      },
    ],
    {
      model: AI_MODELS[options?.modelKey || "balanced"],
      temperature: 0.4,
      maxTokens: 600,
    }
  );

  const text = response.choices[0]?.message?.content || "";
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
    return null;
  } catch {
    return null;
  }
}

/**
 * Generate content ideas for content creators
 */
export async function generateContentIdeas(
  title: string,
  summary: string,
  category: string | null,
  options?: AIAnalysisOptions
): Promise<{
  ideas: {
    angle: string;
    title: string;
    keywords: string[];
    difficulty: string;
    estimatedEngagement: string;
    contentType: string;
    outline: string;
  }[];
  bestTimeToPost: string;
  targetAudience: string;
} | null> {
  const response = await chatCompletion(
    [
      { role: "system", content: SYSTEM_PROMPTS.contentIdeas },
      {
        role: "user",
        content: `为以下热点话题生成内容创意：\n\n标题：${title}\n摘要：${summary}${category ? `\n分类：${category}` : ""}`,
      },
    ],
    {
      model: AI_MODELS[options?.modelKey || "balanced"],
      temperature: 0.8,
      maxTokens: 1000,
    }
  );

  const text = response.choices[0]?.message?.content || "";
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
    return null;
  } catch {
    return null;
  }
}
