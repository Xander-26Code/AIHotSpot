"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { css } from "@/styled-system/css";
import { Activity, Globe, Zap, Hash, CheckCircle2, Clock, X, ArrowRight, Sparkles } from "lucide-react";
import { HotTopicCard } from "@/components/dashboard/hot-topic-card";
import { HeatIndexChart } from "@/components/dashboard/heat-index-chart";
import { PlatformBreakdown } from "@/components/dashboard/platform-breakdown";
import { Header } from "@/components/layout/header";
import { HUDPulse } from "@/components/effects/hud-pulse";
import { GlowBorder } from "@/components/effects/glow-border";
import { LoadingPulse } from "@/components/shared/loading-pulse";
import type { HotTopic, PaginatedResponse } from "@/types";

interface RefreshResult { source: string; fetched: number; ingested: number; errors: number; duration: number; error?: string; }
interface DashboardStats { totalTopics: number; avgHeatScore: number; surgingTopics: number; platformsCovered: number; recentlyAdded: number; platformCounts: Record<string, number>; }

export default function DashboardPage() {
  const [topics, setTopics] = useState<HotTopic[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [trendData, setTrendData] = useState<{ time: string; value: number }[]>([]);
  const [platformData, setPlatformData] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshResults, setRefreshResults] = useState<RefreshResult[] | null>(null);
  const [showBanner, setShowBanner] = useState(false);

  async function fetchAll() {
    const [hotspotsRes, trendsRes, statsRes] = await Promise.all([
      fetch("/api/hotspots?pageSize=9&sortBy=heatScore"),
      fetch("/api/trends"), fetch("/api/stats"),
    ]);
    const hotspots: PaginatedResponse<HotTopic> = await hotspotsRes.json();
    const trends = await trendsRes.json();
    const s: DashboardStats = await statsRes.json();
    setTopics(hotspots.data); setStats(s);
    setTrendData(trends.trendData?.map((d: { time: string; avgHeat: number }) => ({ time: d.time, value: d.avgHeat })) || []);
    setPlatformData(Object.entries(s.platformCounts || {}).map(([n, v]) => ({ name: n, value: v as number })));
  }

  useEffect(() => { setLoading(true); fetchAll().finally(() => setLoading(false)); }, []);

  async function handleRefresh() {
    setRefreshing(true); setRefreshResults(null); setShowBanner(true);
    const res = await fetch("/api/hotspots/refresh", { method: "POST" });
    setRefreshResults((await res.json()).results);
    await fetchAll(); setRefreshing(false);
  }

  if (loading) return <div className={css({ p: 8 })}><LoadingPulse text="SIGNAL ACQUISITION" /></div>;

  const s = stats!;
  const urgentTopics = topics.filter(t => t.heatScore >= 80).length;

  return (
    <div className={css({ minH: "100vh" })}>
      <Header onRefresh={handleRefresh} refreshing={refreshing} />

      <div className={css({ maxW: "1320px", mx: "auto", px: { base: 4, md: 6 }, py: 6 })}>
        {/* Refresh banner */}
        <AnimatePresence>
          {showBanner && refreshResults && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={css({ mb: 5 })}>
              <div className={css({ p: 3.5, borderRadius: "lg", bg: "rgba(255,107,44,0.05)", border: "1px solid rgba(255,107,44,0.15)", display: "flex", alignItems: "center", gap: 3, flexWrap: "wrap" })}>
                <div className={css({ display: "flex", alignItems: "center", gap: 2, fontSize: "xs", fontFamily: "mono", color: "accent.primary" })}>
                  <CheckCircle2 size={14} /> ACQUIRED:
                </div>
                {refreshResults.map((r) => r.ingested > 0 && (
                  <span key={r.source} className={css({ fontSize: "2xs", fontFamily: "mono", color: "accent.primary" })}>
                    {r.source} +{r.ingested}
                  </span>
                ))}
                <span className={css({ fontSize: "2xs", fontFamily: "mono", color: "text.muted", ml: "auto", display: "flex", alignItems: "center", gap: 1 })}>
                  <Clock size={11} />{new Date().toLocaleTimeString("zh-CN")}
                </span>
                <button onClick={() => setShowBanner(false)}
                  className={css({ bg: "transparent", border: "none", color: "text.muted", cursor: "pointer", ml: 1, _hover: { color: "text.primary" } })}>
                  <X size={14} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Title row */}
        <div className={css({ display: "flex", justifyContent: "space-between", alignItems: "flex-end", mb: 5, flexWrap: "wrap", gap: 3 })}>
          <div>
            <p className={css({ fontSize: "2xs", fontFamily: "mono", color: "text.muted", mb: 1, letterSpacing: "0.05em" })}>
              DASHBOARD · {s.totalTopics} SIGNALS · {s.platformsCovered} SOURCES
            </p>
            <h1 className={css({ fontSize: { base: "2xl", md: "3xl" }, fontWeight: 700, color: "text.primary", letterSpacing: "-0.02em" })}>
              热点信号<span className={css({ color: "accent.primary" })}>_</span>监控台
            </h1>
          </div>
          <a href="/hotspots" className={css({
            display: "flex", alignItems: "center", gap: 1.5, fontSize: "sm", color: "accent.primary",
            textDecoration: "none", fontFamily: "mono", _hover: { textDecoration: "underline" },
          })}>
            查看全部信号 <ArrowRight size={15} />
          </a>
        </div>

        {/* Stats row */}
        <div className={css({ display: "grid", gridTemplateColumns: { base: "1fr 1fr", lg: "repeat(4, 1fr)" }, gap: 3, mb: 5 })}>
          {[
            { label: "SIGNALS", value: s.totalTopics, sub: `↑${s.surgingTopics} 急升`, icon: Hash, color: "#FF6B2C" },
            { label: "HEAT INDEX", value: `${s.avgHeatScore}°`, sub: `${urgentTopics} ≥80°`, icon: Activity, color: "#FFB020" },
            { label: "SOURCES", value: s.platformsCovered, sub: "多平台覆盖", icon: Globe, color: "#58A6FF" },
            { label: "NEW/24H", value: s.recentlyAdded, sub: "实时流入", icon: Zap, color: "#3BCC6E" },
          ].map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 * i }}>
              <GlowBorder glowColor="rgba(255,107,44,0.2)">
                <div className={css({ p: 4, display: "flex", alignItems: "flex-start", gap: 3 })}>
                  <div className={css({ w: "36px", h: "36px", borderRadius: "md", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 })}
                    style={{ background: `${stat.color}16` }}>
                    <stat.icon size={19} color={stat.color} />
                  </div>
                  <div>
                    <div className={css({ fontSize: "2xs", fontFamily: "mono", color: "text.muted", mb: 1, letterSpacing: "0.04em" })}>{stat.label}</div>
                    <div className={css({ fontSize: "2xl", fontWeight: 700, color: "text.primary", fontFamily: "mono", lineHeight: "1.1" })}>{stat.value}</div>
                    <div className={css({ fontSize: "2xs", color: "text.muted", mt: 0.5 })}>{stat.sub}</div>
                  </div>
                </div>
              </GlowBorder>
            </motion.div>
          ))}
        </div>

        {/* Charts row */}
        <div className={css({ display: "grid", gridTemplateColumns: { base: "1fr", lg: "3fr 2fr" }, gap: 4, mb: 5 })}>
          <GlowBorder glowColor="rgba(255,107,44,0.2)"><HeatIndexChart data={trendData} /></GlowBorder>
          <GlowBorder glowColor="rgba(255,107,44,0.2)"><PlatformBreakdown data={platformData} /></GlowBorder>
        </div>

        {/* Hot signals grid */}
        <div>
          <div className={css({ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 })}>
            <h2 className={css({ fontSize: "lg", fontWeight: 600, color: "text.primary" })}>
              <span className={css({ color: "accent.primary", fontFamily: "mono", fontSize: "sm", mr: 2 })}>▸</span>
              最新热点信号
            </h2>
          </div>
          <div className={css({
            display: "grid",
            gridTemplateColumns: { base: "1fr", md: "1fr 1fr", lg: "repeat(3, 1fr)" },
            gap: 3,
          })}>
            {topics.slice(0, 9).map((topic, i) => (
              <HotTopicCard key={topic.id} topic={topic} index={i} />
            ))}
          </div>
        </div>

        {/* Footer strip */}
        <div className={css({
          mt: 10, py: 4, px: 5, borderRadius: "lg",
          bg: "bg.card", border: "1px solid", borderColor: "surface.border",
          display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2,
        })}>
          <div className={css({ display: "flex", alignItems: "center", gap: 3 })}>
            <HUDPulse label="SYS_OK" />
            <span className={css({ fontSize: "2xs", fontFamily: "mono", color: "text.muted" })}>
              {s.totalTopics} signals · SQLite · OpenRouter · {new Date().toLocaleDateString("zh-CN")}
            </span>
          </div>
          <div className={css({ display: "flex", alignItems: "center", gap: 2, fontSize: "2xs", fontFamily: "mono", color: "text.muted" })}>
            <Sparkles size={12} color="#FFB020" />
            AI 分析就绪
          </div>
        </div>
      </div>
    </div>
  );
}
