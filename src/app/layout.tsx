import type { Metadata } from "next";
import { Sidebar } from "@/components/layout/sidebar";
import { AuroraBackground } from "@/components/effects/aurora-background";
import "./globals.css";

export const metadata: Metadata = {
  title: "HOTSPOT · 热点发现引擎",
  description: "多平台热点聚合 · AI 智能分析。追踪 Twitter、HackerNews、Reddit、GitHub 的热门话题。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>
        <AuroraBackground />
        <Sidebar />
        <div style={{ marginLeft: "200px" }} className="dashboard-content">
          <main style={{ position: "relative", zIndex: 1 }}>{children}</main>
        </div>
      </body>
    </html>
  );
}
