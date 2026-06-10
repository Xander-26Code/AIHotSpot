"use client";

import { css } from "@/styled-system/css";
import { Sparkles, Lightbulb, ChevronRight } from "lucide-react";

const insightStyles = css({
  p: 5,
  borderRadius: "xl",
  background: "linear-gradient(135deg, rgba(0, 240, 255, 0.06), rgba(168, 85, 247, 0.06))",
  border: "1px solid rgba(0, 240, 255, 0.12)",
  backdropFilter: "blur(12px)",
  position: "relative",
  overflow: "hidden",
});

const glowOrb = css({
  position: "absolute",
  width: "120px",
  height: "120px",
  borderRadius: "full",
  filter: "blur(60px)",
  opacity: 0.15,
  pointerEvents: "none",
});

const suggestions = [
  {
    title: "AI 正在重塑职场：大厂裁撤中层管理者的深层原因",
    angle: "深度分析",
    heat: 88,
    icon: Lightbulb,
  },
  {
    title: "为什么新一代选择不买房？从经济学角度解读",
    angle: "观点评论",
    heat: 82,
    icon: Lightbulb,
  },
  {
    title: "AI 生成音乐获格莱美提名：艺术的定义正在改变",
    angle: "趋势解读",
    heat: 85,
    icon: Lightbulb,
  },
];

export function AIInsightPanel() {
  return (
    <div className={insightStyles}>
      {/* Glow orbs */}
      <div className={glowOrb} style={{ top: "-30px", right: "-30px", background: "#00f0ff" }} />
      <div className={glowOrb} style={{ bottom: "-30px", left: "-30px", background: "#a855f7" }} />

      {/* Header */}
      <div
        className={css({
          display: "flex",
          alignItems: "center",
          gap: 2,
          mb: 4,
          position: "relative",
          zIndex: 1,
        })}
      >
        <Sparkles size={18} color="#00f0ff" />
        <h3
          className={css({
            fontSize: "lg",
            fontWeight: 600,
            color: "text.primary",
          })}
        >
          AI 创作灵感
        </h3>
        <span
          className={css({
            fontSize: "xs",
            color: "accent.cyan",
            bg: "accent.cyanDim",
            px: 2,
            py: 0.5,
            borderRadius: "full",
          })}
        >
          BETA
        </span>
      </div>

      <p
        className={css({
          fontSize: "sm",
          color: "text.secondary",
          mb: 4,
          position: "relative",
          zIndex: 1,
        })}
      >
        基于当前热点，AI 为你推荐以下高潜力创作选题：
      </p>

      {/* Suggestions */}
      <div
        className={css({
          display: "flex",
          flexDirection: "column",
          gap: 3,
          position: "relative",
          zIndex: 1,
        })}
      >
        {suggestions.map((s, i) => (
          <div
            key={i}
            className={css({
              display: "flex",
              alignItems: "center",
              gap: 3,
              p: 3,
              borderRadius: "md",
              background: "rgba(255, 255, 255, 0.03)",
              border: "1px solid rgba(255, 255, 255, 0.04)",
              cursor: "pointer",
              transition: "all 0.15s",
              _hover: {
                background: "rgba(255, 255, 255, 0.06)",
                borderColor: "rgba(0, 240, 255, 0.15)",
              },
            })}
          >
            <div
              className={css({
                width: "36px",
                height: "36px",
                borderRadius: "md",
                background: "rgba(0, 240, 255, 0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              })}
            >
              <s.icon size={18} color="#00f0ff" />
            </div>
            <div className={css({ flex: 1, minW: 0 })}>
              <p
                className={css({
                  fontSize: "sm",
                  fontWeight: 500,
                  color: "text.primary",
                  mb: 1,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                })}
              >
                {s.title}
              </p>
              <div
                className={css({ display: "flex", alignItems: "center", gap: 2 })}
              >
                <span
                  className={css({
                    fontSize: "xs",
                    color: "accent.cyan",
                    bg: "accent.cyanDim",
                    px: 1.5,
                    py: 0.5,
                    borderRadius: "sm",
                  })}
                >
                  {s.angle}
                </span>
                <span
                  className={css({ fontSize: "xs", color: "text.muted" })}
                >
                  热度 {s.heat}°
                </span>
              </div>
            </div>
            <ChevronRight size={16} color="#64748b" />
          </div>
        ))}
      </div>
    </div>
  );
}
