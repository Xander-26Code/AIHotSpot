"use client";

import ReactEChartsCore from "echarts-for-react/lib/core";
import * as echarts from "echarts/core";
import { LineChart } from "echarts/charts";
import {
  TitleComponent,
  TooltipComponent,
  GridComponent,
  DataZoomComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import { css } from "@/styled-system/css";

echarts.use([
  LineChart,
  TitleComponent,
  TooltipComponent,
  GridComponent,
  DataZoomComponent,
  CanvasRenderer,
]);

interface HeatIndexChartProps {
  data: { time: string; value: number }[];
}

export function HeatIndexChart({ data }: HeatIndexChartProps) {
  const option = {
    tooltip: {
      trigger: "axis" as const,
      backgroundColor: "rgba(13, 13, 43, 0.95)",
      borderColor: "rgba(255, 255, 255, 0.1)",
      textStyle: { color: "#e2e8f0", fontSize: 12 },
      formatter: (params: { value: number; axisValue: string }[]) => {
        const p = params[0];
        const date = new Date(p.axisValue);
        const time = date.toLocaleString("zh-CN", {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
        return `<span style="color:#94a3b8">${time}</span> <strong style="color:#00f0ff">${p.value}°</strong>`;
      },
    },
    grid: {
      left: "3%",
      right: "5%",
      top: "10%",
      bottom: "15%",
      containLabel: true,
    },
    xAxis: {
      type: "category" as const,
      boundaryGap: false,
      data: data.map((d) => {
        const t = new Date(d.time);
        return t.toLocaleString("zh-CN", {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
      }),
      axisLine: { lineStyle: { color: "rgba(255, 255, 255, 0.06)" } },
      axisTick: { show: false },
      axisLabel: { color: "#64748b", fontSize: 10, interval: "auto" },
    },
    yAxis: {
      type: "value" as const,
      min: 0,
      max: 100,
      splitLine: { lineStyle: { color: "rgba(255, 255, 255, 0.04)" } },
      axisLabel: {
        color: "#64748b",
        fontSize: 10,
        formatter: "{value}°",
      },
    },
    dataZoom: [
      {
        type: "inside" as const,
        start: 0,
        end: 100,
      },
    ],
    series: [
      {
        data: data.map((d) => d.value),
        type: "line",
        smooth: true,
        symbol: "none",
        lineStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: "#00f0ff" },
            { offset: 0.5, color: "#f59e0b" },
            { offset: 1, color: "#ef4444" },
          ]),
          width: 2,
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: "rgba(0, 240, 255, 0.15)" },
            { offset: 1, color: "rgba(0, 240, 255, 0)" },
          ]),
        },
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
      <div
        className={css({
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 4,
        })}
      >
        <h3
          className={css({
            fontSize: "lg",
            fontWeight: 600,
            color: "text.primary",
          })}
        >
          热度指数趋势
        </h3>
        <span
          className={css({
            display: "flex",
            alignItems: "center",
            gap: 2,
            fontSize: "xs",
            color: "text.muted",
          })}
        >
          <span
            className={css({
              w: "6px",
              h: "6px",
              borderRadius: "full",
              bg: "#22c55e",
              animation: "pulse-glow",
            })}
          />
          实时
        </span>
      </div>
      <ReactEChartsCore
        echarts={echarts}
        option={option}
        style={{ height: 240 }}
        notMerge
        lazyUpdate
        opts={{ renderer: "canvas" }}
      />
    </div>
  );
}
