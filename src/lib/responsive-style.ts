import type { CSSProperties } from "react";
import type { Breakpoint, ResponsiveStyleProps, StyleProps } from "./builder-schema";
import { sanitizeClassName, sanitizeElementId } from "./sanitize";
import type { ThemeConfig } from "./site-config-schema";

const LINE_HEIGHT_MAP: Record<NonNullable<StyleProps["lineHeight"]>, string> = {
  tight: "1.15",
  snug: "1.3",
  normal: "1.55",
  relaxed: "1.75",
};

const LETTER_SPACING_MAP: Record<NonNullable<StyleProps["letterSpacing"]>, string> = {
  tight: "-0.02em",
  normal: "0em",
  wide: "0.05em",
};

const WIDTH_MAP: Record<NonNullable<StyleProps["width"]>, string> = {
  auto: "auto",
  full: "100%",
  "3/4": "75%",
  "1/2": "50%",
  "1/3": "33.3333%",
};

export function resolveResponsiveStyle(
  responsive: ResponsiveStyleProps | undefined,
  breakpoint: Breakpoint
): StyleProps {
  const base = responsive?.base ?? {};
  if (breakpoint === "desktop") return base;
  if (breakpoint === "tablet") {
    return { ...base, ...(responsive?.tablet ?? {}) };
  }
  return {
    ...base,
    ...(responsive?.tablet ?? {}),
    ...(responsive?.mobile ?? {}),
  };
}

export function isVisibleAtBreakpoint(
  responsive: ResponsiveStyleProps | undefined,
  breakpoint: Breakpoint
): boolean {
  const resolved = resolveResponsiveStyle(responsive, breakpoint);
  return resolved.visible !== false;
}

export function hasBreakpointOverride(
  responsive: ResponsiveStyleProps | undefined,
  breakpoint: Breakpoint
): boolean {
  if (breakpoint === "desktop") return false;
  const layer = breakpoint === "tablet" ? responsive?.tablet : responsive?.mobile;
  return Boolean(layer && Object.keys(layer).length > 0);
}

export function patchResponsiveStyle(
  responsive: ResponsiveStyleProps | undefined,
  breakpoint: Breakpoint,
  patch: Partial<StyleProps>
): ResponsiveStyleProps {
  const current: ResponsiveStyleProps = {
    base: responsive?.base ?? {},
    ...(responsive?.tablet ? { tablet: responsive.tablet } : {}),
    ...(responsive?.mobile ? { mobile: responsive.mobile } : {}),
  };

  if (breakpoint === "desktop") {
    return { ...current, base: cleanUndefinedKeys({ ...current.base, ...patch }) };
  }
  if (breakpoint === "tablet") {
    const nextTablet = cleanUndefinedKeys({ ...(current.tablet ?? {}), ...patch });
    return { ...current, tablet: nextTablet };
  }
  const nextMobile = cleanUndefinedKeys({ ...(current.mobile ?? {}), ...patch });
  return { ...current, mobile: nextMobile };
}

export function clearBreakpointOverrides(
  responsive: ResponsiveStyleProps | undefined,
  breakpoint: Breakpoint
): ResponsiveStyleProps {
  const current: ResponsiveStyleProps = {
    base: responsive?.base ?? {},
    ...(responsive?.tablet ? { tablet: responsive.tablet } : {}),
    ...(responsive?.mobile ? { mobile: responsive.mobile } : {}),
  };
  if (breakpoint === "tablet") {
    delete current.tablet;
    return current;
  }
  if (breakpoint === "mobile") {
    delete current.mobile;
    return current;
  }
  return current;
}

function cleanUndefinedKeys<T extends Record<string, unknown>>(obj: T): T {
  const next = { ...obj };
  Object.keys(next).forEach((key) => {
    if (next[key] === undefined) {
      delete next[key];
    }
  });
  return next;
}

export function stylePropsToCss(style: StyleProps, theme?: ThemeConfig): CSSProperties {
  const css: CSSProperties = {};
  const scale = theme?.fontSizeScale ?? 1;
  const space = theme?.spacingScale ?? 1;

  if (style.color) css.color = style.color;
  if (style.gradientFrom && style.gradientTo) {
    const dir =
      style.gradientDirection === "to-r"
        ? "to right"
        : style.gradientDirection === "to-br"
          ? "to bottom right"
          : "to bottom";
    css.backgroundImage = `linear-gradient(${dir}, ${style.gradientFrom}, ${style.gradientTo})`;
  } else if (style.backgroundColor) {
    css.backgroundColor = style.backgroundColor;
  }

  if (style.fontSizePx) css.fontSize = `${Math.round(style.fontSizePx * scale)}px`;
  if (style.fontWeight) css.fontWeight = Number(style.fontWeight);
  if (style.lineHeight) css.lineHeight = LINE_HEIGHT_MAP[style.lineHeight];
  if (style.letterSpacing) css.letterSpacing = LETTER_SPACING_MAP[style.letterSpacing];
  if (style.textAlign) css.textAlign = style.textAlign;

  if (typeof style.borderWidth === "number") {
    css.borderWidth = `${style.borderWidth}px`;
    css.borderStyle = style.borderWidth > 0 ? "solid" : "none";
  }
  if (style.borderColor) css.borderColor = style.borderColor;
  if (typeof style.borderRadiusPx === "number") css.borderRadius = `${style.borderRadiusPx}px`;

  if (style.boxShadow === "cartoon") {
    css.boxShadow = `0 6px 0 ${theme?.cardInk ?? "#4a2511"}`;
  } else if (style.boxShadow === "sm") {
    css.boxShadow = "0 2px 8px rgba(0,0,0,0.12)";
  } else if (style.boxShadow === "md") {
    css.boxShadow = "0 10px 26px rgba(4,18,40,0.22)";
  } else if (style.boxShadow === "lg") {
    css.boxShadow = "0 20px 48px rgba(4,18,40,0.34)";
  } else if (style.boxShadow === "none") {
    css.boxShadow = "none";
  }

  if (typeof style.opacity === "number") css.opacity = style.opacity;
  if (style.width) css.width = WIDTH_MAP[style.width];
  if (style.height === "sm") css.height = "160px";
  if (style.height === "md") css.height = "280px";
  if (style.height === "lg") css.height = "420px";
  if (typeof style.minHeightPx === "number" && style.minHeightPx > 0) {
    css.minHeight = `${style.minHeightPx}px`;
  }

  if (typeof style.paddingX === "number") {
    const px = `${Math.round(style.paddingX * space)}px`;
    css.paddingLeft = px;
    css.paddingRight = px;
  }
  if (typeof style.paddingY === "number") {
    const py = `${Math.round(style.paddingY * space)}px`;
    css.paddingTop = py;
    css.paddingBottom = py;
  }
  if (typeof style.marginTop === "number") css.marginTop = `${style.marginTop}px`;
  if (typeof style.marginBottom === "number") css.marginBottom = `${style.marginBottom}px`;
  if (typeof style.gap === "number") css.gap = `${Math.round(style.gap * space)}px`;

  if (style.display) css.display = style.display;
  if (style.display === "flex" && style.flexDirection) {
    css.flexDirection = style.flexDirection;
  }
  if (style.display === "grid" && style.gridCols) {
    css.gridTemplateColumns = `repeat(${style.gridCols}, minmax(0, 1fr))`;
  }
  if (style.alignItems) {
    css.alignItems =
      style.alignItems === "start"
        ? "flex-start"
        : style.alignItems === "end"
          ? "flex-end"
          : style.alignItems;
  }
  if (style.justifyContent) {
    css.justifyContent =
      style.justifyContent === "between"
        ? "space-between"
        : style.justifyContent === "start"
          ? "flex-start"
          : style.justifyContent === "end"
            ? "flex-end"
            : "center";
  }

  if (style.position) css.position = style.position;
  if (style.position === "sticky") css.top = "12px";
  if (style.overflow) css.overflow = style.overflow;
  if (typeof style.zIndex === "number") css.zIndex = style.zIndex;
  if (typeof style.transitionMs === "number") {
    css.transitionDuration = `${style.transitionMs}ms`;
  }

  return css;
}

export function getSafeElementDomMeta(style: StyleProps) {
  return {
    id: sanitizeElementId(style.htmlId) || undefined,
    className: sanitizeClassName(style.className),
  };
}
