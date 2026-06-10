"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { css } from "@/styled-system/css";
import { Radar, Activity, TrendingUp, Bell, Flame, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/", label: "仪表盘", icon: Radar, hotkey: "1" },
  { href: "/hotspots", label: "热点探索", icon: Flame, hotkey: "2" },
  { href: "/trends", label: "趋势分析", icon: TrendingUp, hotkey: "3" },
  { href: "/alerts", label: "预警中心", icon: Bell, hotkey: "4" },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={css({
        position: "fixed",
        left: 0,
        top: 0,
        bottom: 0,
        zIndex: 40,
        bg: "rgba(11, 10, 8, 0.92)",
        backdropFilter: "blur(20px)",
        borderRight: "1px solid",
        borderColor: "surface.border",
        display: { base: "none", md: "flex" },
        flexDirection: "column",
        transition: "width 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
        width: collapsed ? "64px" : "200px",
        overflow: "hidden",
      })}
    >
      {/* Logo */}
      <Link href="/" className={css({
        display: "flex", alignItems: "center", gap: collapsed ? 0 : 2.5,
        px: collapsed ? "20px" : 4, py: 4, textDecoration: "none",
        borderBottom: "1px solid", borderColor: "surface.border",
      })}>
        <span className={css({ w: "28px", h: "28px", borderRadius: "md", display: "flex", alignItems: "center", justifyContent: "center", bg: "accent.primary", color: "text.inverse", fontSize: "sm", fontWeight: 700, fontFamily: "mono", flexShrink: 0 })}>
          H
        </span>
        {!collapsed && (
          <span className={css({ fontFamily: "mono", fontSize: "sm", fontWeight: 700, color: "text.primary", letterSpacing: "0.03em" })}>
            HOTSPOT
          </span>
        )}
      </Link>

      {/* Nav items */}
      <nav className={css({ flex: 1, py: 3, px: collapsed ? 2 : 3, display: "flex", flexDirection: "column", gap: 1 })}>
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href}
              className={css({
                display: "flex", alignItems: "center", gap: collapsed ? 0 : 3,
                px: collapsed ? "14px" : 3, py: 2.5, borderRadius: "md",
                fontSize: "sm", fontWeight: 500, color: active ? "accent.primary" : "text.secondary",
                textDecoration: "none", transition: "all 0.15s",
                bg: active ? "accent.primaryDim" : "transparent",
                justifyContent: collapsed ? "center" : "flex-start",
                whiteSpace: "nowrap",
                _hover: { color: active ? "accent.primary" : "text.primary", bg: active ? "accent.primaryDim" : "bg.hover" },
              })}
              title={collapsed ? item.label : undefined}
            >
              <item.icon size={18} />
              {!collapsed && (
                <>
                  <span className={css({ flex: 1 })}>{item.label}</span>
                  <span className={css({ fontSize: "2xs", fontFamily: "mono", color: "text.muted", opacity: 0.5 })}>
                    ⌘{item.hotkey}
                  </span>
                </>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Activity indicator */}
      <div className={css({ px: collapsed ? "14px" : 4, py: 3, borderTop: "1px solid", borderColor: "surface.border" })}>
        {collapsed ? (
          <Activity size={16} color="#FF6B2C" className={css({ animation: "pulse-hud" })} />
        ) : (
          <div className={css({ display: "flex", alignItems: "center", gap: 2.5 })}>
            <span className={css({ w: "7px", h: "7px", borderRadius: "full", bg: "accent.primary", animation: "pulse-hud" })} />
            <span className={css({ fontSize: "2xs", fontFamily: "mono", color: "text.muted" })}>
              SYS ACTIVE
            </span>
          </div>
        )}
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className={css({
          position: "absolute", right: "-12px", top: "50%", transform: "translateY(-50%)",
          w: "24px", h: "24px", borderRadius: "full",
          bg: "bg.card", border: "1px solid", borderColor: "surface.border",
          color: "text.muted", cursor: "pointer",
          display: { base: "none", md: "flex" }, alignItems: "center", justifyContent: "center",
          _hover: { color: "text.primary", borderColor: "surface.borderHover" },
        })}
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </aside>
  );
}
