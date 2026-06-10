"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { css } from "@/styled-system/css";
import { Search, Filter, SlidersHorizontal } from "lucide-react";
import { HotTopicCard } from "@/components/dashboard/hot-topic-card";
import { LoadingPulse } from "@/components/shared/loading-pulse";
import { PlatformIcon } from "@/components/shared/platform-icon";
import type { HotTopic, PaginatedResponse, Platform, Category } from "@/types";
import { PLATFORMS } from "@/lib/platforms";

const CATEGORIES: { value: Category | ""; label: string }[] = [
  { value: "", label: "全部分类" },
  { value: "tech", label: "科技" },
  { value: "entertainment", label: "娱乐" },
  { value: "sports", label: "体育" },
  { value: "science", label: "科学" },
  { value: "business", label: "商业" },
  { value: "health", label: "健康" },
  { value: "lifestyle", label: "生活" },
];

const SORT_OPTIONS = [
  { value: "heatScore", label: "热度最高" },
  { value: "createdAt", label: "最新发布" },
  { value: "trendDirection", label: "趋势变化" },
];

export default function HotspotsPage() {
  const [topics, setTopics] = useState<HotTopic[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [platform, setPlatform] = useState("");
  const [category, setCategory] = useState("");
  const [sortBy, setSortBy] = useState("heatScore");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const fetchTopics = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: "12",
        sortBy,
        sortOrder: "desc",
        ...(search && { search }),
        ...(platform && { platform }),
        ...(category && { category }),
      });

      const res = await fetch(`/api/hotspots?${params}`);
      const data: PaginatedResponse<HotTopic> = await res.json();

      if (page === 1) {
        setTopics(data.data);
      } else {
        setTopics((prev) => [...prev, ...data.data]);
      }
      setTotal(data.total);
      setHasMore(data.hasMore);
    } catch (error) {
      console.error("Failed to fetch hotspots:", error);
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, search, platform, category]);

  useEffect(() => {
    fetchTopics();
  }, [fetchTopics]);

  // Reset page when filters change
  const handleFilterChange = (setter: (v: string) => void, value: string) => {
    setPage(1);
    setter(value);
  };

  return (
    <div
      className={css({
        maxW: "1400px",
        mx: "auto",
        px: { base: 4, md: 6, lg: 8 },
        py: 8,
      })}
    >
      {/* Header */}
      <div className={css({ mb: 8 })}>
        <h1
          className={css({
            fontSize: { base: "2xl", md: "3xl" },
            fontWeight: 700,
            color: "text.primary",
            letterSpacing: "-0.5px",
            mb: 2,
          })}
        >
          🔥 热点探索
        </h1>
        <p className={css({ color: "text.secondary", fontSize: "sm" })}>
          共 {total} 个热点话题 · 跨平台实时追踪
        </p>
      </div>

      {/* Filters */}
      <div
        className={css({
          display: "flex",
          flexDirection: { base: "column", md: "row" },
          gap: 4,
          mb: 6,
          flexWrap: "wrap",
        })}
      >
        {/* Search */}
        <div
          className={css({
            position: "relative",
            flex: 1,
            minW: "200px",
          })}
        >
          <Search
            size={16}
            color="#64748b"
            className={css({ position: "absolute", left: 3, top: "50%", transform: "translateY(-50%)" })}
          />
          <input
            type="text"
            placeholder="搜索话题..."
            value={search}
            onChange={(e) => handleFilterChange(setSearch, e.target.value)}
            className={css({
              w: "100%",
              pl: 10,
              pr: 4,
              py: 2,
              borderRadius: "md",
              bg: "rgba(255, 255, 255, 0.04)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              color: "text.primary",
              fontSize: "sm",
              outline: "none",
              transition: "border-color 0.15s",
              _focus: { borderColor: "accent.cyan" },
              _placeholder: { color: "text.muted" },
            })}
          />
        </div>

        {/* Platform filter pills */}
        <div
          className={css({
            display: "flex",
            gap: 2,
            flexWrap: "wrap",
          })}
        >
          <button
            onClick={() => handleFilterChange(setPlatform, "")}
            className={css({
              px: 3,
              py: 1.5,
              borderRadius: "full",
              fontSize: "xs",
              fontWeight: 500,
              cursor: "pointer",
              border: "1px solid",
              transition: "all 0.15s",
            })}
            style={{
              color: !platform ? "#e2e8f0" : "#94a3b8",
              background: !platform ? "rgba(0, 240, 255, 0.1)" : "transparent",
              borderColor: !platform ? "rgba(0, 240, 255, 0.3)" : "rgba(255,255,255,0.08)",
            }}
          >
            全部平台
          </button>
          {Object.values(PLATFORMS).map((p) => (
            <button
              key={p.id}
              onClick={() => handleFilterChange(setPlatform, p.id)}
              className={css({
                px: 3,
                py: 1.5,
                borderRadius: "full",
                fontSize: "xs",
                fontWeight: 500,
                cursor: "pointer",
                border: "1px solid",
                transition: "all 0.15s",
                display: "flex",
                alignItems: "center",
                gap: 1,
              })}
              style={{
                color: platform === p.id ? p.color : "#94a3b8",
                background: platform === p.id ? `${p.color}15` : "transparent",
                borderColor: platform === p.id ? `${p.color}44` : "rgba(255,255,255,0.08)",
              }}
            >
              <PlatformIcon platform={p.id} size={12} />
              {p.label}
            </button>
          ))}
        </div>

        {/* Category + Sort */}
        <div className={css({ display: "flex", gap: 2 })}>
          <select
            value={category}
            onChange={(e) => handleFilterChange(setCategory, e.target.value)}
            className={css({
              px: 3,
              py: 1.5,
              borderRadius: "md",
              bg: "rgba(255, 255, 255, 0.04)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              color: "text.secondary",
              fontSize: "xs",
              cursor: "pointer",
              outline: "none",
            })}
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => handleFilterChange(setSortBy, e.target.value)}
            className={css({
              px: 3,
              py: 1.5,
              borderRadius: "md",
              bg: "rgba(255, 255, 255, 0.04)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              color: "text.secondary",
              fontSize: "xs",
              cursor: "pointer",
              outline: "none",
            })}
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Topic Grid */}
      {loading && topics.length === 0 ? (
        <LoadingPulse text="正在加载热点数据..." />
      ) : (
        <>
          <div
            className={css({
              display: "grid",
              gridTemplateColumns: {
                base: "1fr",
                md: "1fr 1fr",
                lg: "repeat(3, 1fr)",
              },
              gap: 4,
            })}
          >
            {topics.map((topic, i) => (
              <HotTopicCard key={topic.id} topic={topic} index={i} />
            ))}
          </div>

          {hasMore && (
            <div className={css({ textAlign: "center", mt: 8 })}>
              <button
                onClick={() => {
                  setPage((p) => p + 1);
                }}
                disabled={loading}
                className={css({
                  px: 6,
                  py: 2.5,
                  borderRadius: "md",
                  bg: "rgba(255, 255, 255, 0.04)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  color: "text.secondary",
                  fontSize: "sm",
                  cursor: "pointer",
                  transition: "all 0.15s",
                  _hover: {
                    bg: "rgba(255, 255, 255, 0.08)",
                    color: "text.primary",
                  },
                  _disabled: { opacity: 0.5, cursor: "not-allowed" },
                })}
              >
                {loading ? "加载中..." : "加载更多"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
