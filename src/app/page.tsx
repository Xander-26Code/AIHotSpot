"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { css } from "@/styled-system/css";
import { Flame, TrendingUp, Activity, Globe, RefreshCw, Clock, CheckCircle2, X } from "lucide-react";
import { HotTopicCard } from "@/components/dashboard/hot-topic-card";
import { HeatIndexChart } from "@/components/dashboard/heat-index-chart";
import { PlatformBreakdown } from "@/components/dashboard/platform-breakdown";
import { AIInsightPanel } from "@/components/dashboard/ai-insight-panel";
import { LoadingPulse } from "@/components/shared/loading-pulse";
import type { HotTopic, PaginatedResponse } from "@/types";

const containerStyles = css({
  maxW: "1400px",
  mx: "auto",
  px: { base: 4, md: 6, lg: 8 },
  py: 8,
});

const statCardStyles = css({
  p: 5,
  borderRadius: "xl",
  background: "rgba(255, 255, 255, 0.03)",
  border: "1px solid rgba(255, 255, 255, 0.06)",
  backdropFilter: "blur(12px)",
  display: "flex",
  alignItems: "flex-start",
  gap: 4,
  transition: "all 0.2s",
  _hover: {
    borderColor: "rgba(0, 240, 255, 0.15)",
    background: "rgba(255, 255, 255, 0.04)",
  },
});

const statIconWrapper = css({
  width: "44px",
  height: "44px",
  borderRadius: "lg",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
});

interface RefreshResult {
  source: string;
  fetched: number;
  ingested: number;
  errors: number;
  duration: number;
  error?: string;
}

interface DashboardStats {
  totalTopics: number;
  avgHeatScore: number;
  surgingTopics: number;
  platformsCovered: number;
  recentlyAdded: number;
  topSentiment: string;
  platformCounts: Record<string, number>;
}

export default function DashboardPage() {
  const [topics, setTopics] = useState<HotTopic[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [trendData, setTrendData] = useState<{ time: string; value: number }[]>([]);
  const [platformData, setPlatformData] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshResults, setRefreshResults] = useState<RefreshResult[] | null>(null);
  const [showRefreshPanel, setShowRefreshPanel] = useState(false);

  async function fetchAll() {
    try {
      const [hotspotsRes, trendsRes, statsRes] = await Promise.all([
        fetch("/api/hotspots?pageSize=9&sortBy=heatScore"),
        fetch("/api/trends"),
        fetch("/api/stats"),
      ]);
      const hotspots: PaginatedResponse<HotTopic> = await hotspotsRes.json();
      const trends = await trendsRes.json();
      const statsData = await statsRes.json();

      setTopics(hotspots.data);
      setStats(statsData);
      setTrendData(
        trends.trendData?.map((d: { time: string; avgHeat: number }) => ({
          time: d.time,
          value: d.avgHeat,
        })) || []
      );
      setPlatformData(
        Object.entries(statsData.platformCounts || {}).map(
          ([name, value]) => ({ name, value: value as number })
        )
      );
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
    }
  }

  useEffect(() => {
    setLoading(true);
    fetchAll().finally(() => setLoading(false));
  }, []);

  async function handleRefresh() {
    setRefreshing(true);
    setRefreshResults(null);
    setShowRefreshPanel(true);
    try {
      const res = await fetch("/api/hotspots/refresh", { method: "POST" });
      const data = await res.json();
      setRefreshResults(data.results);
      await fetchAll(); // Reload stats + topics with fresh data
    } catch (err) {
      console.error("Refresh failed:", err);
    } finally {
      setRefreshing(false);
    }
  }

  if (loading) {
    return (
      <div className={containerStyles}>
        <LoadingPulse text="正在加载热点数据..." />
      </div>
    );
  }

  const displayStats = stats || {
    totalTopics: 0,
    avgHeatScore: 0,
    surgingTopics: 0,
    platformsCovered: 0,
    recentlyAdded: 0,
    topSentiment: "neutral",
    platformCounts: {},
  };

  return (
    <div className={containerStyles}>
      {/* Refresh Result Panel */}
      <AnimatePresence>
        {showRefreshPanel && refreshResults && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className={css({ mb: 6, overflow: "hidden" })}
          >
            <div
              className={css({
                p: 5,
                borderRadius: "xl",
                bg: "rgba(0, 240, 255, 0.05)",
                border: "1px solid rgba(0, 240, 255, 0.15)",
                position: "relative",
              })}
            >
              <div className={css({ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 4 })}>
                <div className={css({ display: "flex", alignItems: "center", gap: 2 })}>
                  <CheckCircle2 size={18} color="#22c55e" />
                  <span className={css({ fontWeight: 600, color: "text.primary" })}>
                    数据刷新完成
                  </span>
                  <span className={css({ fontSize: "xs", color: "text.muted", display: "flex", alignItems: "center", gap: 1 })}>
                    <Clock size={12} />
                    {new Date().toLocaleTimeString("zh-CN")}
                  </span>
                </div>
                <button
                  onClick={() => setShowRefreshPanel(false)}
                  className={css({
                    bg: "transparent", border: "none", color: "text.muted",
                    cursor: "pointer", p: 1, borderRadius: "sm",
                    _hover: { color: "text.primary" },
                  })}
                >
                  <X size={16} />
                </button>
              </div>
              <div className={css({ display: "flex", gap: 4, flexWrap: "wrap" })}>
                {refreshResults.map((r) => {
                  const ok = !r.error && r.ingested > 0;
                  const skipped = r.error;
                  const empty = !r.error && r.ingested === 0;
                  return (
                    <div
                      key={r.source}
                      className={css({
                        flex: "1 1 180px",
                        p: 3,
                        borderRadius: "md",
                        bg: ok ? "rgba(34, 197, 94, 0.08)" : empty ? "rgba(255,255,255,0.03)" : "rgba(239, 68, 68, 0.08)",
                        border: ok ? "1px solid rgba(34, 197, 94, 0.2)" : "1px solid rgba(255,255,255,0.04)",
                      })}
                    >
                      <div className={css({ fontSize: "xs", color: "text.muted", mb: 1 })}>
                        {r.source}
                      </div>
                      {skipped ? (
                        <div className={css({ fontSize: "xs", color: "#f59e0b" })}>
                          ⏭ {r.error}
                        </div>
                      ) : empty ? (
                        <div className={css({ fontSize: "xs", color: "text.muted" })}>
                          无新数据
                        </div>
                      ) : (
                        <div className={css({ fontSize: "sm", fontWeight: 600, color: "#22c55e" })}>
                          +{r.ingested} 条新热点
                          <span className={css({ fontSize: "xs", fontWeight: 400, color: "text.muted", ml: 1 })}>
                            / 拉取 {r.fetched} 条 · {(r.duration / 1000).toFixed(1)}s
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
        <div className={css({
          display: "flex", justifyContent: "space-between", alignItems: "flex-start",
          mb: 8, flexWrap: "wrap", gap: 4,
        })}>
          <div>
            <div className={css({ display: "flex", alignItems: "center", gap: 3, mb: 2 })}>
              <span className={css({
                display: "inline-flex", alignItems: "center", gap: 2,
                fontSize: "xs", color: "#22c55e", bg: "rgba(34, 197, 94, 0.1)",
                px: 2, py: 1, borderRadius: "full",
              })}>
                <span className={css({
                  w: "6px", h: "6px", borderRadius: "full",
                  bg: "#22c55e", animation: "pulse-glow",
                })} />
                实时监控中
              </span>
            </div>
            <h1 className={css({
              fontSize: { base: "2xl", md: "3xl", lg: "4xl" },
              fontWeight: 700, color: "text.primary", letterSpacing: "-0.5px", mb: 1,
            })}>
              热点仪表盘
            </h1>
            <p className={css({ color: "text.secondary", fontSize: "sm" })}>
              AI 驱动的多平台热点聚合 · 全库 {displayStats.totalTopics} 条热点
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className={css({
              display: "flex", alignItems: "center", gap: 2,
              px: 4, py: 2, borderRadius: "md",
              bg: refreshing ? "rgba(0,240,255,0.1)" : "rgba(255, 255, 255, 0.04)",
              border: refreshing ? "1px solid rgba(0,240,255,0.3)" : "1px solid rgba(255, 255, 255, 0.08)",
              color: refreshing ? "accent.cyan" : "text.secondary",
              fontSize: "sm", cursor: "pointer", transition: "all 0.15s",
              _hover: {
                bg: "rgba(255, 255, 255, 0.08)",
                color: "text.primary",
              },
            })}
          >
            <RefreshCw size={14} className={refreshing ? css({ animation: "spin" }) : ""} />
            {refreshing ? "拉取中..." : "刷新数据"}
          </button>
        </div>
      </motion.div>

      {/* Stats Grid — from full DB stats */}
      <div className={css({
        display: "grid",
        gridTemplateColumns: { base: "1fr", sm: "1fr 1fr", lg: "repeat(4, 1fr)" },
        gap: 4, mb: 8,
      })}>
        {[
          { label: "热点总数", value: displayStats.totalTopics, icon: Flame, color: "#00f0ff", subtitle: "跨平台聚合" },
          { label: "平均热度", value: `${displayStats.avgHeatScore}°`, icon: Activity, color: "#f59e0b", subtitle: "全库综合指数" },
          { label: "急速上升", value: displayStats.surgingTopics, icon: TrendingUp, color: "#ef4444", subtitle: "24h新增 " + displayStats.recentlyAdded },
          { label: "覆盖平台", value: displayStats.platformsCovered, icon: Globe, color: "#a855f7", subtitle: "数据源接入" },
        ].map((stat, i) => (
          <motion.div key={stat.label} className={statCardStyles}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.05, duration: 0.4 }}>
            <div className={statIconWrapper} style={{ background: `${stat.color}18` }}>
              <stat.icon size={22} color={stat.color} />
            </div>
            <div>
              <p className={css({ fontSize: "xs", color: "text.muted", mb: 1 })}>{stat.label}</p>
              <p className={css({ fontSize: "2xl", fontWeight: 700, color: "text.primary", fontFamily: "mono", letterSpacing: "-0.5px" })}>
                {stat.value}
              </p>
              <p className={css({ fontSize: "xs", color: "text.muted", mt: 0.5 })}>{stat.subtitle}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className={css({
        display: "grid", gridTemplateColumns: { base: "1fr", lg: "2fr 1fr" },
        gap: 6, mb: 8,
      })}>
        <HeatIndexChart data={trendData} />
        <PlatformBreakdown data={platformData} />
      </div>

      {/* Hot Topics + AI Panel */}
      <div className={css({
        display: "grid", gridTemplateColumns: { base: "1fr", lg: "2fr 1fr" },
        gap: 6,
      })}>
        <div>
          <div className={css({ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 })}>
            <h2 className={css({ fontSize: "xl", fontWeight: 600, color: "text.primary" })}>
              🔥 热门话题
            </h2>
            <a href="/hotspots" className={css({ fontSize: "sm", color: "accent.cyan", textDecoration: "none", _hover: { textDecoration: "underline" } })}>
              查看全部 ({displayStats.totalTopics}) →
            </a>
          </div>
          <div className={css({
            display: "grid", gridTemplateColumns: { base: "1fr", md: "1fr 1fr", xl: "repeat(3, 1fr)" },
            gap: 4,
          })}>
            {topics.slice(0, 6).map((topic, i) => (
              <HotTopicCard key={topic.id} topic={topic} index={i} />
            ))}
          </div>
        </div>
        <AIInsightPanel />
      </div>

      <p className={css({ textAlign: "center", fontSize: "xs", color: "text.muted", mt: 12, mb: 4 })}>
        AIHotSpot · 数据持久化 SQLite · Powered by OpenRouter
      </p>
    </div>
  );
}
