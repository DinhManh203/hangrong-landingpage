"use client";

import { Copy, Globe, Layout, Paintbrush, Plus, RotateCcw, Sliders, Trash2, Type } from "lucide-react";
import { MediaPickerField } from "@/components/studio/media-picker-field";
import type {
  Breakpoint,
  BuilderElement,
  BuilderIconName,
  BuilderPage,
  BuilderSection,
  StyleProps,
} from "@/lib/builder-schema";
import type { EditorAction, RightInspectorTab } from "@/lib/editor/editor-store";
import { hasBreakpointOverride, resolveResponsiveStyle } from "@/lib/responsive-style";
import type { SiteConfig } from "@/lib/site-config-schema";
import { GlobalDesignPanel } from "./global-design-panel";
import {
  DarkColorRow,
  DarkInput,
  DarkRange,
  DarkSelect,
  DarkSwitch,
  DarkTextarea,
  InspectorGroup,
} from "./studio-ui";

const ICON_OPTIONS: { value: BuilderIconName; label: string }[] = [
  { value: "sparkles", label: "Sparkles (Lấp lánh)" },
  { value: "flame", label: "Flame (Nhiệt huyết)" },
  { value: "heart", label: "Heart (Trái tim)" },
  { value: "utensils", label: "Utensils (Ẩm thực)" },
  { value: "bike", label: "Bike (Giao hàng)" },
  { value: "store", label: "Store (Quầy hàng)" },
  { value: "compass", label: "Compass (Khám phá)" },
  { value: "mail", label: "Mail (Email)" },
  { value: "message", label: "Message (Cộng đồng)" },
  { value: "globe", label: "Globe (Web)" },
  { value: "map", label: "Map (Bản đồ)" },
  { value: "star", label: "Star (Ngôi sao)" },
  { value: "zap", label: "Zap (Nhanh)" },
  { value: "award", label: "Award (Chất lượng)" },
];

export function RightInspector({
  activeTab,
  config,
  activePage,
  selectedSectionId,
  selectedElementId,
  breakpoint,
  dispatch,
}: {
  activeTab: RightInspectorTab;
  config: SiteConfig;
  activePage: BuilderPage;
  selectedSectionId: string | null;
  selectedElementId: string | null;
  breakpoint: Breakpoint;
  dispatch: React.Dispatch<EditorAction>;
}) {
  const section = activePage.sections.find((s) => s.id === selectedSectionId) ?? null;
  const element = section?.elements.find((e) => e.id === selectedElementId) ?? null;

  const isGlobal = activeTab === "global" || (!section && !element);
  const bpLabel =
    breakpoint === "mobile" ? "Mobile (390px)" : breakpoint === "tablet" ? "Tablet (768px)" : "Desktop";

  function updateStyle(patch: Partial<StyleProps>) {
    if (element && section) {
      dispatch({ type: "UPDATE_ELEMENT_STYLES", sectionId: section.id, elementId: element.id, patch });
    } else if (section) {
      dispatch({ type: "UPDATE_SECTION_STYLES", sectionId: section.id, patch });
    }
  }

  function renderNativeContentEditor(sec: BuilderSection) {
    const mod = sec.nativeModule;
    if (mod === "trailer") {
      return (
        <InspectorGroup title="Nội dung Trình phát Trailer">
          <MediaPickerField
            label="Nguồn Video"
            value={config.home.trailerSrc}
            mediaKind="video"
            onChange={(trailerSrc) => dispatch({ type: "UPDATE_HOME", patch: { trailerSrc } })}
          />
          <DarkInput
            label="Nhãn nút phát"
            value={config.home.playButtonLabel}
            onChange={(playButtonLabel) =>
              dispatch({ type: "UPDATE_HOME", patch: { playButtonLabel } })
            }
          />
          <DarkInput
            label="Nhãn tạm dừng"
            value={config.home.pauseOverlayLabel}
            onChange={(pauseOverlayLabel) =>
              dispatch({ type: "UPDATE_HOME", patch: { pauseOverlayLabel } })
            }
          />
          <DarkInput
            label="Nhãn phát lại"
            value={config.home.replayOverlayLabel}
            onChange={(replayOverlayLabel) =>
              dispatch({ type: "UPDATE_HOME", patch: { replayOverlayLabel } })
            }
          />
          <DarkRange
            label="Độ trễ hiện player"
            value={config.home.entranceDelayMs}
            min={0}
            max={8000}
            step={250}
            unit="ms"
            onChange={(entranceDelayMs) =>
              dispatch({ type: "UPDATE_HOME", patch: { entranceDelayMs } })
            }
          />
        </InspectorGroup>
      );
    }

    if (mod === "about-hero") {
      return (
        <InspectorGroup title="Nội dung Hero Giới thiệu">
          <DarkInput label="Huy hiệu" value={config.about.heroBadge} onChange={(heroBadge) => dispatch({ type: "UPDATE_ABOUT", patch: { heroBadge } })} />
          <DarkTextarea label="Tiêu đề lớn" value={config.about.heroTitle} rows={2} onChange={(heroTitle) => dispatch({ type: "UPDATE_ABOUT", patch: { heroTitle } })} />
          <DarkTextarea label="Mô tả" value={config.about.heroSubtitle} rows={3} onChange={(heroSubtitle) => dispatch({ type: "UPDATE_ABOUT", patch: { heroSubtitle } })} />
          <DarkInput label="Nút chính" value={config.about.heroPrimaryCtaLabel} onChange={(heroPrimaryCtaLabel) => dispatch({ type: "UPDATE_ABOUT", patch: { heroPrimaryCtaLabel } })} />
          <DarkInput label="Nút phụ" value={config.about.heroSecondaryCtaLabel} onChange={(heroSecondaryCtaLabel) => dispatch({ type: "UPDATE_ABOUT", patch: { heroSecondaryCtaLabel } })} />
        </InspectorGroup>
      );
    }

    if (mod === "about-story") {
      return (
        <InspectorGroup title="Nội dung Our Story">
          <DarkInput label="Tiêu đề" value={config.about.storyTitle} onChange={(storyTitle) => dispatch({ type: "UPDATE_ABOUT", patch: { storyTitle } })} />
          <DarkTextarea label="Đoạn 1" value={config.about.storyParagraph1} onChange={(storyParagraph1) => dispatch({ type: "UPDATE_ABOUT", patch: { storyParagraph1 } })} />
          <DarkTextarea label="Đoạn 2" value={config.about.storyParagraph2} onChange={(storyParagraph2) => dispatch({ type: "UPDATE_ABOUT", patch: { storyParagraph2 } })} />
          <MediaPickerField label="Logo Story" value={config.about.storyLogoSrc} mediaKind="image" onChange={(storyLogoSrc) => dispatch({ type: "UPDATE_ABOUT", patch: { storyLogoSrc } })} />
          <MediaPickerField label="Ảnh nhân vật" value={config.about.storyMascotSrc} mediaKind="image" onChange={(storyMascotSrc) => dispatch({ type: "UPDATE_ABOUT", patch: { storyMascotSrc } })} />
        </InspectorGroup>
      );
    }

    if (mod === "about-values") {
      return (
        <InspectorGroup title="Nội dung Giá trị cốt lõi">
          <DarkInput label="Tiêu đề" value={config.about.valuesTitle} onChange={(valuesTitle) => dispatch({ type: "UPDATE_ABOUT", patch: { valuesTitle } })} />
        </InspectorGroup>
      );
    }

    if (mod === "about-showcase") {
      return (
        <InspectorGroup title="Nội dung Games Showcase">
          <DarkInput label="Tiêu đề" value={config.about.showcaseTitle} onChange={(showcaseTitle) => dispatch({ type: "UPDATE_ABOUT", patch: { showcaseTitle } })} />
          <DarkTextarea label="Mô tả" value={config.about.showcaseDescription} onChange={(showcaseDescription) => dispatch({ type: "UPDATE_ABOUT", patch: { showcaseDescription } })} />
          <MediaPickerField label="Logo Showcase" value={config.about.showcaseLogoSrc} mediaKind="image" onChange={(showcaseLogoSrc) => dispatch({ type: "UPDATE_ABOUT", patch: { showcaseLogoSrc } })} />
        </InspectorGroup>
      );
    }

    if (mod === "about-team") {
      return (
        <InspectorGroup title="Nội dung Đội ngũ">
          <DarkInput label="Tiêu đề" value={config.about.teamTitle} onChange={(teamTitle) => dispatch({ type: "UPDATE_ABOUT", patch: { teamTitle } })} />
          <DarkInput label="Địa điểm" value={config.about.teamLocation} onChange={(teamLocation) => dispatch({ type: "UPDATE_ABOUT", patch: { teamLocation } })} />
          <button
            type="button"
            onClick={() => dispatch({ type: "SET_RIGHT_TAB", tab: "global" })}
            className="w-full cursor-pointer rounded bg-blue-600/20 py-1.5 text-xs font-semibold text-blue-300 hover:bg-blue-600/30"
          >
            Quản lý danh sách thành viên →
          </button>
        </InspectorGroup>
      );
    }

    if (mod === "about-cta") {
      return (
        <InspectorGroup title="Nội dung Contact CTA">
          <DarkInput label="Tiêu đề" value={config.about.ctaTitle} onChange={(ctaTitle) => dispatch({ type: "UPDATE_ABOUT", patch: { ctaTitle } })} />
          <DarkTextarea label="Mô tả" value={config.about.ctaSubtitle} rows={2} onChange={(ctaSubtitle) => dispatch({ type: "UPDATE_ABOUT", patch: { ctaSubtitle } })} />
        </InspectorGroup>
      );
    }

    if (mod === "news-catalog") {
      return (
        <InspectorGroup title="Nội dung Danh sách Tin tức">
          <DarkInput label="Tiêu đề lọc" value={config.news.filterHeading} onChange={(filterHeading) => dispatch({ type: "UPDATE_NEWS", patch: { filterHeading } })} />
          <DarkInput label="Tiêu đề chính" value={config.news.latestHeading} onChange={(latestHeading) => dispatch({ type: "UPDATE_NEWS", patch: { latestHeading } })} />
          <DarkInput label="Placeholder tìm kiếm" value={config.news.searchPlaceholder} onChange={(searchPlaceholder) => dispatch({ type: "UPDATE_NEWS", patch: { searchPlaceholder } })} />
          <button
            type="button"
            onClick={() => dispatch({ type: "SET_RIGHT_TAB", tab: "global" })}
            className="w-full cursor-pointer rounded bg-blue-600/20 py-1.5 text-xs font-semibold text-blue-300 hover:bg-blue-600/30"
          >
            Thêm / sửa bài viết Tin tức →
          </button>
        </InspectorGroup>
      );
    }

    if (mod === "news-newsletter") {
      return (
        <InspectorGroup title="Nội dung Đăng ký nhận tin">
          <DarkInput label="Tiêu đề" value={config.news.newsletterTitle} onChange={(newsletterTitle) => dispatch({ type: "UPDATE_NEWS", patch: { newsletterTitle } })} />
          <DarkTextarea label="Mô tả" value={config.news.newsletterSubtitle} rows={2} onChange={(newsletterSubtitle) => dispatch({ type: "UPDATE_NEWS", patch: { newsletterSubtitle } })} />
          <DarkInput label="Link Discord" value={config.news.discordHref} mono onChange={(discordHref) => dispatch({ type: "UPDATE_NEWS", patch: { discordHref } })} />
          <DarkInput label="Link Facebook" value={config.news.facebookHref} mono onChange={(facebookHref) => dispatch({ type: "UPDATE_NEWS", patch: { facebookHref } })} />
        </InspectorGroup>
      );
    }

    if (mod === "news-footer") {
      return (
        <InspectorGroup title="Nội dung Footer">
          <DarkInput label="Thương hiệu" value={config.news.footerBrand} onChange={(footerBrand) => dispatch({ type: "UPDATE_NEWS", patch: { footerBrand } })} />
          <DarkInput label="Tagline" value={config.news.footerTagline} onChange={(footerTagline) => dispatch({ type: "UPDATE_NEWS", patch: { footerTagline } })} />
          <DarkInput label="Email" value={config.news.footerEmail} onChange={(footerEmail) => dispatch({ type: "UPDATE_NEWS", patch: { footerEmail } })} />
          <DarkInput label="Bản quyền" value={config.news.footerCopyright} onChange={(footerCopyright) => dispatch({ type: "UPDATE_NEWS", patch: { footerCopyright } })} />
        </InspectorGroup>
      );
    }

    return (
      <InspectorGroup title="Nội dung Trang Liên hệ">
        <DarkInput label="Tiêu đề trang" value={config.contact.heading} onChange={(heading) => dispatch({ type: "UPDATE_CONTACT", patch: { heading } })} />
        <DarkTextarea label="Mô tả" value={config.contact.subtitle} rows={2} onChange={(subtitle) => dispatch({ type: "UPDATE_CONTACT", patch: { subtitle } })} />
        <DarkInput label="Giờ hỗ trợ" value={config.contact.supportHours} onChange={(supportHours) => dispatch({ type: "UPDATE_CONTACT", patch: { supportHours } })} />
        <DarkInput label="Nhãn nút gửi Form" value={config.contact.submitLabel} onChange={(submitLabel) => dispatch({ type: "UPDATE_CONTACT", patch: { submitLabel } })} />
      </InspectorGroup>
    );
  }

  function renderElementContentEditor(sec: BuilderSection, el: BuilderElement) {
    const updateEl = (patch: Partial<BuilderElement["content"]>) =>
      dispatch({ type: "UPDATE_ELEMENT_CONTENT", sectionId: sec.id, elementId: el.id, patch });

    return (
      <InspectorGroup title={`Nội dung: ${el.name}`}>
        <DarkInput
          label="Tên hiển thị (Layers)"
          value={el.name}
          onChange={(name) =>
            dispatch({ type: "RENAME_ELEMENT", sectionId: sec.id, elementId: el.id, name })
          }
        />

        {el.type === "heading" && (
          <>
            <DarkTextarea
              label="Nội dung tiêu đề"
              value={el.content.text ?? ""}
              rows={2}
              onChange={(text) => updateEl({ text })}
            />
            <DarkSelect
              label="Thẻ HTML (H1–H4)"
              value={el.content.headingLevel ?? "h2"}
              options={[
                { value: "h1", label: "H1 — Chính" },
                { value: "h2", label: "H2 — Mục lớn" },
                { value: "h3", label: "H3 — Mục phụ" },
                { value: "h4", label: "H4 — Nhỏ" },
              ]}
              onChange={(headingLevel) => updateEl({ headingLevel })}
            />
          </>
        )}

        {(el.type === "text" || el.type === "badge") && (
          <DarkTextarea
            label="Nội dung chữ"
            value={el.content.text ?? ""}
            rows={el.type === "text" ? 4 : 2}
            onChange={(text) => updateEl({ text })}
          />
        )}

        {el.type === "richtext" && (
          <DarkTextarea
            label="Rich Text"
            value={el.content.richText ?? ""}
            rows={5}
            hint="Hỗ trợ **in đậm**, *in nghiêng*, [chữ link](/url). HTML nguy hiểm tự bị lọc."
            onChange={(richText) => updateEl({ richText })}
          />
        )}

        {(el.type === "badge" || el.type === "icon" || el.type === "card") && (
          <DarkSelect
            label="Biểu tượng (Icon)"
            value={el.content.iconName ?? "sparkles"}
            options={ICON_OPTIONS}
            onChange={(iconName) => updateEl({ iconName })}
          />
        )}

        {(el.type === "icon" || el.type === "card") && (
          <DarkInput
            label={el.type === "card" ? "Tiêu đề thẻ" : "Nhãn cạnh icon"}
            value={el.content.text ?? ""}
            onChange={(text) => updateEl({ text })}
          />
        )}

        {el.type === "card" && (
          <DarkTextarea
            label="Mô tả thẻ"
            value={el.content.subtitle ?? ""}
            rows={3}
            onChange={(subtitle) => updateEl({ subtitle })}
          />
        )}

        {(el.type === "button" || el.type === "card") && (
          <>
            <DarkInput
              label="Chữ trên nút"
              value={el.content.buttonLabel ?? ""}
              onChange={(buttonLabel) => updateEl({ buttonLabel })}
            />
            <DarkInput
              label="Liên kết nút (URL)"
              value={el.content.href ?? ""}
              mono
              placeholder="/lien-he hoặc https://..."
              onChange={(href) => updateEl({ href })}
            />
          </>
        )}

        {el.type === "button" && (
          <DarkSelect
            label="Kiểu nút"
            value={el.content.buttonVariant ?? "primary"}
            options={[
              { value: "primary", label: "Chính (Accent CTA)" },
              { value: "secondary", label: "Kem sáng" },
              { value: "glass", label: "Kính xanh" },
            ]}
            onChange={(buttonVariant) => updateEl({ buttonVariant })}
          />
        )}

        {(el.type === "image" || el.type === "media") && (
          <>
            <MediaPickerField
              label={el.type === "media" ? "Nguồn Media" : "Hình ảnh"}
              value={el.content.src ?? ""}
              mediaKind={el.type === "image" ? "image" : el.content.mediaKind ?? "any"}
              onChange={(src) => updateEl({ src })}
            />
            <DarkInput
              label="Mô tả thay thế (Alt)"
              value={el.content.alt ?? ""}
              onChange={(alt) => updateEl({ alt })}
            />
            {el.type === "media" && (
              <DarkSelect
                label="Loại Media"
                value={el.content.mediaKind ?? "video"}
                options={[
                  { value: "video", label: "Video (MP4/WebM)" },
                  { value: "image", label: "Hình ảnh" },
                ]}
                onChange={(mediaKind) => updateEl({ mediaKind })}
              />
            )}
          </>
        )}

        {el.type === "grid" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-zinc-300">
                Các mục trong Lưới ({el.content.items?.length ?? 0})
              </span>
              <button
                type="button"
                onClick={() =>
                  updateEl({
                    items: [
                      ...(el.content.items ?? []),
                      {
                        id: `item-${Date.now().toString(36)}`,
                        title: "Mục mới",
                        description: "Mô tả ngắn gọn.",
                        badge: "Mới",
                        iconName: "star",
                      },
                    ],
                  })
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold text-blue-400 hover:bg-blue-500/15"
              >
                <Plus className="size-3" />
                <span>Thêm ô</span>
              </button>
            </div>
            {(el.content.items ?? []).map((item) => (
              <div
                key={item.id}
                className="space-y-1.5 rounded-lg border border-white/[0.08] bg-[#0b0d12]/70 p-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-zinc-200">{item.title}</span>
                  <button
                    type="button"
                    aria-label="Xóa mục"
                    onClick={() =>
                      updateEl({
                        items: (el.content.items ?? []).filter((i) => i.id !== item.id),
                      })
                    }
                    className="cursor-pointer rounded p-0.5 text-zinc-500 hover:text-red-400"
                  >
                    <Trash2 className="size-3" />
                  </button>
                </div>
                <DarkInput
                  label="Tiêu đề"
                  value={item.title}
                  onChange={(title) =>
                    updateEl({
                      items: (el.content.items ?? []).map((i) =>
                        i.id === item.id ? { ...i, title } : i
                      ),
                    })
                  }
                />
                <DarkTextarea
                  label="Mô tả"
                  value={item.description}
                  rows={2}
                  onChange={(description) =>
                    updateEl({
                      items: (el.content.items ?? []).map((i) =>
                        i.id === item.id ? { ...i, description } : i
                      ),
                    })
                  }
                />
              </div>
            ))}
          </div>
        )}
      </InspectorGroup>
    );
  }

  const targetStyles = element?.styles ?? section?.styles;
  const resolvedStyle = resolveResponsiveStyle(targetStyles, breakpoint);
  const hasOverride = hasBreakpointOverride(targetStyles, breakpoint);

  return (
    <aside className="flex h-72 min-h-0 shrink-0 flex-col overflow-hidden border-t border-white/[0.08] bg-[#14171f] lg:h-full lg:w-[320px] lg:border-t-0 lg:border-l xl:w-[340px]">
      <div className="grid shrink-0 grid-cols-5 border-b border-white/[0.08] bg-[#101319]">
        {[
          { id: "content" as const, label: "Nội dung", Icon: Type },
          { id: "style" as const, label: "Style", Icon: Paintbrush },
          { id: "layout" as const, label: "Layout", Icon: Layout },
          { id: "advanced" as const, label: "Nâng cao", Icon: Sliders },
          { id: "global" as const, label: "Global", Icon: Globe },
        ].map(({ id, label, Icon }) => {
          const active = (isGlobal ? "global" : activeTab) === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => dispatch({ type: "SET_RIGHT_TAB", tab: id })}
              className={`flex cursor-pointer flex-col items-center gap-1 border-b-2 py-2.5 text-[10.5px] font-medium transition-colors ${
                active
                  ? "border-blue-500 bg-white/[0.04] text-white"
                  : "border-transparent text-zinc-500 hover:bg-white/[0.02] hover:text-zinc-300"
              }`}
            >
              <Icon className="size-3.5" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Selected context bar */}
      {!isGlobal && section && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/[0.07] bg-[#101319]/60 px-3 py-1.5">
          <div className="min-w-0">
            <div className="truncate text-[11px] font-semibold text-zinc-200">
              {element ? `${section.name} › ${element.name}` : section.name}
            </div>
            <div className="text-[10px] text-zinc-500">
              Breakpoint: <span className="text-blue-300">{bpLabel}</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {hasOverride && element && (
              <button
                type="button"
                title="Xóa ghi đè màn hình này"
                onClick={() =>
                  dispatch({
                    type: "RESET_ELEMENT_BREAKPOINT",
                    sectionId: section.id,
                    elementId: element.id,
                    breakpoint,
                  })
                }
                className="cursor-pointer rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300 hover:bg-amber-500/25"
              >
                <RotateCcw className="size-3" />
              </button>
            )}
            {element && (
              <>
                <button
                  type="button"
                  title="Nhân bản"
                  onClick={() =>
                    dispatch({
                      type: "DUPLICATE_ELEMENT",
                      sectionId: section.id,
                      elementId: element.id,
                    })
                  }
                  className="cursor-pointer rounded p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <Copy className="size-3" />
                </button>
                <button
                  type="button"
                  title="Xóa phần tử"
                  onClick={() =>
                    dispatch({
                      type: "DELETE_ELEMENT",
                      sectionId: section.id,
                      elementId: element.id,
                    })
                  }
                  className="cursor-pointer rounded p-1 text-zinc-400 hover:bg-red-500/20 hover:text-red-300"
                >
                  <Trash2 className="size-3" />
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto">
        {isGlobal ? (
          <GlobalDesignPanel config={config} dispatch={dispatch} />
        ) : activeTab === "content" && section ? (
          element ? (
            renderElementContentEditor(section, element)
          ) : section.nativeModule ? (
            renderNativeContentEditor(section)
          ) : (
            <InspectorGroup title="Thuộc tính Section">
              <DarkInput
                label="Tên Section"
                value={section.name}
                onChange={(name) =>
                  dispatch({ type: "RENAME_SECTION", sectionId: section.id, name })
                }
              />
              <DarkSwitch
                label={`Hiển thị trên ${bpLabel}`}
                checked={resolvedStyle.visible !== false}
                onChange={(visible) => updateStyle({ visible })}
              />
            </InspectorGroup>
          )
        ) : activeTab === "style" && section ? (
          <div>
            <InspectorGroup title="Màu sắc & Nền" badge={bpLabel}>
              <DarkColorRow
                label="Màu chữ"
                value={resolvedStyle.color ?? ""}
                onChange={(color) => updateStyle({ color })}
                onClear={() => updateStyle({ color: undefined })}
              />
              <DarkColorRow
                label="Màu nền đơn"
                value={resolvedStyle.backgroundColor ?? ""}
                onChange={(backgroundColor) => updateStyle({ backgroundColor })}
                onClear={() => updateStyle({ backgroundColor: undefined })}
              />
              <DarkColorRow
                label="Gradient từ"
                value={resolvedStyle.gradientFrom ?? ""}
                onChange={(gradientFrom) => updateStyle({ gradientFrom })}
                onClear={() => updateStyle({ gradientFrom: undefined, gradientTo: undefined })}
              />
              {resolvedStyle.gradientFrom && (
                <>
                  <DarkColorRow
                    label="Gradient đến"
                    value={resolvedStyle.gradientTo ?? "#2770b4"}
                    onChange={(gradientTo) => updateStyle({ gradientTo })}
                  />
                  <DarkSelect
                    label="Hướng Gradient"
                    value={resolvedStyle.gradientDirection ?? "to-b"}
                    options={[
                      { value: "to-b", label: "Trên xuống dưới" },
                      { value: "to-r", label: "Trái sang phải" },
                      { value: "to-br", label: "Chéo xuống" },
                    ]}
                    onChange={(gradientDirection) => updateStyle({ gradientDirection })}
                  />
                </>
              )}
              <DarkRange
                label="Độ mờ (Opacity)"
                value={resolvedStyle.opacity ?? 1}
                min={0.1}
                max={1}
                step={0.05}
                onChange={(opacity) => updateStyle({ opacity })}
              />
            </InspectorGroup>

            <InspectorGroup title="Typography" badge={bpLabel}>
              <DarkRange
                label="Cỡ chữ"
                value={resolvedStyle.fontSizePx ?? 16}
                min={10}
                max={72}
                unit="px"
                onChange={(fontSizePx) => updateStyle({ fontSizePx })}
              />
              <div className="grid grid-cols-2 gap-2">
                <DarkSelect
                  label="Độ đậm"
                  value={resolvedStyle.fontWeight ?? "600"}
                  options={[
                    { value: "400", label: "Regular (400)" },
                    { value: "500", label: "Medium (500)" },
                    { value: "600", label: "SemiBold (600)" },
                    { value: "700", label: "Bold (700)" },
                    { value: "800", label: "ExtraBold (800)" },
                  ]}
                  onChange={(fontWeight) => updateStyle({ fontWeight })}
                />
                <DarkSelect
                  label="Căn lề chữ"
                  value={resolvedStyle.textAlign ?? "left"}
                  options={[
                    { value: "left", label: "Trái" },
                    { value: "center", label: "Giữa" },
                    { value: "right", label: "Phải" },
                  ]}
                  onChange={(textAlign) => updateStyle({ textAlign })}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <DarkSelect
                  label="Giãn dòng"
                  value={resolvedStyle.lineHeight ?? "normal"}
                  options={[
                    { value: "tight", label: "Khít" },
                    { value: "snug", label: "Gọn" },
                    { value: "normal", label: "Chuẩn" },
                    { value: "relaxed", label: "Thoáng" },
                  ]}
                  onChange={(lineHeight) => updateStyle({ lineHeight })}
                />
                <DarkSelect
                  label="Giãn chữ"
                  value={resolvedStyle.letterSpacing ?? "normal"}
                  options={[
                    { value: "tight", label: "Thu hẹp" },
                    { value: "normal", label: "Mặc định" },
                    { value: "wide", label: "Mở rộng" },
                  ]}
                  onChange={(letterSpacing) => updateStyle({ letterSpacing })}
                />
              </div>
            </InspectorGroup>

            <InspectorGroup title="Viền & Đổ bóng" defaultOpen={false}>
              <DarkRange
                label="Độ dày viền"
                value={resolvedStyle.borderWidth ?? 0}
                min={0}
                max={8}
                unit="px"
                onChange={(borderWidth) => updateStyle({ borderWidth })}
              />
              {(resolvedStyle.borderWidth ?? 0) > 0 && (
                <DarkColorRow
                  label="Màu viền"
                  value={resolvedStyle.borderColor ?? "#4a2511"}
                  onChange={(borderColor) => updateStyle({ borderColor })}
                />
              )}
              <DarkRange
                label="Bo góc"
                value={resolvedStyle.borderRadiusPx ?? 16}
                min={0}
                max={48}
                unit="px"
                onChange={(borderRadiusPx) => updateStyle({ borderRadiusPx })}
              />
              <DarkSelect
                label="Đổ bóng (Shadow)"
                value={resolvedStyle.boxShadow ?? "none"}
                options={[
                  { value: "none", label: "Không bóng" },
                  { value: "sm", label: "Nhẹ (SM)" },
                  { value: "md", label: "Vừa (MD)" },
                  { value: "lg", label: "Lớn (LG)" },
                  { value: "cartoon", label: "Cartoon Viền" },
                ]}
                onChange={(boxShadow) => updateStyle({ boxShadow })}
              />
            </InspectorGroup>
          </div>
        ) : activeTab === "layout" && section ? (
          <div>
            <InspectorGroup title="Kích thước & Căn khoảng" badge={bpLabel}>
              <div className="grid grid-cols-2 gap-2">
                <DarkSelect
                  label="Chiều rộng"
                  value={resolvedStyle.width ?? "auto"}
                  options={[
                    { value: "auto", label: "Tự động" },
                    { value: "full", label: "100% Rộng" },
                    { value: "3/4", label: "75%" },
                    { value: "1/2", label: "50%" },
                    { value: "1/3", label: "33%" },
                  ]}
                  onChange={(width) => updateStyle({ width })}
                />
                <DarkSelect
                  label="Chiều cao"
                  value={resolvedStyle.height ?? "auto"}
                  options={[
                    { value: "auto", label: "Tự động" },
                    { value: "sm", label: "Nhỏ (160px)" },
                    { value: "md", label: "Vừa (280px)" },
                    { value: "lg", label: "Lớn (420px)" },
                  ]}
                  onChange={(height) => updateStyle({ height })}
                />
              </div>
              <DarkRange
                label="Min Height"
                value={resolvedStyle.minHeightPx ?? 0}
                min={0}
                max={700}
                step={20}
                unit="px"
                onChange={(minHeightPx) => updateStyle({ minHeightPx })}
              />
              <DarkRange
                label="Padding Ngang"
                value={resolvedStyle.paddingX ?? 0}
                min={0}
                max={96}
                step={4}
                unit="px"
                onChange={(paddingX) => updateStyle({ paddingX })}
              />
              <DarkRange
                label="Padding Dọc"
                value={resolvedStyle.paddingY ?? 0}
                min={0}
                max={120}
                step={4}
                unit="px"
                onChange={(paddingY) => updateStyle({ paddingY })}
              />
              <DarkRange
                label="Margin Trên"
                value={resolvedStyle.marginTop ?? 0}
                min={-32}
                max={96}
                step={4}
                unit="px"
                onChange={(marginTop) => updateStyle({ marginTop })}
              />
              <DarkRange
                label="Margin Dưới"
                value={resolvedStyle.marginBottom ?? 0}
                min={-32}
                max={96}
                step={4}
                unit="px"
                onChange={(marginBottom) => updateStyle({ marginBottom })}
              />
            </InspectorGroup>

            <InspectorGroup title="Flexbox / Grid & Position" badge={bpLabel}>
              <DarkSelect
                label="Kiểu hiển thị"
                value={resolvedStyle.display ?? "block"}
                options={[
                  { value: "block", label: "Block (Mặc định)" },
                  { value: "flex", label: "Flexbox" },
                  { value: "grid", label: "CSS Grid" },
                ]}
                onChange={(display) => updateStyle({ display })}
              />
              {resolvedStyle.display === "flex" && (
                <DarkSelect
                  label="Hướng Flex"
                  value={resolvedStyle.flexDirection ?? "column"}
                  options={[
                    { value: "column", label: "Dọc (Column)" },
                    { value: "row", label: "Ngang (Row)" },
                  ]}
                  onChange={(flexDirection) => updateStyle({ flexDirection })}
                />
              )}
              {resolvedStyle.display === "grid" && (
                <DarkRange
                  label="Số cột Grid"
                  value={resolvedStyle.gridCols ?? 2}
                  min={1}
                  max={4}
                  onChange={(gridCols) => updateStyle({ gridCols })}
                />
              )}
              <DarkRange
                label="Khoảng cách (Gap)"
                value={resolvedStyle.gap ?? 12}
                min={0}
                max={64}
                step={4}
                unit="px"
                onChange={(gap) => updateStyle({ gap })}
              />
              <div className="grid grid-cols-2 gap-2">
                <DarkSelect
                  label="Align Items"
                  value={resolvedStyle.alignItems ?? "stretch"}
                  options={[
                    { value: "stretch", label: "Stretch" },
                    { value: "start", label: "Start" },
                    { value: "center", label: "Center" },
                    { value: "end", label: "End" },
                  ]}
                  onChange={(alignItems) => updateStyle({ alignItems })}
                />
                <DarkSelect
                  label="Justify"
                  value={resolvedStyle.justifyContent ?? "start"}
                  options={[
                    { value: "start", label: "Start" },
                    { value: "center", label: "Center" },
                    { value: "end", label: "End" },
                    { value: "between", label: "Between" },
                  ]}
                  onChange={(justifyContent) => updateStyle({ justifyContent })}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <DarkSelect
                  label="Position"
                  value={resolvedStyle.position ?? "relative"}
                  options={[
                    { value: "relative", label: "Relative" },
                    { value: "sticky", label: "Sticky" },
                  ]}
                  onChange={(position) => updateStyle({ position })}
                />
                <DarkSelect
                  label="Overflow"
                  value={resolvedStyle.overflow ?? "visible"}
                  options={[
                    { value: "visible", label: "Visible" },
                    { value: "hidden", label: "Hidden" },
                  ]}
                  onChange={(overflow) => updateStyle({ overflow })}
                />
              </div>
            </InspectorGroup>
          </div>
        ) : (
          <InspectorGroup title="Nâng cao, Hiệu ứng & Responsive" badge={bpLabel}>
            <DarkSwitch
              label={`Hiển thị trên ${bpLabel}`}
              checked={resolvedStyle.visible !== false}
              onChange={(visible) => updateStyle({ visible })}
              hint="Ẩn riêng trên màn hình đang chọn mà không ảnh hưởng màn hình khác"
            />
            <DarkInput
              label="Element ID (An toàn HTML)"
              value={resolvedStyle.htmlId ?? ""}
              mono
              placeholder="vd: feature-section"
              onChange={(htmlId) => updateStyle({ htmlId })}
            />
            <DarkInput
              label="CSS Utility Classes (Đã lọc bảo mật)"
              value={resolvedStyle.className ?? ""}
              mono
              placeholder="vd: max-w-4xl mx-auto"
              onChange={(className) => updateStyle({ className })}
            />
            <DarkRange
              label="Z-Index"
              value={resolvedStyle.zIndex ?? 10}
              min={0}
              max={60}
              onChange={(zIndex) => updateStyle({ zIndex })}
            />
            <DarkSelect
              label="Hiệu ứng xuất hiện (Animation)"
              value={resolvedStyle.animation ?? "none"}
              options={[
                { value: "none", label: "Không hiệu ứng" },
                { value: "fade-in", label: "Hiện dần (Fade In)" },
                { value: "slide-up", label: "Trượt lên (Slide Up)" },
                { value: "pop", label: "Phóng nhẹ (Pop)" },
              ]}
              onChange={(animation) => updateStyle({ animation })}
            />
            <DarkRange
              label="Thời gian Transition"
              value={resolvedStyle.transitionMs ?? 200}
              min={0}
              max={1000}
              step={50}
              unit="ms"
              onChange={(transitionMs) => updateStyle({ transitionMs })}
            />
          </InspectorGroup>
        )}
      </div>
    </aside>
  );
}
