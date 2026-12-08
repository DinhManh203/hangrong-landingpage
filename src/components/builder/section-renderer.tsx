"use client";

import {
  ArrowDown,
  ArrowUp,
  BookmarkPlus,
  ClipboardCopy,
  Copy,
  EyeOff,
  GripVertical,
  Plus,
  Trash2,
} from "lucide-react";
import { memo } from "react";
import type { Breakpoint, BuilderSection, ElementType } from "@/lib/builder-schema";
import {
  getSafeElementDomMeta,
  isVisibleAtBreakpoint,
  resolveResponsiveStyle,
  stylePropsToCss,
} from "@/lib/responsive-style";
import type { SiteConfig } from "@/lib/site-config-schema";
import { cn } from "@/lib/utils";
import { ElementRenderer } from "./element-renderer";
import { NativeSectionRenderer } from "./native-section-renderer";
import { SectionErrorBoundary } from "./section-error-boundary";

interface SectionRendererProps {
  section: BuilderSection;
  index: number;
  totalSections: number;
  config: SiteConfig;
  breakpoint: Breakpoint;
  editable?: boolean;
  previewMode?: boolean;
  showOutlines?: boolean;
  selectedSectionId?: string | null;
  selectedElementId?: string | null;
  onSelectSection?: (sectionId: string) => void;
  onSelectElement?: (sectionId: string, elementId: string) => void;
  onDuplicateSection?: (sectionId: string) => void;
  onDeleteSection?: (sectionId: string) => void;
  onReorderSection?: (sectionId: string, delta: -1 | 1) => void;
  onCopySection?: (sectionId: string) => void;
  onSaveReusable?: (sectionId: string) => void;
  onToggleSectionVisibility?: (sectionId: string) => void;
  onDuplicateElement?: (sectionId: string, elementId: string) => void;
  onDeleteElement?: (sectionId: string, elementId: string) => void;
  onDropPaletteOnSection?: (sectionId: string, kind: "element" | "section", value: string) => void;
  onReorderSectionDrag?: (fromIndex: number, toIndex: number) => void;
  onMoveElementDrag?: (fromSectionId: string, elementId: string, toSectionId: string, toIndex: number) => void;
  onQuickAddElement?: (sectionId: string, elementType: ElementType) => void;
  onPreviewNavigate?: (href: string) => void;
}

export const SectionRenderer = memo(function SectionRenderer({
  section,
  index,
  totalSections,
  config,
  breakpoint,
  editable = false,
  previewMode = false,
  showOutlines = true,
  selectedSectionId,
  selectedElementId,
  onSelectSection,
  onSelectElement,
  onDuplicateSection,
  onDeleteSection,
  onReorderSection,
  onCopySection,
  onSaveReusable,
  onToggleSectionVisibility,
  onDuplicateElement,
  onDeleteElement,
  onDropPaletteOnSection,
  onReorderSectionDrag,
  onMoveElementDrag,
  onQuickAddElement,
  onPreviewNavigate,
}: SectionRendererProps) {
  const resolved = resolveResponsiveStyle(section.styles, breakpoint);
  const visible = isVisibleAtBreakpoint(section.styles, breakpoint);

  if (!visible && !editable) {
    return null;
  }

  const css = stylePropsToCss(resolved, config.theme);
  const domMeta = getSafeElementDomMeta(resolved);
  const isSectionSelected = editable && selectedSectionId === section.id && !selectedElementId;
  const isTrailer = section.nativeModule === "trailer";

  function handleDragOver(e: React.DragEvent) {
    if (!editable) return;
    const types = e.dataTransfer.types;
    if (
      types.includes("application/fs-section") ||
      types.includes("application/fs-palette") ||
      types.includes("application/fs-element")
    ) {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
    }
  }

  function handleDrop(e: React.DragEvent) {
    if (!editable) return;
    e.preventDefault();
    e.stopPropagation();

    const sectionDrag = e.dataTransfer.getData("application/fs-section");
    if (sectionDrag) {
      const fromIdx = Number(sectionDrag);
      if (Number.isInteger(fromIdx) && fromIdx !== index) {
        onReorderSectionDrag?.(fromIdx, index);
      }
      return;
    }

    const paletteDrag = e.dataTransfer.getData("application/fs-palette");
    if (paletteDrag) {
      try {
        const parsed = JSON.parse(paletteDrag) as { kind: "element" | "section"; value: string };
        onDropPaletteOnSection?.(section.id, parsed.kind, parsed.value);
      } catch {
        // Ignore malformed drop payload
      }
      return;
    }

    const elementDrag = e.dataTransfer.getData("application/fs-element");
    if (elementDrag && !section.nativeModule) {
      try {
        const parsed = JSON.parse(elementDrag) as { sectionId: string; elementId: string };
        onMoveElementDrag?.(parsed.sectionId, parsed.elementId, section.id, section.elements.length);
      } catch {
        // Ignore malformed element drag
      }
    }
  }

  function handleDropOnElement(
    fromSectionId: string,
    draggedElementId: string,
    targetSectionId: string,
    targetElementId: string
  ) {
    if (draggedElementId === targetElementId && fromSectionId === targetSectionId) return;
    const targetIdx = section.elements.findIndex((el) => el.id === targetElementId);
    if (targetIdx < 0) return;
    onMoveElementDrag?.(fromSectionId, draggedElementId, targetSectionId, targetIdx);
  }

  return (
    <SectionErrorBoundary sectionName={section.name}>
      <section
        id={domMeta.id}
        data-section-id={section.id}
        draggable={editable}
        onDragStart={(e) => {
          if (!editable) return;
          if (e.dataTransfer.types.includes("application/fs-element")) return;
          e.dataTransfer.setData("application/fs-section", String(index));
        }}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={(e) => {
          if (!editable) return;
          e.stopPropagation();
          onSelectSection?.(section.id);
        }}
        style={isTrailer ? undefined : css}
        className={cn(
          "group/sec relative w-full transition-all",
          !isTrailer && "pointer-events-auto",
          domMeta.className,
          !visible && editable && "opacity-45 ring-1 ring-dashed ring-amber-400",
          editable &&
            showOutlines &&
            !isSectionSelected &&
            "hover:outline-1 hover:outline-dashed hover:outline-amber-300/70",
          isSectionSelected &&
            "rounded-2xl outline-2 outline-solid outline-amber-400 ring-4 ring-amber-400/20"
        )}
      >
        {editable && (
          <div
            className={cn(
              "pointer-events-auto absolute top-2 right-2 z-40 flex items-center gap-0.5 rounded-lg border border-white/15 bg-slate-950/90 px-1.5 py-1 font-[system-ui,sans-serif] text-[10.5px] font-semibold text-zinc-200 shadow-lg backdrop-blur-none transition-opacity",
              isSectionSelected ? "opacity-100" : "opacity-0 group-hover/sec:opacity-100"
            )}
          >
            <GripVertical className="size-3 text-zinc-500" />
            <span className="max-w-28 truncate px-1 text-amber-300">{section.name}</span>
            <button
              type="button"
              aria-label="Lên trên"
              disabled={index === 0}
              onClick={(e) => {
                e.stopPropagation();
                onReorderSection?.(section.id, -1);
              }}
              className="cursor-pointer rounded p-1 hover:bg-white/10 disabled:opacity-30"
            >
              <ArrowUp className="size-3" />
            </button>
            <button
              type="button"
              aria-label="Xuống dưới"
              disabled={index === totalSections - 1}
              onClick={(e) => {
                e.stopPropagation();
                onReorderSection?.(section.id, 1);
              }}
              className="cursor-pointer rounded p-1 hover:bg-white/10 disabled:opacity-30"
            >
              <ArrowDown className="size-3" />
            </button>
            {!section.nativeModule && (
              <>
                <button
                  type="button"
                  title="Nhân bản khối"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDuplicateSection?.(section.id);
                  }}
                  className="cursor-pointer rounded p-1 hover:bg-white/10"
                >
                  <Copy className="size-3" />
                </button>
                <button
                  type="button"
                  title="Sao chép khối"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCopySection?.(section.id);
                  }}
                  className="cursor-pointer rounded p-1 hover:bg-white/10"
                >
                  <ClipboardCopy className="size-3" />
                </button>
                <button
                  type="button"
                  title="Lưu thành khối tái sử dụng"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSaveReusable?.(section.id);
                  }}
                  className="cursor-pointer rounded p-1 text-sky-300 hover:bg-white/10"
                >
                  <BookmarkPlus className="size-3" />
                </button>
              </>
            )}
            <button
              type="button"
              title="Ẩn/Hiện khối"
              onClick={(e) => {
                e.stopPropagation();
                onToggleSectionVisibility?.(section.id);
              }}
              className="cursor-pointer rounded p-1 hover:bg-white/10"
            >
              <EyeOff className="size-3" />
            </button>
            {!section.nativeModule && (
              <button
                type="button"
                title="Xóa khối"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteSection?.(section.id);
                }}
                className="cursor-pointer rounded p-1 text-red-300 hover:bg-red-500/20"
              >
                <Trash2 className="size-3" />
              </button>
            )}
          </div>
        )}

        {section.nativeModule ? (
          <NativeSectionRenderer
            moduleType={section.nativeModule}
            config={config}
            breakpoint={breakpoint}
            previewMode={previewMode}
            onPreviewNavigate={onPreviewNavigate}
          />
        ) : (
          <div className="w-full space-y-3">
            {section.elements.length === 0 && editable ? (
              <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-white/30 bg-black/15 py-10 text-center text-xs text-white/80">
                <span>Kéo thả block từ thanh trái vào đây hoặc thêm phần tử nhanh:</span>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {(["heading", "text", "button", "image", "card"] as ElementType[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickAddElement?.(section.id, t);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-white hover:bg-white/25"
                    >
                      <Plus className="size-3" />
                      <span>{t}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              section.elements.map((el) => (
                <ElementRenderer
                  key={el.id}
                  element={el}
                  sectionId={section.id}
                  theme={config.theme}
                  breakpoint={breakpoint}
                  editable={editable}
                  showOutlines={showOutlines}
                  isSelected={editable && selectedSectionId === section.id && selectedElementId === el.id}
                  onSelectElement={onSelectElement}
                  onDuplicateElement={onDuplicateElement}
                  onDeleteElement={onDeleteElement}
                  onDropOnElement={handleDropOnElement}
                  onPreviewNavigate={onPreviewNavigate}
                />
              ))
            )}
          </div>
        )}
      </section>
    </SectionErrorBoundary>
  );
});
