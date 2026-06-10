"use client";

import ReactEChartsCore from "echarts-for-react/lib/core";
import * as echarts from "echarts/core";
import { PieChart } from "echarts/charts";
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import { css } from "@/styled-system/css";

echarts.use([
  PieChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  CanvasRenderer,
]);

const PLATFORM_COLORS: Record<string, string> = {
  weibo: "#e6162d",
  zhihu: "#0084ff",
  twitter: "#1da1f2",
  reddit: "#ff4500",
  github: "#8b5cf6",
  hackernews: "#ff6600",
};

interface PlatformBreakdownProps {
  data: { name: string; value: number }[];
}

export function PlatformBreakdown({ data }: PlatformBreakdownProps) {
  const option = {
    tooltip: {
      trigger: "item" as const,
      backgroundColor: "rgba(13, 13, 43, 0.95)",
      borderColor: "rgba(255, 255, 255, 0.1)",
      textStyle: { color: "#e2e8f0", fontSize: 13 },
      formatter: "{b}: {c} ({d}%)",
    },
    legend: {
      bottom: 0,
      textStyle: { color: "#94a3b8", fontSize: 11 },
      itemWidth: 8,
      itemHeight: 8,
      itemGap: 16,
    },
    series: [
      {
        type: "pie",
        radius: ["55%", "82%"],
        center: ["50%", "45%"],
        avoidLabelOverlap: false,
        itemStyle: {
          borderColor: "rgba(10, 10, 26, 1)",
          borderWidth: 3,
          borderRadius: 4,
        },
        label: {
          show: false,
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 14,
            fontWeight: "bold",
            color: "#e2e8f0",
          },
          scaleSize: 8,
        },
        data: data.map((d) => ({
          ...d,
          itemStyle: {
            color: PLATFORM_COLORS[d.name] || "#94a3b8",
            shadowBlur: 10,
            shadowColor: (PLATFORM_COLORS[d.name] || "#94a3b8") + "44",
          },
        })),
      },
    ],
  };

  return (
    <div
      className={css({
        p: 5,
        borderRadius: "xl",
        background: "rgba(255, 255, 255, 0.03)",
        border: "1px solid rgba(255, 255, 255, 0.06)",
        backdropFilter: "blur(12px)",
      })}
    >
      <h3
        className={css({
          fontSize: "lg",
          fontWeight: 600,
          color: "text.primary",
          mb: 4,
        })}
      >
        平台分布
      </h3>
      <ReactEChartsCore
        echarts={echarts}
        option={option}
        style={{ height: 260 }}
        notMerge
        lazyUpdate
        opts={{ renderer: "canvas" }}
      />
    </div>
  );
}
