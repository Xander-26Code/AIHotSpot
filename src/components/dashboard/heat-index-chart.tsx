"use client";
import ReactEChartsCore from "echarts-for-react/lib/core";
import * as echarts from "echarts/core";
import { LineChart } from "echarts/charts";
import { TitleComponent, TooltipComponent, GridComponent, DataZoomComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import { css } from "@/styled-system/css";

echarts.use([LineChart, TitleComponent, TooltipComponent, GridComponent, DataZoomComponent, CanvasRenderer]);

export function HeatIndexChart({ data }: { data: { time: string; value: number }[] }) {
  const option = {
    tooltip: { trigger: "axis" as const, backgroundColor: "#1C1814", borderColor: "#332D26", textStyle: { color: "#F5F0EB", fontSize: 12, fontFamily: "monospace" } },
    grid: { left: "3%", right: "5%", top: "12%", bottom: "10%", containLabel: true },
    xAxis: {
      type: "category" as const, boundaryGap: false,
      data: data.map(d => new Date(d.time).toLocaleString("zh-CN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })),
      axisLine: { lineStyle: { color: "#332D26" } }, axisTick: { show: false },
      axisLabel: { color: "#A89F96", fontSize: 10, fontFamily: "monospace" },
    },
    yAxis: { type: "value" as const, min: 0, max: 100, splitLine: { lineStyle: { color: "#26211A" } }, axisLabel: { color: "#A89F96", fontSize: 10, fontFamily: "monospace", formatter: "{value}°" } },
    dataZoom: [{ type: "inside" as const, start: 0, end: 100 }],
    series: [{
      data: data.map(d => d.value), type: "line", smooth: true, symbol: "none",
      lineStyle: { color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: "#FF8C42" }, { offset: 0.5, color: "#FFB020" }, { offset: 1, color: "#FF3333" }]), width: 1.5 },
      areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: "rgba(255,107,44,0.1)" }, { offset: 1, color: "rgba(255,107,44,0)" }]) },
    }],
  };

  return (
    <div className={css({ p: 4 })}>
      <div className={css({ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 })}>
        <h3 className={css({ fontSize: "sm", fontWeight: 600, color: "text.primary", fontFamily: "mono" })}>HEAT_INDEX_TREND</h3>
        <span className={css({ display: "flex", alignItems: "center", gap: 1.5, fontSize: "2xs", fontFamily: "mono", color: "accent.primary" })}>
          <span className={css({ w: "6px", h: "6px", borderRadius: "full", bg: "accent.primary", animation: "pulse-hud" })} />LIVE
        </span>
      </div>
      <ReactEChartsCore echarts={echarts} option={option} style={{ height: 220 }} notMerge lazyUpdate opts={{ renderer: "canvas" }} />
    </div>
  );
}
