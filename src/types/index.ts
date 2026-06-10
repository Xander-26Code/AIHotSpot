// Platform types
export type Platform =
  | "weibo"
  | "zhihu"
  | "twitter"
  | "reddit"
  | "github"
  | "hackernews";

// Sentiment types
export type Sentiment = "positive" | "negative" | "neutral" | "mixed";

// Trend direction
export type TrendDirection = "rising" | "falling" | "stable" | "surging";

// Hot topic category
export type Category =
  | "tech"
  | "entertainment"
  | "sports"
  | "science"
  | "business"
  | "health"
  | "lifestyle";

// Heat history data point
export interface HeatDataPoint {
  time: string; // ISO date string
  score: number; // 0-100
}

// AI analysis types
export type AnalysisType =
  | "summary"
  | "sentiment"
  | "prediction"
  | "content_ideas"
  | "full";

// Alert types
export type AlertType = "heat" | "sentiment" | "trend_change";

// Hot topic (matches Prisma schema)
export interface HotTopic {
  id: string;
  title: string;
  summary: string;
  platform: Platform;
  url: string;
  heatScore: number;
  heatHistory: HeatDataPoint[];
  sentiment: Sentiment | null;
  category: Category | null;
  aiAnalysis: string | null;
  aiSummary: string | null;
  aiContentIdeas: ContentIdea[] | null;
  trendDirection: TrendDirection | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

// Content idea from AI
export interface ContentIdea {
  angle: string;
  title: string;
  keywords: string[];
  difficulty: "easy" | "medium" | "hard";
  estimatedEngagement: "low" | "medium" | "high";
}

// Alert
export interface Alert {
  id: string;
  topicId: string | null;
  name: string;
  keyword: string | null;
  threshold: number;
  platform: Platform | null;
  enabled: boolean;
  type: AlertType;
  notifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// API response wrappers
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface TrendData {
  platform: Platform;
  time: string;
  avgHeat: number;
  topicCount: number;
  topCategories: { category: string; count: number }[];
}

// Platform configuration
export interface PlatformConfig {
  id: Platform;
  name: string;
  label: string;
  color: string;
  icon: string;
  baseUrl: string;
  enabled: boolean;
}

// AI analysis request/response
export interface AIAnalysisRequest {
  topicId: string;
  type: AnalysisType;
  model?: string;
}

export interface AIAnalysisResponse {
  topicId: string;
  type: AnalysisType;
  result: string;
  model: string;
  tokensUsed?: number;
  cost?: number;
}

// Dashboard stats
export interface DashboardStats {
  totalTopics: number;
  avgHeatScore: number;
  surgingTopics: number;
  platformsCovered: number;
  topSentiment: Sentiment;
  lastUpdated: string;
}
