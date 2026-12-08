"use client";

import type { CSSProperties } from "react";
import { CornerBushes } from "@/components/corner-bushes";
import { Header } from "@/components/header";
import { LoadingScreen } from "@/components/loading-screen";
import { PaperPlaneFlight } from "@/components/paper-plane-flight";
import { ThemeShell } from "@/components/theme-shell";
import type { Breakpoint, BuilderPage, ElementType, SectionPresetType } from "@/lib/builder-schema";
import type { SiteConfig } from "@/lib/site-config-schema";
import { SectionRenderer } from "./section-renderer";

export interface PageBuilderViewProps {
  config: SiteConfig;
  page: BuilderPage;
  breakpoint?: Breakpoint;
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
  onDropPaletteOnCanvas?: (kind: "section" | "element", value: string) => void;
  onReorderSectionDrag?: (fromIndex: number, toIndex: number) => void;
  onMoveElementDrag?: (fromSectionId: string, elementId: string, toSectionId: string, toIndex: number) => void;
  onQuickAddElement?: (sectionId: string, elementType: ElementType) => void;
  onQuickAddSection?: (preset: SectionPresetType) => void;
  onPreviewNavigate?: (href: string) => void;
}

export function PageBuilderView({
  config,
  page,
  breakpoint = "desktop",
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
  onDropPaletteOnCanvas,
  onReorderSectionDrag,
  onMoveElementDrag,
  onQuickAddElement,
  onQuickAddSection,
  onPreviewNavigate,
}: PageBuilderViewProps) {
  const isHomeRoute = page.slug === "/";
  const onlyTrailerHome =
    isHomeRoute &&
    page.sections.length === 1 &&
    page.sections[0]?.nativeModule === "trailer";

  const showIntro = isHomeRoute && !previewMode && !editable && config.theme.showLoadingScreen;
  const showPlane = isHomeRoute && !previewMode && !editable && config.theme.showPaperPlane;

  const containerStyle: CSSProperties = {
    maxWidth: `${config.theme.containerWidthPx}px`,
  };

  const mainSections = page.sections.map((section, index) => (
    <SectionRenderer
      key={section.id}
      section={section}
      index={index}
      totalSections={page.sections.length}
      config={config}
      breakpoint={breakpoint}
      editable={editable}
      previewMode={previewMode}
      showOutlines={showOutlines}
      selectedSectionId={selectedSectionId}
      selectedElementId={selectedElementId}
      onSelectSection={onSelectSection}
      onSelectElement={onSelectElement}
      onDuplicateSection={onDuplicateSection}
      onDeleteSection={onDeleteSection}
      onReorderSection={onReorderSection}
      onCopySection={onCopySection}
      onSaveReusable={onSaveReusable}
      onToggleSectionVisibility={onToggleSectionVisibility}
      onDuplicateElement={onDuplicateElement}
      onDeleteElement={onDeleteElement}
      onDropPaletteOnSection={onDropPaletteOnSection}
      onReorderSectionDrag={onReorderSectionDrag}
      onMoveElementDrag={onMoveElementDrag}
      onQuickAddElement={onQuickAddElement}
      onPreviewNavigate={onPreviewNavigate}
    />
  ));

  const bodyContent = (
    <>
      {showPlane && <PaperPlaneFlight />}
      {config.theme.showCornerBushes && <CornerBushes eager={!previewMode && isHomeRoute} />}
      {onlyTrailerHome ? (
        mainSections
      ) : (
        <main
          style={containerStyle}
          onDragOver={(e) => {
            if (!editable) return;
            if (e.dataTransfer.types.includes("application/fs-palette")) {
              e.preventDefault();
            }
          }}
          onDrop={(e) => {
            if (!editable) return;
            const paletteDrag = e.dataTransfer.getData("application/fs-palette");
            if (!paletteDrag) return;
            e.preventDefault();
            try {
              const parsed = JSON.parse(paletteDrag) as { kind: "section" | "element"; value: string };
              onDropPaletteOnCanvas?.(parsed.kind, parsed.value);
            } catch {
              // Ignore malformed drop
            }
          }}
          className="pointer-events-none relative z-30 mx-auto flex w-full flex-1 flex-col gap-12 px-5 pt-6 pb-36 sm:gap-16 sm:px-8 sm:pt-8 sm:pb-44"
        >
          {page.sections.length === 0 && editable ? (
            <div className="pointer-events-auto flex flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-white/35 bg-black/20 p-12 text-center text-white">
              <p className="text-base font-bold">Trang này chưa có khối nội dung nào</p>
              <p className="text-xs text-white/75">
                Kéo section từ cột Components bên trái vào đây hoặc bấm thêm nhanh:
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {(["hero", "services", "about", "cta", "footer"] as SectionPresetType[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => onQuickAddSection?.(p)}
                    className="cursor-pointer rounded-full border border-white/40 bg-white/15 px-4 py-1.5 text-xs font-bold hover:bg-white/25"
                  >
                    + {p.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            mainSections
          )}
        </main>
      )}
    </>
  );

  return (
    <ThemeShell
      theme={config.theme}
      fullScreen={!(previewMode || editable)}
    >
      <Header
        config={config.header}
        activePathOverride={previewMode || editable ? page.slug : undefined}
        forcedBreakpoint={previewMode || editable ? breakpoint : undefined}
        onPreviewNavigate={onPreviewNavigate}
      />
      {showIntro ? <LoadingScreen>{bodyContent}</LoadingScreen> : bodyContent}
    </ThemeShell>
  );
}
