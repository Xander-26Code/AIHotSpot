import type { HotTopic, HeatDataPoint, ContentIdea } from "@/types";
import type { Platform } from "@/types";

// Generate realistic heat history for the past 24 hours
function generateHeatHistory(
  baseScore: number,
  trend: "rising" | "falling" | "stable" | "surging",
  hours: number = 24
): HeatDataPoint[] {
  const history: HeatDataPoint[] = [];
  const now = new Date();
  let score = baseScore - (trend === "rising" || trend === "surging" ? 20 : 0);

  for (let i = hours; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60 * 60 * 1000);
    const noise = (Math.random() - 0.5) * 8;

    switch (trend) {
      case "surging":
        score += (hours - i) * 1.5 + noise;
        break;
      case "rising":
        score += (hours - i) * 0.4 + noise;
        break;
      case "falling":
        score -= (hours - i) * 0.3 + noise;
        break;
      default:
        score += noise;
    }

    score = Math.max(5, Math.min(98, score));
    history.push({ time: time.toISOString(), score: Math.round(score * 10) / 10 });
  }

  return history;
}

// Content ideas for content creators
const CONTENT_IDEAS: Record<string, ContentIdea[]> = {
  tech: [
    {
      angle: "深度解析",
      title: "{topic}技术原理深度剖析：为什么它如此重要",
      keywords: ["技术解析", "原理", "架构"],
      difficulty: "hard",
      estimatedEngagement: "high",
    },
    {
      angle: "入门指南",
      title: "小白也能懂：{topic}完全入门指南",
      keywords: ["入门", "教程", "新手"],
      difficulty: "easy",
      estimatedEngagement: "medium",
    },
    {
      angle: "趋势分析",
      title: "2026年{topic}发展趋势：这5个变化你不能错过",
      keywords: ["趋势", "2026", "预测"],
      difficulty: "medium",
      estimatedEngagement: "high",
    },
  ],
  entertainment: [
    {
      angle: "吃瓜整理",
      title: "{topic}事件完整时间线：从起因到最新进展",
      keywords: ["时间线", "整理", "吃瓜"],
      difficulty: "easy",
      estimatedEngagement: "high",
    },
    {
      angle: "观点评论",
      title: "关于{topic}，我有不同的看法",
      keywords: ["观点", "评论", "思考"],
      difficulty: "medium",
      estimatedEngagement: "medium",
    },
  ],
  default: [
    {
      angle: "热点解读",
      title: "一文读懂{topic}：你关心的都在这里",
      keywords: ["解读", "热点", "科普"],
      difficulty: "easy",
      estimatedEngagement: "high",
    },
    {
      angle: "深度分析",
      title: "{topic}背后：你不知道的3个真相",
      keywords: ["深度", "分析", "揭秘"],
      difficulty: "medium",
      estimatedEngagement: "high",
    },
  ],
};

function getContentIdeas(category: string | null): ContentIdea[] {
  if (category && CONTENT_IDEAS[category]) {
    return CONTENT_IDEAS[category];
  }
  return CONTENT_IDEAS.default;
}

// Mock hot topics across platforms
const MOCK_TOPICS: Omit<HotTopic, "id" | "heatHistory" | "aiContentIdeas" | "createdAt" | "updatedAt">[] = [
  {
    title: "Apple 发布 Vision Pro 3：空间计算的下一个时代",
    summary: "Apple 在 WWDC 2026 上发布了第三代 Vision Pro，带来革命性的空间计算体验升级，包括更轻的机身、更强的算力和全新的 AI 交互方式。",
    platform: "weibo" as Platform,
    url: "https://s.weibo.com/top/summary?cate=realtimehot",
    heatScore: 96,
    sentiment: "positive",
    category: "tech",
    aiAnalysis: null,
    aiSummary: null,
    trendDirection: "surging",
    metadata: null,
  },
  {
    title: "GPT-5 正式开源：OpenAI 宣布重大战略转变",
    summary: "OpenAI 宣布将 GPT-5 模型完全开源，包括模型权重、训练代码和技术论文，引发全球 AI 社区震动。",
    platform: "twitter" as Platform,
    url: "https://twitter.com/search?q=GPT5",
    heatScore: 94,
    sentiment: "positive",
    category: "tech",
    aiAnalysis: null,
    aiSummary: null,
    trendDirection: "surging",
    metadata: null,
  },
  {
    title: "中国足球队闯入 2026 世界杯 16 强",
    summary: "中国男足在 2026 世界杯小组赛中以 2-1 战胜对手，历史性地闯入世界杯淘汰赛阶段。",
    platform: "weibo" as Platform,
    url: "https://s.weibo.com/top/summary?cate=realtimehot",
    heatScore: 98,
    sentiment: "positive",
    category: "sports",
    aiAnalysis: null,
    aiSummary: null,
    trendDirection: "surging",
    metadata: null,
  },
  {
    title: "特斯拉 Optimus 机器人正式量产：售价 2 万美元",
    summary: "特斯拉宣布 Optimus 人形机器人正式量产，起售价 2 万美元，首批将用于物流和制造业。",
    platform: "reddit" as Platform,
    url: "https://www.reddit.com/r/technology/",
    heatScore: 88,
    sentiment: "mixed",
    category: "tech",
    aiAnalysis: null,
    aiSummary: null,
    trendDirection: "rising",
    metadata: null,
  },
  {
    title: "React 20 发布：全新编译器架构与流式 SSR 革命",
    summary: "React 团队发布 React 20，引入了全新的编译时优化架构和革命性的流式服务端渲染能力。",
    platform: "hackernews" as Platform,
    url: "https://news.ycombinator.com/",
    heatScore: 85,
    sentiment: "positive",
    category: "tech",
    aiAnalysis: null,
    aiSummary: null,
    trendDirection: "rising",
    metadata: null,
  },
  {
    title: "全球气温连续 18 个月创新高：气候危机迫在眉睫",
    summary: "世界气象组织报告显示，全球平均气温已连续 18 个月打破历史纪录，多国出现极端天气。",
    platform: "twitter" as Platform,
    url: "https://twitter.com/search?q=climate",
    heatScore: 82,
    sentiment: "negative",
    category: "science",
    aiAnalysis: null,
    aiSummary: null,
    trendDirection: "rising",
    metadata: null,
  },
  {
    title: "知乎热榜：为什么大厂都在裁撤中层管理？",
    summary: "2026年上半年，多家互联网大厂宣布扁平化改革，大量中层管理岗位被裁撤，引发职场人热议。",
    platform: "zhihu" as Platform,
    url: "https://www.zhihu.com/hot",
    heatScore: 78,
    sentiment: "mixed",
    category: "business",
    aiAnalysis: null,
    aiSummary: null,
    trendDirection: "stable",
    metadata: null,
  },
  {
    title: "Bun 2.0 发布：Node.js 的终结者还是补充者？",
    summary: "Bun 2.0 正式版发布，宣称在性能、兼容性和生态上全面超越 Node.js，引发开发者社区激烈讨论。",
    platform: "github" as Platform,
    url: "https://github.com/trending",
    heatScore: 76,
    sentiment: "mixed",
    category: "tech",
    aiAnalysis: null,
    aiSummary: null,
    trendDirection: "rising",
    metadata: null,
  },
  {
    title: "《黑神话：悟空 2》首支预告片发布",
    summary: "游戏科学发布《黑神话：悟空 2》首支实机预告，画面和战斗系统全面进化，全球玩家期待值拉满。",
    platform: "weibo" as Platform,
    url: "https://s.weibo.com/top/summary?cate=realtimehot",
    heatScore: 91,
    sentiment: "positive",
    category: "entertainment",
    aiAnalysis: null,
    aiSummary: null,
    trendDirection: "surging",
    metadata: null,
  },
  {
    title: "远程办公终结：微软要求全员返回办公室",
    summary: "微软宣布从下月起取消远程办公政策，要求所有员工每周至少 4 天到办公室工作，引发员工抗议。",
    platform: "reddit" as Platform,
    url: "https://www.reddit.com/r/technology/",
    heatScore: 72,
    sentiment: "negative",
    category: "business",
    aiAnalysis: null,
    aiSummary: null,
    trendDirection: "rising",
    metadata: null,
  },
  {
    title: "新型减肥药获 FDA 批准：每月一针减重 20%",
    summary: "美国 FDA 批准新一代 GLP-1 减肥药物，临床试验显示每月注射一次可平均减重 20%，副作用更低。",
    platform: "twitter" as Platform,
    url: "https://twitter.com/search?q=weightloss",
    heatScore: 74,
    sentiment: "positive",
    category: "health",
    aiAnalysis: null,
    aiSummary: null,
    trendDirection: "rising",
    metadata: null,
  },
  {
    title: "为什么越来越多的年轻人选择不买房？",
    summary: "最新调查显示 90 后、00 后购房意愿降至历史新低，「终身租房」观念正在年轻一代中流行。",
    platform: "zhihu" as Platform,
    url: "https://www.zhihu.com/hot",
    heatScore: 80,
    sentiment: "mixed",
    category: "lifestyle",
    aiAnalysis: null,
    aiSummary: null,
    trendDirection: "stable",
    metadata: null,
  },
  {
    title: "AI 生成的音乐获格莱美提名：艺术的定义正在改变",
    summary: "一首完全由 AI 生成的歌曲获得 2026 年格莱美「年度歌曲」提名，引发关于 AI 与艺术边界的大讨论。",
    platform: "hackernews" as Platform,
    url: "https://news.ycombinator.com/",
    heatScore: 83,
    sentiment: "mixed",
    category: "tech",
    aiAnalysis: null,
    aiSummary: null,
    trendDirection: "rising",
    metadata: null,
  },
  {
    title: "SpaceX 星舰首次载人火星任务：2028 年启程",
    summary: "SpaceX 正式公布星舰首次载人火星任务时间表，计划 2028 年 10 月发射，4 名宇航员将飞行 6 个月。",
    platform: "twitter" as Platform,
    url: "https://twitter.com/search?q=spacex",
    heatScore: 86,
    sentiment: "positive",
    category: "science",
    aiAnalysis: null,
    aiSummary: null,
    trendDirection: "surging",
    metadata: null,
  },
  {
    title: "iPhone 18 折叠屏版偷跑：真机上手图曝光",
    summary: "供应链消息人士泄露 iPhone 18 折叠屏真机上手图，采用横向折叠设计，预计起售价 ¥14999。",
    platform: "weibo" as Platform,
    url: "https://s.weibo.com/top/summary?cate=realtimehot",
    heatScore: 92,
    sentiment: "positive",
    category: "tech",
    aiAnalysis: null,
    aiSummary: null,
    trendDirection: "surging",
    metadata: null,
  },
];

// Generate full mock data with history and content ideas
export function generateMockTopics(): Omit<HotTopic, "id" | "createdAt" | "updatedAt">[] {
  return MOCK_TOPICS.map((topic) => ({
    ...topic,
    heatHistory: generateHeatHistory(topic.heatScore, topic.trendDirection || "stable"),
    aiContentIdeas: getContentIdeas(topic.category),
  }));
}

// Dashboard stats
export function generateMockStats(): {
  totalTopics: number;
  avgHeatScore: number;
  surgingTopics: number;
  platformsCovered: number;
  topSentiment: string;
  lastUpdated: string;
} {
  const topics = MOCK_TOPICS;
  return {
    totalTopics: topics.length,
    avgHeatScore: Math.round(topics.reduce((s, t) => s + t.heatScore, 0) / topics.length),
    surgingTopics: topics.filter((t) => t.trendDirection === "surging").length,
    platformsCovered: new Set(topics.map((t) => t.platform)).size,
    topSentiment: "mixed",
    lastUpdated: new Date().toISOString(),
  };
}
