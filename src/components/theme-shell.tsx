import type { CSSProperties, ReactNode } from "react";
import type { ThemeConfig } from "@/lib/site-config-schema";
import { cn } from "@/lib/utils";

export const CARTOON_CARD_STYLE: CSSProperties = {
  backgroundColor: "var(--fs-card-bg, #fff8eb)",
  borderColor: "var(--fs-ink, #4a2511)",
  color: "var(--fs-ink, #4a2511)",
  borderRadius: "var(--fs-radius, 24px)",
  boxShadow: "var(--fs-shadow, 0 8px 0 #4a2511)",
};

export const CARTOON_CTA_STYLE: CSSProperties = {
  backgroundColor: "var(--fs-cta, #f59e0b)",
  borderColor: "var(--fs-ink, #4a2511)",
  color: "var(--fs-ink, #4a2511)",
  boxShadow: "0 4px 0 var(--fs-ink, #4a2511)",
};

function computeRadius(theme: ThemeConfig): string {
  if (theme.radiusPreset === "sharp") return "6px";
  if (theme.radiusPreset === "pill") return `${Math.max(24, theme.cardRadiusPx)}px`;
  return `${theme.cardRadiusPx}px`;
}

function computeShadow(theme: ThemeConfig): string {
  if (theme.shadowPreset === "flat") return "none";
  if (theme.shadowPreset === "soft") return "0 14px 36px rgba(4, 18, 40, 0.22)";
  return `0 8px 0 ${theme.cardInk}`;
}

export function ThemeShell({
  theme,
  fullScreen = true,
  className,
  style,
  children,
}: {
  theme: ThemeConfig;
  fullScreen?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const effectiveCardBg =
    theme.colorMode === "dark" && theme.cardBg.toLowerCase() === "#fff8eb"
      ? "#1b2333"
      : theme.cardBg;
  const effectiveInk =
    theme.colorMode === "dark" && theme.cardInk.toLowerCase() === "#4a2511"
      ? "#f8fafc"
      : theme.cardInk;
  const effectiveMuted =
    theme.colorMode === "dark" && theme.mutedInk.toLowerCase() === "#6b4423"
      ? "#cbd5e1"
      : theme.mutedInk;

  const fontStack =
    theme.fontFamily === "mono"
      ? "var(--font-geist-mono), monospace"
      : theme.fontFamily === "sans"
        ? "system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
        : "var(--font-boris), system-ui, sans-serif";

  const themeStyle = {
    "--fs-sky-from": theme.skyFrom,
    "--fs-sky-via": theme.skyVia,
    "--fs-sky-to": theme.skyTo,
    "--fs-accent": theme.accentColor,
    "--fs-card-bg": effectiveCardBg,
    "--fs-ink": effectiveInk,
    "--fs-muted-ink": effectiveMuted,
    "--fs-cta": theme.ctaBg,
    "--fs-inner-bg":
      theme.colorMode === "dark" ? "rgba(15, 23, 42, 0.78)" : "rgba(255, 255, 255, 0.88)",
    "--fs-chip-bg":
      theme.colorMode === "dark" ? "rgba(30, 41, 59, 0.9)" : "rgba(254, 243, 199, 0.85)",
    "--fs-icon-ink": theme.colorMode === "dark" ? "#0f172a" : theme.cardInk,
    "--fs-radius": computeRadius(theme),
    "--fs-shadow": computeShadow(theme),
    "--fs-container": `${theme.containerWidthPx}px`,
    "--fs-font-scale": String(theme.fontSizeScale),
    "--fs-space-scale": String(theme.spacingScale),
    fontFamily: fontStack,
    backgroundImage: `linear-gradient(to bottom, ${theme.skyFrom}, ${theme.skyVia}, ${theme.skyTo})`,
    ...style,
  } as CSSProperties;

  return (
    <div
      style={themeStyle}
      data-color-mode={theme.colorMode}
      data-button-preset={theme.buttonPreset}
      className={cn(
        "relative flex flex-col overflow-x-clip",
        fullScreen ? "min-h-screen" : "min-h-full flex-1",
        theme.colorMode === "dark" && "brightness-95",
        className
      )}
    >
      {children}
    </div>
  );
}
