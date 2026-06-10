"use client";
import ReactEChartsCore from "echarts-for-react/lib/core";
import * as echarts from "echarts/core";
import { PieChart } from "echarts/charts";
import { TitleComponent, TooltipComponent, LegendComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import { css } from "@/styled-system/css";

echarts.use([PieChart, TitleComponent, TooltipComponent, LegendComponent, CanvasRenderer]);

const COLORS: Record<string, string> = { weibo: "#E6162D", zhihu: "#0084FF", twitter: "#A89F96", reddit: "#FF4500", github: "#FF6B2C", hackernews: "#FFB020" };

export function PlatformBreakdown({ data }: { data: { name: string; value: number }[] }) {
  const option = {
    tooltip: { trigger: "item" as const, backgroundColor: "#1C1814", borderColor: "#332D26", textStyle: { color: "#F5F0EB", fontSize: 12, fontFamily: "monospace" } },
    legend: { bottom: 0, textStyle: { color: "#A89F96", fontSize: 10, fontFamily: "monospace" }, itemWidth: 8, itemHeight: 8, itemGap: 12 },
    series: [{
      type: "pie", radius: ["55%", "80%"], center: ["50%", "45%"], avoidLabelOverlap: false,
      itemStyle: { borderColor: "#141210", borderWidth: 2, borderRadius: 3 },
      label: { show: false },
      emphasis: { label: { show: true, fontSize: 13, fontWeight: "bold", color: "#F5F0EB", fontFamily: "monospace" }, scaleSize: 6 },
      data: data.map(d => ({ ...d, itemStyle: { color: COLORS[d.name] || "#A89F96" } })),
    }],
  };

  return (
    <div className={css({ p: 4 })}>
      <h3 className={css({ fontSize: "sm", fontWeight: 600, color: "text.primary", fontFamily: "mono", mb: 2 })}>SOURCE_DIST</h3>
      <ReactEChartsCore echarts={echarts} option={option} style={{ height: 220 }} notMerge lazyUpdate opts={{ renderer: "canvas" }} />
    </div>
  );
}
