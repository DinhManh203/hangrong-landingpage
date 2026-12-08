"use client";

import {
  Award,
  Bike,
  Compass,
  Copy,
  Flame,
  Globe,
  Heart,
  Mail,
  MapPin,
  MessageCircle,
  Sparkles,
  Star,
  Store,
  Trash2,
  UtensilsCrossed,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { memo, type CSSProperties } from "react";
import { SmartImage } from "@/components/media-asset";
import type { Breakpoint, BuilderElement } from "@/lib/builder-schema";
import {
  getSafeElementDomMeta,
  isVisibleAtBreakpoint,
  resolveResponsiveStyle,
  stylePropsToCss,
} from "@/lib/responsive-style";
import { sanitizePlainText, sanitizeUrl, tokenizeSafeRichText } from "@/lib/sanitize";
import type { ThemeConfig } from "@/lib/site-config-schema";
import { cn } from "@/lib/utils";

const BUILDER_ICONS = {
  sparkles: Sparkles,
  flame: Flame,
  heart: Heart,
  utensils: UtensilsCrossed,
  bike: Bike,
  store: Store,
  compass: Compass,
  mail: Mail,
  message: MessageCircle,
  globe: Globe,
  map: MapPin,
  star: Star,
  zap: Zap,
  award: Award,
} as const;

const ANIMATION_CLASS: Record<string, string> = {
  none: "",
  "fade-in": "animate-in fade-in duration-300",
  "slide-up": "animate-in fade-in slide-in-from-bottom-4 duration-500",
  pop: "animate-in zoom-in-95 duration-300",
};

interface ElementRendererProps {
  element: BuilderElement;
  sectionId: string;
  theme: ThemeConfig;
  breakpoint: Breakpoint;
  editable?: boolean;
  isSelected?: boolean;
  showOutlines?: boolean;
  onSelectElement?: (sectionId: string, elementId: string) => void;
  onDuplicateElement?: (sectionId: string, elementId: string) => void;
  onDeleteElement?: (sectionId: string, elementId: string) => void;
  onDragStartElement?: (sectionId: string, elementId: string) => void;
  onDropOnElement?: (
    fromSectionId: string,
    draggedElementId: string,
    targetSectionId: string,
    targetElementId: string
  ) => void;
  onPreviewNavigate?: (href: string) => void;
}

export const ElementRenderer = memo(function ElementRenderer({
  element,
  sectionId,
  theme,
  breakpoint,
  editable = false,
  isSelected = false,
  showOutlines = true,
  onSelectElement,
  onDuplicateElement,
  onDeleteElement,
  onDragStartElement,
  onDropOnElement,
  onPreviewNavigate,
}: ElementRendererProps) {
  const resolved = resolveResponsiveStyle(element.styles, breakpoint);
  const visible = isVisibleAtBreakpoint(element.styles, breakpoint);

  if (!visible && !editable) {
    return null;
  }

  const domMeta = getSafeElementDomMeta(resolved);
  const css = stylePropsToCss(resolved, theme);
  const animClass = ANIMATION_CLASS[resolved.animation ?? "none"] ?? "";
  const safeHref = sanitizeUrl(element.content.href, "#");
  const safeSrc = sanitizeUrl(element.content.src, "/logo-images/header_logo.png");
  const IconComp =
    BUILDER_ICONS[element.content.iconName ?? "sparkles"] ?? Sparkles;

  function handleNav(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (editable) {
      event.preventDefault();
      return;
    }
    if (onPreviewNavigate && href.startsWith("/")) {
      event.preventDefault();
      onPreviewNavigate(href);
    }
  }

  function renderInner() {
    switch (element.type) {
      case "heading": {
        const level = element.content.headingLevel ?? "h2";
        const text = sanitizePlainText(element.content.text ?? "Tiêu đề");
        const HeadingTag = level;
        return (
          <HeadingTag
            style={css}
            className={cn(
              "leading-tight font-bold drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)]",
              domMeta.className
            )}
          >
            {text}
          </HeadingTag>
        );
      }

      case "text":
        return (
          <p style={css} className={cn("leading-relaxed", domMeta.className)}>
            {sanitizePlainText(element.content.text ?? "")}
          </p>
        );

      case "richtext": {
        const tokens = tokenizeSafeRichText(element.content.richText ?? "");
        return (
          <div style={css} className={cn("leading-relaxed", domMeta.className)}>
            {tokens.map((tok, idx) => {
              if (tok.kind === "br") return <br key={idx} />;
              if (tok.kind === "bold") return <strong key={idx}>{tok.value}</strong>;
              if (tok.kind === "italic") return <em key={idx}>{tok.value}</em>;
              if (tok.kind === "link") {
                const isExternal = tok.href.startsWith("http");
                return (
                  <a
                    key={idx}
                    href={tok.href}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    onClick={(e) => handleNav(e, tok.href)}
                    style={{ color: "var(--fs-accent, #fde68a)" }}
                    className="underline underline-offset-4 hover:opacity-85"
                  >
                    {tok.label}
                  </a>
                );
              }
              return <span key={idx}>{tok.value}</span>;
            })}
          </div>
        );
      }

      case "badge":
        return (
          <span
            style={css}
            className={cn(
              "inline-flex items-center gap-1.5 font-bold uppercase tracking-wide",
              domMeta.className
            )}
          >
            <IconComp className="size-3.5 shrink-0" />
            <span>{sanitizePlainText(element.content.text ?? "Badge", 80)}</span>
          </span>
        );

      case "button": {
        const radiusClass =
          theme.buttonPreset === "pill-cartoon" ? "rounded-full" : "rounded-xl";
        const btnStyle: CSSProperties = {
          backgroundColor:
            element.content.buttonVariant === "secondary"
              ? "var(--fs-card-bg, #fff8eb)"
              : element.content.buttonVariant === "glass"
                ? "rgba(8, 45, 92, 0.72)"
                : theme.buttonPreset === "outline"
                  ? "transparent"
                  : "var(--fs-cta, #f59e0b)",
          color:
            element.content.buttonVariant === "glass" || theme.buttonPreset === "outline"
              ? "#ffffff"
              : "var(--fs-ink, #4a2511)",
          borderColor:
            theme.buttonPreset === "outline" ? "#ffffff" : "var(--fs-ink, #4a2511)",
          borderWidth: "3px",
          borderStyle: "solid",
          boxShadow:
            theme.buttonPreset === "pill-cartoon"
              ? "0 4px 0 var(--fs-ink, #4a2511)"
              : "none",
          ...css,
        };
        return (
          <Link
            href={safeHref || "#"}
            onClick={(e) => handleNav(e, safeHref || "#")}
            style={btnStyle}
            className={cn(
              "inline-flex items-center justify-center gap-2 font-bold transition-transform hover:-translate-y-0.5 active:translate-y-0",
              radiusClass,
              domMeta.className
            )}
          >
            <span>{sanitizePlainText(element.content.buttonLabel ?? "Hành động", 80)}</span>
          </Link>
        );
      }

      case "image":
        return (
          <div style={css} className={cn("inline-flex justify-center overflow-hidden", domMeta.className)}>
            <SmartImage
              src={safeSrc}
              alt={sanitizePlainText(element.content.alt ?? "Hình ảnh", 160)}
              width={480}
              height={320}
              className="h-auto max-h-80 w-auto max-w-full rounded-xl object-contain"
            />
          </div>
        );

      case "media":
        return (
          <div
            style={css}
            className={cn(
              "overflow-hidden border-2 border-white/50 bg-black shadow-lg",
              domMeta.className
            )}
          >
            {element.content.mediaKind === "image" ? (
              <SmartImage
                src={safeSrc}
                alt={sanitizePlainText(element.content.alt ?? "Media", 160)}
                width={960}
                height={540}
                className="aspect-video w-full object-cover"
              />
            ) : (
              <video
                src={safeSrc}
                controls
                preload="metadata"
                className="aspect-video w-full bg-black object-contain"
              />
            )}
          </div>
        );

      case "icon":
        return (
          <div
            style={css}
            className={cn("inline-flex items-center gap-2 font-bold", domMeta.className)}
          >
            <IconComp className="size-5 shrink-0" />
            {element.content.text && (
              <span>{sanitizePlainText(element.content.text, 100)}</span>
            )}
          </div>
        );

      case "card":
        return (
          <div
            style={{
              backgroundColor: "var(--fs-card-bg, #fff8eb)",
              borderColor: "var(--fs-ink, #4a2511)",
              color: "var(--fs-ink, #4a2511)",
              borderRadius: "var(--fs-radius, 24px)",
              boxShadow: "var(--fs-shadow, 0 8px 0 #4a2511)",
              borderWidth: "3px",
              borderStyle: "solid",
              padding: "24px",
              ...css,
            }}
            className={cn("flex flex-col gap-3", domMeta.className)}
          >
            <div
              style={{
                backgroundColor: "var(--fs-accent, #fde68a)",
                borderColor: "var(--fs-ink, #4a2511)",
              }}
              className="flex size-11 items-center justify-center rounded-2xl border-2"
            >
              <IconComp className="size-5" />
            </div>
            <h3 className="text-xl font-bold">
              {sanitizePlainText(element.content.text ?? "Thẻ nội dung", 140)}
            </h3>
            {element.content.subtitle && (
              <p className="text-sm leading-relaxed opacity-85">
                {sanitizePlainText(element.content.subtitle, 400)}
              </p>
            )}
            {element.content.buttonLabel && safeHref && (
              <div className="pt-1">
                <Link
                  href={safeHref}
                  onClick={(e) => handleNav(e, safeHref)}
                  style={{
                    backgroundColor: "var(--fs-cta, #f59e0b)",
                    borderColor: "var(--fs-ink, #4a2511)",
                    color: "var(--fs-ink, #4a2511)",
                  }}
                  className="inline-flex h-9 items-center rounded-full border-2 px-4 text-sm font-bold"
                >
                  {sanitizePlainText(element.content.buttonLabel, 60)}
                </Link>
              </div>
            )}
          </div>
        );

      case "grid": {
        const cols =
          resolved.gridCols ??
          (breakpoint === "mobile"
            ? 1
            : breakpoint === "tablet"
              ? Math.min(2, element.content.columns ?? 2)
              : element.content.columns ?? 3);
        const items = element.content.items ?? [];
        return (
          <div
            style={{
              ...css,
              display: "grid",
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              gap: `${resolved.gap ?? 20}px`,
            }}
            className={cn("w-full", domMeta.className)}
          >
            {items.map((item) => {
              const ItemIcon =
                BUILDER_ICONS[(item.iconName as keyof typeof BUILDER_ICONS) ?? "star"] ?? Star;
              return (
                <div
                  key={item.id}
                  style={{
                    backgroundColor: "var(--fs-card-bg, #fff8eb)",
                    borderColor: "var(--fs-ink, #4a2511)",
                    color: "var(--fs-ink, #4a2511)",
                    borderRadius: "var(--fs-radius, 24px)",
                    boxShadow: "var(--fs-shadow, 0 6px 0 #4a2511)",
                  }}
                  className="flex flex-col gap-2.5 border-[3px] p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      style={{
                        backgroundColor: "var(--fs-accent, #fde68a)",
                        borderColor: "var(--fs-ink, #4a2511)",
                      }}
                      className="flex size-9 items-center justify-center rounded-xl border-2"
                    >
                      <ItemIcon className="size-4" />
                    </span>
                    {item.badge && (
                      <span
                        style={{ backgroundColor: "var(--fs-accent, #fde68a)" }}
                        className="rounded-full border border-[#4a2511]/30 px-2.5 py-0.5 text-[11px] font-bold uppercase"
                      >
                        {sanitizePlainText(item.badge, 40)}
                      </span>
                    )}
                  </div>
                  <h4 className="text-lg font-bold">{sanitizePlainText(item.title, 120)}</h4>
                  <p className="text-sm leading-relaxed opacity-85">
                    {sanitizePlainText(item.description, 320)}
                  </p>
                </div>
              );
            })}
          </div>
        );
      }

      case "divider":
        return (
          <hr
            style={css}
            className={cn("w-full border-t border-white/30", domMeta.className)}
          />
        );
    }
  }

  return (
    <div
      id={domMeta.id}
      data-element-id={element.id}
      draggable={editable}
      onDragStart={(e) => {
        if (!editable) return;
        e.stopPropagation();
        e.dataTransfer.setData(
          "application/fs-element",
          JSON.stringify({ sectionId, elementId: element.id })
        );
        onDragStartElement?.(sectionId, element.id);
      }}
      onDragOver={(e) => {
        if (!editable) return;
        if (e.dataTransfer.types.includes("application/fs-element")) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
      onDrop={(e) => {
        if (!editable) return;
        const raw = e.dataTransfer.getData("application/fs-element");
        if (raw) {
          e.preventDefault();
          e.stopPropagation();
          try {
            const parsed = JSON.parse(raw) as { sectionId: string; elementId: string };
            onDropOnElement?.(parsed.sectionId, parsed.elementId, sectionId, element.id);
          } catch {
            // Ignore malformed element drag
          }
        }
      }}
      onClick={(e) => {
        if (!editable) return;
        e.stopPropagation();
        onSelectElement?.(sectionId, element.id);
      }}
      className={cn(
        "group/el relative transition-all",
        animClass,
        !visible && editable && "opacity-45 ring-1 ring-dashed ring-amber-400",
        editable && "cursor-pointer",
        editable &&
          showOutlines &&
          !isSelected &&
          "hover:outline-1 hover:outline-dashed hover:outline-sky-300/80",
        editable &&
          isSelected &&
          "rounded-lg outline-2 outline-solid outline-blue-500 ring-4 ring-blue-500/20"
      )}
    >
      {editable && isSelected && (
        <div className="pointer-events-auto absolute -top-6 left-0 z-40 flex items-center gap-1 rounded-t-md bg-blue-600 px-2 py-0.5 font-[system-ui,sans-serif] text-[10.5px] font-semibold text-white shadow">
          <span>{element.name}</span>
          <button
            type="button"
            aria-label="Nhân bản phần tử"
            onClick={(e) => {
              e.stopPropagation();
              onDuplicateElement?.(sectionId, element.id);
            }}
            className="ml-1 cursor-pointer rounded p-0.5 hover:bg-white/20"
          >
            <Copy className="size-3" />
          </button>
          <button
            type="button"
            aria-label="Xóa phần tử"
            onClick={(e) => {
              e.stopPropagation();
              onDeleteElement?.(sectionId, element.id);
            }}
            className="cursor-pointer rounded p-0.5 hover:bg-red-500"
          >
            <Trash2 className="size-3" />
          </button>
        </div>
      )}
      {renderInner()}
    </div>
  );
});
