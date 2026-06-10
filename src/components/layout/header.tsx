"use client";

import { css } from "@/styled-system/css";
import { RefreshCw, Search } from "lucide-react";
import { HUDPulse } from "@/components/effects/hud-pulse";

interface HeaderProps {
  onRefresh?: () => void;
  refreshing?: boolean;
}

export function Header({ onRefresh, refreshing }: HeaderProps) {
  return (
    <header className={css({
      position: "sticky", top: 0, zIndex: 30,
      h: "52px", display: "flex", alignItems: "center", justifyContent: "space-between",
      px: { base: 4, md: 6 }, gap: 4,
      bg: "rgba(11, 10, 8, 0.8)", backdropFilter: "blur(16px)",
      borderBottom: "1px solid", borderColor: "surface.border",
    })}>
      {/* Left: status */}
      <div className={css({ display: "flex", alignItems: "center", gap: 4 })}>
        <HUDPulse label="LIVE" />
        <span className={css({ fontSize: "2xs", fontFamily: "mono", color: "text.muted", display: { base: "none", sm: "inline" } })}>
          SIGNAL INTAKE ACTIVE
        </span>
      </div>

      {/* Right: actions */}
      <div className={css({ display: "flex", alignItems: "center", gap: 3 })}>
        <a href="/hotspots" className={css({
          display: { base: "none", sm: "flex" }, alignItems: "center", gap: 2,
          px: 3, py: 1.5, borderRadius: "md", fontSize: "xs", fontFamily: "mono",
          color: "text.secondary", textDecoration: "none",
          border: "1px solid", borderColor: "surface.border",
          transition: "all 0.15s",
          _hover: { borderColor: "surface.borderHover", color: "text.primary" },
        })}>
          <Search size={13} />
          EXPLORE_SIGNALS
        </a>
        {onRefresh && (
          <button onClick={onRefresh} disabled={refreshing}
            className={css({
              display: "flex", alignItems: "center", gap: 2, px: 3, py: 1.5, borderRadius: "md",
              fontFamily: "mono", fontSize: "xs", fontWeight: 600,
              bg: refreshing ? "accent.primaryDim" : "transparent",
              border: "1px solid", borderColor: refreshing ? "accent.primary" : "surface.border",
              color: refreshing ? "accent.primary" : "text.secondary",
              cursor: "pointer", transition: "all 0.15s",
              _hover: { borderColor: "accent.primary", color: "accent.primary", bg: "accent.primaryDim" },
            })}>
            <RefreshCw size={13} className={refreshing ? css({ animation: "spin" }) : ""} />
            {refreshing ? "FETCHING" : "REFRESH"}
          </button>
        )}
      </div>
    </header>
  );
}
