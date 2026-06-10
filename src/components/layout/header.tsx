"use client";

import Link from "next/link";
import { css } from "@/styled-system/css";
import {
  Flame,
  TrendingUp,
  Bell,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

const headerStyles = css({
  position: "sticky",
  top: 0,
  zIndex: 50,
  backdropFilter: "blur(16px)",
  bg: "rgba(10, 10, 26, 0.8)",
  borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
});

const navLinkStyles = css({
  color: "text.secondary",
  fontSize: "sm",
  fontWeight: 500,
  transition: "color 0.2s",
  display: "flex",
  alignItems: "center",
  gap: 2,
  _hover: {
    color: "accent.cyan",
  },
});

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className={headerStyles}>
      <div
        className={css({
          maxW: "1400px",
          mx: "auto",
          px: 6,
          h: "64px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        })}
      >
        {/* Logo */}
        <Link
          href="/"
          className={css({
            display: "flex",
            alignItems: "center",
            gap: 3,
            textDecoration: "none",
          })}
        >
          <div
            className={css({
              w: "36px",
              h: "36px",
              borderRadius: "lg",
              background: "linear-gradient(135deg, #00f0ff, #a855f7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 20px rgba(0, 240, 255, 0.3)",
            })}
          >
            <Flame size={20} color="#fff" />
          </div>
          <span
            className={css({
              fontSize: "xl",
              fontWeight: 700,
              color: "text.primary",
              letterSpacing: "-0.5px",
            })}
          >
            AI<span style={{ color: "#00f0ff" }}>HotSpot</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav
          className={css({
            display: { base: "none", md: "flex" },
            alignItems: "center",
            gap: 8,
          })}
        >
          <Link href="/" className={navLinkStyles}>
            <Flame size={16} />
            仪表盘
          </Link>
          <Link href="/hotspots" className={navLinkStyles}>
            <TrendingUp size={16} />
            热点
          </Link>
          <Link href="/trends" className={navLinkStyles}>
            <TrendingUp size={16} />
            趋势
          </Link>
          <Link href="/alerts" className={navLinkStyles}>
            <Bell size={16} />
            预警
          </Link>
        </nav>

        {/* Live indicator */}
        <div
          className={css({
            display: { base: "none", md: "flex" },
            alignItems: "center",
            gap: 2,
          })}
        >
          <span
            className={css({
              w: "8px",
              h: "8px",
              borderRadius: "full",
              bg: "#22c55e",
              animation: "pulse-glow",
            })}
          />
          <span
            className={css({ fontSize: "xs", color: "text.muted" })}
          >
            实时监控中
          </span>
        </div>

        {/* Mobile menu button */}
        <button
          className={css({
            display: { base: "block", md: "none" },
            color: "text.primary",
            cursor: "pointer",
            bg: "transparent",
            border: "none",
            p: 2,
          })}
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <nav
          className={css({
            display: { base: "flex", md: "none" },
            flexDirection: "column",
            p: 4,
            gap: 3,
            borderTop: "1px solid rgba(255, 255, 255, 0.06)",
            bg: "rgba(10, 10, 26, 0.95)",
            backdropFilter: "blur(16px)",
          })}
        >
          <Link href="/" className={navLinkStyles} onClick={() => setMobileOpen(false)}>
            <Flame size={16} /> 仪表盘
          </Link>
          <Link href="/hotspots" className={navLinkStyles} onClick={() => setMobileOpen(false)}>
            <TrendingUp size={16} /> 热点
          </Link>
          <Link href="/trends" className={navLinkStyles} onClick={() => setMobileOpen(false)}>
            <TrendingUp size={16} /> 趋势
          </Link>
          <Link href="/alerts" className={navLinkStyles} onClick={() => setMobileOpen(false)}>
            <Bell size={16} /> 预警
          </Link>
        </nav>
      )}
    </header>
  );
}
