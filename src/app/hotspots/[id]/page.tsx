"use client";

import { useState, useEffect, use } from "react";
import { motion } from "framer-motion";
import { css } from "@/styled-system/css";
import {
  ArrowLeft,
  ExternalLink,
  Sparkles,
  Brain,
  TrendingUp,
  MessageSquare,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { PlatformIcon } from "@/components/shared/platform-icon";
import { HeatMeter } from "@/components/shared/heat-meter";
import { SentimentBadge } from "@/components/shared/sentiment-badge";
import { LoadingPulse } from "@/components/shared/loading-pulse";
import { formatDate, getSentimentEmoji } from "@/lib/utils";
import type { HotTopic } from "@/types";

export default function HotspotDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [topic, setTopic] = useState<HotTopic | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisType, setAnalysisType] = useState<string>("");
  const [aiResult, setAiResult] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    async function fetchTopic() {
      try {
        const res = await fetch(`/api/hotspots/${id}`);
        if (res.ok) {
          setTopic(await res.json());
        }
      } catch (err) {
        console.error("Failed to fetch topic:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchTopic();
  }, [id]);

  async function triggerAnalysis(type: string) {
    setAnalyzing(true);
    setAnalysisType(type);
    try {
      const res = await fetch(`/api/hotspots/${id}/analysis`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });
      const data = await res.json();
      setAiResult(data.results);
      if (type === "full") {
        // Reload topic to get updated data
        const topicRes = await fetch(`/api/hotspots/${id}`);
        if (topicRes.ok) setTopic(await topicRes.json());
      }
    } catch (err) {
      console.error("AI analysis failed:", err);
    } finally {
      setAnalyzing(false);
      setAnalysisType("");
    }
  }

  if (loading) return <LoadingPulse text="加载话题详情..." />;
  if (!topic) {
    return (
      <div className={css({ maxW: "900px", mx: "auto", px: 4, py: 20, textAlign: "center" })}>
        <h1 className={css({ fontSize: "2xl", color: "text.primary", mb: 4 })}>
          话题未找到
        </h1>
        <Link href="/hotspots" className={css({ color: "accent.cyan" })}>
          返回热点列表
        </Link>
      </div>
    );
  }

  return (
    <div className={css({ maxW: "900px", mx: "auto", px: { base: 4, md: 6 }, py: 8 })}>
      {/* Back link */}
      <Link
        href="/hotspots"
        className={css({
          display: "inline-flex",
          alignItems: "center",
          gap: 2,
          color: "text.muted",
          fontSize: "sm",
          mb: 6,
          textDecoration: "none",
          _hover: { color: "text.primary" },
        })}
      >
        <ArrowLeft size={16} /> 返回列表
      </Link>

      {/* Topic Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className={css({ display: "flex", alignItems: "center", gap: 3, mb: 4, flexWrap: "wrap" })}>
          <PlatformIcon platform={topic.platform} size={14} showLabel />
          <SentimentBadge sentiment={topic.sentiment} />
          <span
            className={css({
              display: "flex",
              alignItems: "center",
              gap: 1,
              fontSize: "xs",
              color: topic.trendDirection === "surging" ? "#ef4444" : "text.muted",
              bg: "rgba(255,255,255,0.04)",
              px: 2,
              py: 1,
              borderRadius: "full",
            })}
          >
            <TrendingUp size={12} />
            {topic.trendDirection === "surging"
              ? "急速上升"
              : topic.trendDirection === "rising"
              ? "上升中"
              : topic.trendDirection === "falling"
              ? "下降中"
              : "稳定"}
          </span>
        </div>

        <h1
          className={css({
            fontSize: { base: "2xl", md: "3xl" },
            fontWeight: 700,
            color: "text.primary",
            lineHeight: "1.3",
            mb: 4,
          })}
        >
          {getSentimentEmoji(topic.sentiment)}{" "}
          {topic.title}
        </h1>

        <div className={css({ display: "flex", alignItems: "center", gap: 6, mb: 6, flexWrap: "wrap" })}>
          <div>
            <span className={css({ fontSize: "xs", color: "text.muted", display: "block", mb: 1 })}>
              热度指数
            </span>
            <HeatMeter score={topic.heatScore} size="lg" />
          </div>
          <div>
            <span className={css({ fontSize: "xs", color: "text.muted", display: "block", mb: 1 })}>
              分类
            </span>
            <span className={css({ fontSize: "sm", color: "text.primary", fontWeight: 500 })}>
              {topic.category || "未分类"}
            </span>
          </div>
          <div>
            <span className={css({ fontSize: "xs", color: "text.muted", display: "block", mb: 1 })}>
              更新时间
            </span>
            <span className={css({ fontSize: "sm", color: "text.primary" })}>
              {formatDate(topic.updatedAt)}
            </span>
          </div>
        </div>

        {/* Summary */}
        <div
          className={css({
            p: 5,
            borderRadius: "xl",
            bg: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.06)",
            mb: 6,
          })}
        >
          <p className={css({ color: "text.secondary", lineHeight: "1.7", fontSize: "sm" })}>
            {topic.summary}
          </p>
          <a
            href={topic.url}
            target="_blank"
            rel="noopener noreferrer"
            className={css({
              display: "inline-flex",
              alignItems: "center",
              gap: 1,
              color: "accent.cyan",
              fontSize: "sm",
              mt: 3,
              textDecoration: "none",
              _hover: { textDecoration: "underline" },
            })}
          >
            <ExternalLink size={14} /> 查看原文
          </a>
        </div>
      </motion.div>

      {/* AI Analysis Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div
          className={css({
            p: 5,
            borderRadius: "xl",
            bg: "linear-gradient(135deg, rgba(0, 240, 255, 0.06), rgba(168, 85, 247, 0.06))",
            border: "1px solid rgba(0, 240, 255, 0.12)",
            mb: 6,
          })}
        >
          <div className={css({ display: "flex", alignItems: "center", gap: 2, mb: 4 })}>
            <Brain size={20} color="#00f0ff" />
            <h2 className={css({ fontSize: "lg", fontWeight: 600, color: "text.primary" })}>
              AI 智能分析
            </h2>
          </div>

          {!aiResult && !analyzing && (
            <div>
              <p className={css({ fontSize: "sm", color: "text.secondary", mb: 4 })}>
                使用 AI 分析此话题的情感倾向、趋势预测，并获取内容创作建议。
              </p>
              <div className={css({ display: "flex", gap: 3, flexWrap: "wrap" })}>
                {[
                  { type: "summary", label: "AI 摘要", icon: Sparkles },
                  { type: "sentiment", label: "情感分析", icon: MessageSquare },
                  { type: "prediction", label: "趋势预测", icon: TrendingUp },
                  { type: "content_ideas", label: "创作灵感", icon: Brain },
                  { type: "full", label: "全面分析", icon: Sparkles },
                ].map((btn) => (
                  <button
                    key={btn.type}
                    onClick={() => triggerAnalysis(btn.type)}
                    disabled={analyzing}
                    className={css({
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      px: 4,
                      py: 2,
                      borderRadius: "md",
                      bg: "rgba(0, 240, 255, 0.08)",
                      border: "1px solid rgba(0, 240, 255, 0.15)",
                      color: "accent.cyan",
                      fontSize: "sm",
                      fontWeight: 500,
                      cursor: "pointer",
                      transition: "all 0.15s",
                      _hover: {
                        bg: "rgba(0, 240, 255, 0.15)",
                      },
                      _disabled: { opacity: 0.5, cursor: "not-allowed" },
                    })}
                  >
                    <btn.icon size={14} />
                    {btn.label}
                    {analyzing && analysisType === btn.type && (
                      <Loader2 size={14} className={css({ animation: "spin" })} />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {analyzing && (
            <div className={css({ textAlign: "center", py: 8 })}>
              <Loader2
                size={32}
                color="#00f0ff"
                className={css({
                  animation: "spin",
                  mx: "auto",
                  mb: 3,
                })}
              />
              <p className={css({ color: "text.muted", fontSize: "sm" })}>
                AI 正在分析中...
              </p>
            </div>
          )}

          {aiResult && !analyzing && (() => {
            const summary = aiResult.summary as string | undefined;
            const sentiment = aiResult.sentiment as object | undefined;
            const prediction = aiResult.prediction as object | undefined;
            const contentIdeas = aiResult.contentIdeas as object | undefined;
            return (
            <div>
              {summary && (
                <div className={css({ mb: 4, p: 4, borderRadius: "md", bg: "rgba(255,255,255,0.03)" })}>
                  <h4 className={css({ fontSize: "sm", fontWeight: 600, color: "accent.cyan", mb: 2 })}>
                    📝 AI 摘要
                  </h4>
                  <p className={css({ fontSize: "sm", color: "text.primary", lineHeight: "1.6" })}>
                    {summary}
                  </p>
                </div>
              )}

              {sentiment && (
                <div className={css({ mb: 4, p: 4, borderRadius: "md", bg: "rgba(255,255,255,0.03)" })}>
                  <h4 className={css({ fontSize: "sm", fontWeight: 600, color: "accent.cyan", mb: 2 })}>
                    😊 情感分析
                  </h4>
                  <pre className={css({ fontSize: "xs", color: "text.secondary", whiteSpace: "pre-wrap" })}>
                    {JSON.stringify(sentiment, null, 2)}
                  </pre>
                </div>
              )}

              {prediction && (
                <div className={css({ mb: 4, p: 4, borderRadius: "md", bg: "rgba(255,255,255,0.03)" })}>
                  <h4 className={css({ fontSize: "sm", fontWeight: 600, color: "accent.cyan", mb: 2 })}>
                    📈 趋势预测
                  </h4>
                  <pre className={css({ fontSize: "xs", color: "text.secondary", whiteSpace: "pre-wrap" })}>
                    {JSON.stringify(prediction, null, 2)}
                  </pre>
                </div>
              )}

              {contentIdeas && (
                <div className={css({ mb: 4, p: 4, borderRadius: "md", bg: "rgba(255,255,255,0.03)" })}>
                  <h4 className={css({ fontSize: "sm", fontWeight: 600, color: "accent.cyan", mb: 2 })}>
                    💡 创作灵感
                  </h4>
                  <pre className={css({ fontSize: "xs", color: "text.secondary", whiteSpace: "pre-wrap" })}>
                    {JSON.stringify(contentIdeas, null, 2)}
                  </pre>
                </div>
              )}
            </div>
            );
          })()}
        </div>
      </motion.div>
    </div>
  );
}
