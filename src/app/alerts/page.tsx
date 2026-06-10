"use client";

import { useState, useEffect } from "react";
import { css } from "@/styled-system/css";
import { Bell, BellOff, Plus, Trash2, RefreshCw } from "lucide-react";
import { LoadingPulse } from "@/components/shared/loading-pulse";
import { PlatformIcon } from "@/components/shared/platform-icon";
import { formatDate } from "@/lib/utils";
import type { Alert, Platform } from "@/types";

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<(Alert & { topic?: { id: string; title: string; platform: string; heatScore: number } })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  async function fetchAlerts() {
    try {
      const res = await fetch("/api/alerts");
      setAlerts(await res.json());
    } catch (err) {
      console.error("Failed to fetch alerts:", err);
    } finally {
      setLoading(false);
    }
  }

  async function toggleAlert(id: string, enabled: boolean) {
    await fetch(`/api/alerts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled }),
    });
    fetchAlerts();
  }

  async function deleteAlert(id: string) {
    await fetch(`/api/alerts/${id}`, { method: "DELETE" });
    fetchAlerts();
  }

  if (loading) return <LoadingPulse text="加载预警数据..." />;

  return (
    <div className={css({ maxW: "900px", mx: "auto", px: { base: 4, md: 6 }, py: 8 })}>
      <div className={css({ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 8, flexWrap: "wrap", gap: 4 })}>
        <div>
          <h1 className={css({ fontSize: { base: "2xl", md: "3xl" }, fontWeight: 700, color: "text.primary", mb: 2 })}>
            🔔 热点预警
          </h1>
          <p className={css({ color: "text.secondary", fontSize: "sm" })}>
            设置预警规则，第一时间获取热点动态
          </p>
        </div>
        <button
          className={css({
            display: "flex",
            alignItems: "center",
            gap: 2,
            px: 4,
            py: 2,
            borderRadius: "md",
            bg: "rgba(0, 240, 255, 0.1)",
            border: "1px solid rgba(0, 240, 255, 0.2)",
            color: "accent.cyan",
            fontSize: "sm",
            fontWeight: 500,
            cursor: "pointer",
            _hover: { bg: "rgba(0, 240, 255, 0.15)" },
          })}
        >
          <Plus size={16} /> 新建预警
        </button>
      </div>

      {alerts.length === 0 ? (
        <div className={css({ textAlign: "center", py: 16 })}>
          <Bell size={48} color="#64748b" className={css({ mx: "auto", mb: 4 })} />
          <p className={css({ color: "text.muted" })}>暂无预警规则</p>
          <p className={css({ color: "text.muted", fontSize: "sm", mt: 1 })}>
            点击「新建预警」开始设置
          </p>
        </div>
      ) : (
        <div className={css({ display: "flex", flexDirection: "column", gap: 4 })}>
          {alerts.map((alert, i) => (
            <div
              key={alert.id}
              className={css({
                p: 5,
                borderRadius: "xl",
                bg: "rgba(255, 255, 255, 0.03)",
                border: alert.enabled
                  ? "1px solid rgba(255, 255, 255, 0.08)"
                  : "1px solid rgba(255, 255, 255, 0.03)",
                backdropFilter: "blur(12px)",
                opacity: alert.enabled ? 1 : 0.5,
                transition: "all 0.2s",
                _hover: {
                  borderColor: alert.enabled ? "rgba(0, 240, 255, 0.15)" : "rgba(255, 255, 255, 0.06)",
                },
              })}
            >
              <div className={css({ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 4 })}>
                <div>
                  <h3 className={css({ fontSize: "base", fontWeight: 600, color: "text.primary", mb: 1 })}>
                    {alert.name || "未命名预警"}
                  </h3>
                  <div className={css({ display: "flex", gap: 3, fontSize: "xs", color: "text.muted", flexWrap: "wrap" })}>
                    <span>类型：{alert.type === "heat" ? "热度预警" : alert.type === "sentiment" ? "情感预警" : "趋势变化"}</span>
                    {alert.keyword && <span>关键词：{alert.keyword}</span>}
                    <span>阈值：{alert.threshold}°</span>
                    {alert.platform && (
                      <span className={css({ display: "flex", alignItems: "center", gap: 1 })}>
                        平台：<PlatformIcon platform={alert.platform as Platform} size={12} />
                      </span>
                    )}
                    <span>创建于 {formatDate(alert.createdAt)}</span>
                  </div>
                </div>
                <div className={css({ display: "flex", gap: 2 })}>
                  <button
                    onClick={() => toggleAlert(alert.id, !alert.enabled)}
                    className={css({
                      p: 2,
                      borderRadius: "md",
                      cursor: "pointer",
                      bg: "transparent",
                      border: "none",
                      color: alert.enabled ? "#22c55e" : "text.muted",
                      _hover: { bg: "rgba(255,255,255,0.06)" },
                    })}
                    title={alert.enabled ? "禁用" : "启用"}
                  >
                    {alert.enabled ? <Bell size={16} /> : <BellOff size={16} />}
                  </button>
                  <button
                    onClick={() => deleteAlert(alert.id)}
                    className={css({
                      p: 2,
                      borderRadius: "md",
                      cursor: "pointer",
                      bg: "transparent",
                      border: "none",
                      color: "text.muted",
                      _hover: { bg: "rgba(239, 68, 68, 0.1)", color: "#ef4444" },
                    })}
                    title="删除"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
