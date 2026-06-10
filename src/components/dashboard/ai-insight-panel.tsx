"use client";

import { css } from "@/styled-system/css";
import { Sparkles, ChevronRight, Brain } from "lucide-react";
import { GlowBorder } from "@/components/effects/glow-border";

const suggestions = [
  { title: "AI 正在重塑职场：大厂裁撤中层管理者的深层原因", angle: "深度分析", heat: 88 },
  { title: "为什么新一代选择不买房？从经济学角度解读", angle: "观点评论", heat: 82 },
  { title: "Claude Fable 5 发布：首个 Mythos 级公开模型意味着什么", angle: "趋势解读", heat: 95 },
];

export function AIInsightPanel() {
  return (
    <GlowBorder glowColor="rgba(0, 255, 65, 0.3)">
      <div className={css({ p: 4.5, position: "relative" })}>
        {/* Header */}
        <div className={css({ display: "flex", alignItems: "center", gap: 2, mb: 3 })}>
          <Brain size={16} color="#00FF41" />
          <h3 className={css({ fontSize: "sm", fontWeight: 600, color: "text.primary", fontFamily: "mono" })}>
            AI_INSIGHT
          </h3>
          <span className={css({ fontSize: "2xs", fontFamily: "mono", color: "accent.primary", bg: "accent.primaryDim", px: 1.5, py: 0.5, borderRadius: "sm", ml: "auto" })}>
            BETA
          </span>
        </div>

        <p className={css({ fontSize: "xs", color: "text.secondary", mb: 3.5 })}>
          基于当前信号，AI 推荐以下高价值创作选题：
        </p>

        <div className={css({ display: "flex", flexDirection: "column", gap: 2 })}>
          {suggestions.map((s, i) => (
            <div key={i} className={css({
              display: "flex", alignItems: "center", gap: 3, p: 2.5, borderRadius: "md",
              bg: "rgba(255,255,255,0.02)", border: "1px solid #30363D",
              cursor: "pointer", transition: "all 0.15s",
              _hover: { borderColor: "rgba(0,255,65,0.25)", bg: "rgba(0,255,65,0.03)" },
            })}>
              <div className={css({ w: "32px", h: "32px", borderRadius: "md", display: "flex", alignItems: "center", justifyContent: "center", bg: "accent.primaryDim", flexShrink: 0 })}>
                <Sparkles size={15} color="#00FF41" />
              </div>
              <div className={css({ flex: 1, minW: 0 })}>
                <p className={css({ fontSize: "xs", fontWeight: 500, color: "text.primary", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", mb: 0.5 })}>
                  {s.title}
                </p>
                <div className={css({ display: "flex", alignItems: "center", gap: 2 })}>
                  <span className={css({ fontSize: "2xs", fontFamily: "mono", color: "accent.primary", bg: "accent.primaryDim", px: 1, borderRadius: "sm" })}>
                    {s.angle}
                  </span>
                  <span className={css({ fontSize: "2xs", fontFamily: "mono", color: "text.muted" })}>
                    HEAT {s.heat}
                  </span>
                </div>
              </div>
              <ChevronRight size={14} color="#8B949E" />
            </div>
          ))}
        </div>
      </div>
    </GlowBorder>
  );
}
