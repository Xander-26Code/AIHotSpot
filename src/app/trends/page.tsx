"use client";

import { useState, useEffect } from "react";
import { css } from "@/styled-system/css";
import { HeatIndexChart } from "@/components/dashboard/heat-index-chart";
import { PlatformBreakdown } from "@/components/dashboard/platform-breakdown";
import { LoadingPulse } from "@/components/shared/loading-pulse";
import { TrendingUp, Activity, BarChart3 } from "lucide-react";

export default function TrendsPage() {
  const [trendData, setTrendData] = useState<{ time: string; value: number }[]>([]);
  const [platformData, setPlatformData] = useState<{ name: string; value: number }[]>([]);
  const [categoryData, setCategoryData] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/trends");
        const data = await res.json();

        setTrendData(
          data.trendData?.map((d: { time: string; avgHeat: number }) => ({
            time: d.time,
            value: d.avgHeat,
          })) || []
        );
        setPlatformData(
          Object.entries(data.platformBreakdown || {}).map(([name, value]) => ({
            name,
            value: value as number,
          }))
        );
        setCategoryData(
          Object.entries(data.categoryBreakdown || {}).map(([name, value]) => ({
            name,
            value: value as number,
          }))
        );
      } catch (err) {
        console.error("Failed to fetch trends:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) return <LoadingPulse text="加载趋势数据..." />;

  return (
    <div className={css({ maxW: "1400px", mx: "auto", px: { base: 4, md: 6, lg: 8 }, py: 8 })}>
      <div className={css({ mb: 8 })}>
        <h1 className={css({ fontSize: { base: "2xl", md: "3xl" }, fontWeight: 700, color: "text.primary", mb: 2 })}>
          📈 趋势分析
        </h1>
        <p className={css({ color: "text.secondary", fontSize: "sm" })}>
          多维度热点趋势追踪与对比分析
        </p>
      </div>

      <div className={css({ display: "grid", gridTemplateColumns: { base: "1fr", lg: "2fr 1fr" }, gap: 6, mb: 8 })}>
        <HeatIndexChart data={trendData} />
        <PlatformBreakdown data={platformData} />
      </div>

      {/* Category breakdown */}
      <div
        className={css({
          p: 5,
          borderRadius: "xl",
          background: "rgba(255, 255, 255, 0.03)",
          border: "1px solid rgba(255, 255, 255, 0.06)",
          backdropFilter: "blur(12px)",
        })}
      >
        <div className={css({ display: "flex", alignItems: "center", gap: 2, mb: 4 })}>
          <BarChart3 size={18} color="#a855f7" />
          <h3 className={css({ fontSize: "lg", fontWeight: 600, color: "text.primary" })}>
            分类热点分布
          </h3>
        </div>
        <div className={css({ display: "flex", gap: 3, flexWrap: "wrap" })}>
          {categoryData
            .sort((a, b) => b.value - a.value)
            .map((cat) => (
              <div
                key={cat.name}
                className={css({
                  flex: { base: "0 0 calc(50% - 6px)", md: "0 0 calc(25% - 9px)" },
                  p: 4,
                  borderRadius: "md",
                  bg: "rgba(255, 255, 255, 0.03)",
                  border: "1px solid rgba(255, 255, 255, 0.06)",
                })}
              >
                <p className={css({ fontSize: "xs", color: "text.muted", mb: 1 })}>
                  {cat.name === "tech"
                    ? "科技"
                    : cat.name === "entertainment"
                    ? "娱乐"
                    : cat.name === "sports"
                    ? "体育"
                    : cat.name === "science"
                    ? "科学"
                    : cat.name === "business"
                    ? "商业"
                    : cat.name === "health"
                    ? "健康"
                    : cat.name === "lifestyle"
                    ? "生活"
                    : cat.name}
                </p>
                <p className={css({ fontSize: "xl", fontWeight: 700, color: "text.primary", fontFamily: "mono" })}>
                  {cat.value}
                </p>
                <p className={css({ fontSize: "xs", color: "text.muted" })}>个话题</p>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
