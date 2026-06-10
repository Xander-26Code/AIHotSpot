// Data source interface — each platform implements this
export interface HotTopicInput {
  title: string;
  summary: string;
  platform: string;
  url: string;
  heatScore: number;
  sentiment?: string | null;
  category?: string | null;
  /** Original post/event time from the source (ISO string) */
  sourceCreatedAt?: string;
  metadata?: Record<string, unknown>;
}

export interface DataSource {
  /** Unique platform identifier */
  platform: string;
  /** Human-readable name */
  name: string;
  /** Fetch latest hot topics */
  fetchTopics(): Promise<HotTopicInput[]>;
}

export interface SourceConfig {
  enabled: boolean;
  apiKey?: string;
  maxItems?: number;
}
