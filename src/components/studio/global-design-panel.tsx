"use client";

import { Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { MediaPickerField } from "@/components/studio/media-picker-field";
import type { EditorAction } from "@/lib/editor/editor-store";
import type { NewsArticle, NewsCategory, SiteConfig, ThemeConfig } from "@/lib/site-config-schema";
import {
  DarkColorRow,
  DarkInput,
  DarkRange,
  DarkSelect,
  DarkSwitch,
  DarkTextarea,
  InspectorGroup,
} from "./studio-ui";

const THEME_PRESETS: { name: string; dots: [string, string, string]; patch: Partial<ThemeConfig> }[] = [
  {
    name: "Bầu trời Xanh (Mặc định)",
    dots: ["#0e4990", "#2770b4", "#fde68a"],
    patch: {
      skyFrom: "#0e4990",
      skyVia: "#2770b4",
      skyTo: "#8ac0dc",
      accentColor: "#fde68a",
      cardBg: "#fff8eb",
      cardInk: "#4a2511",
      mutedInk: "#6b4423",
      ctaBg: "#f59e0b",
      colorMode: "light",
    },
  },
  {
    name: "Hoàng hôn Phố Đêm",
    dots: ["#1e1b4b", "#6d28d9", "#fb923c"],
    patch: {
      skyFrom: "#1e1b4b",
      skyVia: "#6d28d9",
      skyTo: "#f97316",
      accentColor: "#fed7aa",
      cardBg: "#fff7ed",
      cardInk: "#431407",
      mutedInk: "#7c2d12",
      ctaBg: "#fb923c",
      colorMode: "light",
    },
  },
  {
    name: "Đêm Midnight Indigo",
    dots: ["#090d16", "#1e293b", "#38bdf8"],
    patch: {
      skyFrom: "#090d16",
      skyVia: "#0f172a",
      skyTo: "#1e3a8a",
      accentColor: "#38bdf8",
      cardBg: "#1e293b",
      cardInk: "#f8fafc",
      mutedInk: "#cbd5e1",
      ctaBg: "#38bdf8",
      colorMode: "dark",
    },
  },
];

export function GlobalDesignPanel({
  config,
  dispatch,
}: {
  config: SiteConfig;
  dispatch: React.Dispatch<EditorAction>;
}) {
  const { theme, header, news, about } = config;
  const [collectionTab, setCollectionTab] = useState<"articles" | "team">("articles");
  const [editingArticleId, setEditingArticleId] = useState<string | null>(
    news.articles[0]?.id ?? null
  );

  function setTheme(patch: Partial<ThemeConfig>) {
    dispatch({ type: "UPDATE_THEME", patch });
  }

  function addArticle() {
    const id = `news-${Date.now().toString(36)}`;
    const nextArticle: NewsArticle = {
      id,
      title: "Bài viết mới từ Studio",
      summary: "Tóm tắt ngắn gọn về tin tức mới của Flavour Street.",
      content: "Nội dung chi tiết được biên tập từ Studio Pro.",
      category: "Thông báo",
      date: "08/12/2026",
      published: true,
    };
    dispatch({
      type: "UPDATE_NEWS",
      patch: { articles: [nextArticle, ...news.articles] },
    });
    setEditingArticleId(id);
  }

  function updateArticle(id: string, patch: Partial<NewsArticle>) {
    dispatch({
      type: "UPDATE_NEWS",
      patch: {
        articles: news.articles.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      },
    });
  }

  return (
    <div>
      <InspectorGroup title="Chế độ & Bộ màu Preset">
        <div className="grid grid-cols-2 gap-1.5">
          {(["light", "dark"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setTheme({ colorMode: mode })}
              className={`h-8 cursor-pointer rounded-md border text-xs font-medium transition-colors ${
                theme.colorMode === mode
                  ? "border-blue-500 bg-blue-500/15 text-white"
                  : "border-white/10 bg-[#0b0d12] text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {mode === "light" ? "☀️ Sáng (Warm)" : "🌙 Tối (Night)"}
            </button>
          ))}
        </div>

        <div className="space-y-1.5 pt-1">
          {THEME_PRESETS.map((preset) => {
            const active =
              theme.skyFrom === preset.patch.skyFrom && theme.skyTo === preset.patch.skyTo;
            return (
              <button
                key={preset.name}
                type="button"
                onClick={() => setTheme(preset.patch)}
                className={`flex w-full cursor-pointer items-center justify-between rounded-lg border px-2.5 py-2 text-xs font-medium ${
                  active
                    ? "border-blue-500 bg-blue-500/12 text-white"
                    : "border-white/[0.08] bg-[#0b0d12]/70 text-zinc-300 hover:border-white/20"
                }`}
              >
                <span>{preset.name}</span>
                <span className="flex items-center -space-x-1">
                  {preset.dots.map((dot, idx) => (
                    <span
                      key={idx}
                      style={{ backgroundColor: dot }}
                      className="size-3.5 rounded-full border border-[#14171f]"
                    />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </InspectorGroup>

      <InspectorGroup title="Design Tokens — Màu sắc">
        <DarkColorRow label="Nền trời trên" value={theme.skyFrom} onChange={(skyFrom) => setTheme({ skyFrom })} />
        <DarkColorRow label="Nền trời giữa" value={theme.skyVia} onChange={(skyVia) => setTheme({ skyVia })} />
        <DarkColorRow label="Nền trời dưới" value={theme.skyTo} onChange={(skyTo) => setTheme({ skyTo })} />
        <DarkColorRow label="Màu nhấn Accent" value={theme.accentColor} onChange={(accentColor) => setTheme({ accentColor })} />
        <DarkColorRow label="Nền thẻ (Surface)" value={theme.cardBg} onChange={(cardBg) => setTheme({ cardBg })} />
        <DarkColorRow label="Chữ chính & Viền" value={theme.cardInk} onChange={(cardInk) => setTheme({ cardInk })} />
        <DarkColorRow label="Chữ phụ" value={theme.mutedInk} onChange={(mutedInk) => setTheme({ mutedInk })} />
        <DarkColorRow label="Nút CTA chính" value={theme.ctaBg} onChange={(ctaBg) => setTheme({ ctaBg })} />
      </InspectorGroup>

      <InspectorGroup title="Typography, Layout & Presets" defaultOpen={false}>
        <DarkSelect
          label="Font chữ toàn trang"
          value={theme.fontFamily}
          options={[
            { value: "boris", label: "DFVN Boris (Hoạt họa gốc)" },
            { value: "sans", label: "System Sans (Hiện đại)" },
            { value: "mono", label: "Geist Mono (Kỹ thuật)" },
          ]}
          onChange={(fontFamily) => setTheme({ fontFamily })}
        />
        <DarkRange
          label="Tỷ lệ cỡ chữ"
          value={theme.fontSizeScale}
          min={0.85}
          max={1.25}
          step={0.05}
          unit="x"
          onChange={(fontSizeScale) => setTheme({ fontSizeScale })}
        />
        <DarkRange
          label="Tỷ lệ khoảng cách (Spacing)"
          value={theme.spacingScale}
          min={0.8}
          max={1.3}
          step={0.05}
          unit="x"
          onChange={(spacingScale) => setTheme({ spacingScale })}
        />
        <DarkRange
          label="Độ rộng Container"
          value={theme.containerWidthPx}
          min={900}
          max={1440}
          step={16}
          unit="px"
          onChange={(containerWidthPx) => setTheme({ containerWidthPx })}
        />
        <DarkRange
          label="Bo góc mặc định"
          value={theme.cardRadiusPx}
          min={8}
          max={36}
          unit="px"
          onChange={(cardRadiusPx) => setTheme({ cardRadiusPx })}
        />
        <div className="grid grid-cols-2 gap-2">
          <DarkSelect
            label="Kiểu đổ bóng"
            value={theme.shadowPreset}
            options={[
              { value: "cartoon", label: "Cartoon Viền dày" },
              { value: "soft", label: "Bóng mềm hiện đại" },
              { value: "flat", label: "Phẳng (Flat)" },
            ]}
            onChange={(shadowPreset) => setTheme({ shadowPreset })}
          />
          <DarkSelect
            label="Kiểu nút bấm"
            value={theme.buttonPreset}
            options={[
              { value: "pill-cartoon", label: "Pill Cartoon" },
              { value: "rounded-solid", label: "Bo góc đặc" },
              { value: "outline", label: "Viền trong suốt" },
            ]}
            onChange={(buttonPreset) => setTheme({ buttonPreset })}
          />
        </div>
        <DarkSelect
          label="Bo góc Preset"
          value={theme.radiusPreset}
          options={[
            { value: "rounded", label: "Chuẩn (Custom px)" },
            { value: "pill", label: "Bo tròn lớn (Pill)" },
            { value: "sharp", label: "Vuông nhẹ (6px)" },
          ]}
          onChange={(radiusPreset) => setTheme({ radiusPreset })}
        />
      </InspectorGroup>

      <InspectorGroup title="Hiệu ứng trang" defaultOpen={false}>
        <DarkSwitch
          label="Màn hình chờ Shipper"
          checked={theme.showLoadingScreen}
          onChange={(showLoadingScreen) => setTheme({ showLoadingScreen })}
        />
        <DarkSwitch
          label="Máy bay giấy lượn vòng"
          checked={theme.showPaperPlane}
          onChange={(showPaperPlane) => setTheme({ showPaperPlane })}
        />
        <DarkSwitch
          label="Bụi cây góc màn hình"
          checked={theme.showCornerBushes}
          onChange={(showCornerBushes) => setTheme({ showCornerBushes })}
        />
      </InspectorGroup>

      <InspectorGroup title="Header & Menu điều hướng" defaultOpen={false}>
        <MediaPickerField
          label="Logo Header"
          value={header.logoSrc}
          mediaKind="image"
          onChange={(logoSrc) => dispatch({ type: "UPDATE_HEADER", patch: { logoSrc } })}
        />
        <DarkInput
          label="Nhãn nút Tải xuống"
          value={header.downloadLabel}
          onChange={(downloadLabel) =>
            dispatch({ type: "UPDATE_HEADER", patch: { downloadLabel } })
          }
        />
        <DarkInput
          label="Link nút Tải xuống"
          value={header.downloadHref}
          mono
          onChange={(downloadHref) =>
            dispatch({ type: "UPDATE_HEADER", patch: { downloadHref } })
          }
        />
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-zinc-400">Liên kết Menu</span>
            <button
              type="button"
              onClick={() =>
                dispatch({
                  type: "UPDATE_HEADER",
                  patch: {
                    navLinks: [
                      ...header.navLinks,
                      {
                        id: `nav-${Date.now().toString(36)}`,
                        label: "Trang mới",
                        href: "/trang-moi",
                        visible: true,
                      },
                    ],
                  },
                })
              }
              className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[10.5px] font-semibold text-blue-400 hover:bg-blue-500/15"
            >
              <Plus className="size-3" />
              <span>Thêm link</span>
            </button>
          </div>
          {header.navLinks.map((link) => (
            <div key={link.id} className="flex items-center gap-1">
              <input
                type="text"
                value={link.label}
                aria-label={`Tên link ${link.label}`}
                onChange={(e) =>
                  dispatch({
                    type: "UPDATE_HEADER",
                    patch: {
                      navLinks: header.navLinks.map((n) =>
                        n.id === link.id ? { ...n, label: e.currentTarget.value } : n
                      ),
                    },
                  })
                }
                className="h-7 flex-1 rounded border border-white/10 bg-[#0b0d12] px-2 text-xs text-zinc-100"
              />
              <input
                type="text"
                value={link.href}
                aria-label={`Href ${link.label}`}
                onChange={(e) =>
                  dispatch({
                    type: "UPDATE_HEADER",
                    patch: {
                      navLinks: header.navLinks.map((n) =>
                        n.id === link.id ? { ...n, href: e.currentTarget.value } : n
                      ),
                    },
                  })
                }
                className="h-7 w-20 rounded border border-white/10 bg-[#0b0d12] px-1.5 font-mono text-[10.5px] text-zinc-300"
              />
              <button
                type="button"
                aria-label={link.visible ? "Ẩn" : "Hiện"}
                onClick={() =>
                  dispatch({
                    type: "UPDATE_HEADER",
                    patch: {
                      navLinks: header.navLinks.map((n) =>
                        n.id === link.id ? { ...n, visible: !n.visible } : n
                      ),
                    },
                  })
                }
                className={`cursor-pointer rounded p-1 ${
                  link.visible ? "text-emerald-400" : "text-zinc-600"
                }`}
              >
                {link.visible ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
              </button>
            </div>
          ))}
        </div>
      </InspectorGroup>

      <InspectorGroup title="Dữ liệu Tin tức & Đội ngũ" defaultOpen={false}>
        <div className="grid grid-cols-2 gap-1 rounded-md bg-[#0b0d12] p-1">
          <button
            type="button"
            onClick={() => setCollectionTab("articles")}
            className={`cursor-pointer rounded py-1 text-[11px] font-semibold ${
              collectionTab === "articles" ? "bg-[#1f2430] text-white" : "text-zinc-400"
            }`}
          >
            Tin tức ({news.articles.length})
          </button>
          <button
            type="button"
            onClick={() => setCollectionTab("team")}
            className={`cursor-pointer rounded py-1 text-[11px] font-semibold ${
              collectionTab === "team" ? "bg-[#1f2430] text-white" : "text-zinc-400"
            }`}
          >
            Đội ngũ ({about.teamMembers.length})
          </button>
        </div>

        {collectionTab === "articles" ? (
          <div className="space-y-2">
            <button
              type="button"
              onClick={addArticle}
              className="flex h-8 w-full cursor-pointer items-center justify-center gap-1 rounded border border-dashed border-blue-500/50 bg-blue-500/10 text-xs font-semibold text-blue-300 hover:bg-blue-500/20"
            >
              <Plus className="size-3.5" />
              <span>Thêm bài viết</span>
            </button>
            {news.articles.map((art) => {
              const open = editingArticleId === art.id;
              return (
                <div
                  key={art.id}
                  className="rounded-lg border border-white/[0.08] bg-[#0b0d12]/70"
                >
                  <div className="flex items-center justify-between gap-1 px-2.5 py-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingArticleId(open ? null : art.id)}
                      className="min-w-0 flex-1 cursor-pointer truncate text-left text-xs font-medium text-zinc-200"
                    >
                      {art.title}
                    </button>
                    <button
                      type="button"
                      aria-label="Xóa bài viết"
                      onClick={() =>
                        dispatch({
                          type: "UPDATE_NEWS",
                          patch: {
                            articles: news.articles.filter((a) => a.id !== art.id),
                          },
                        })
                      }
                      className="cursor-pointer rounded p-1 text-zinc-500 hover:text-red-400"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  </div>
                  {open && (
                    <div className="space-y-2 border-t border-white/[0.06] p-2">
                      <DarkInput
                        label="Tiêu đề"
                        value={art.title}
                        onChange={(title) => updateArticle(art.id, { title })}
                      />
                      <DarkSelect
                        label="Chuyên mục"
                        value={art.category}
                        options={[
                          { value: "Thông báo", label: "Thông báo" },
                          { value: "Devlog", label: "Devlog" },
                          { value: "Cập nhật", label: "Cập nhật" },
                        ]}
                        onChange={(category: NewsCategory) => updateArticle(art.id, { category })}
                      />
                      <DarkTextarea
                        label="Tóm tắt"
                        value={art.summary}
                        rows={2}
                        onChange={(summary) => updateArticle(art.id, { summary })}
                      />
                      <DarkTextarea
                        label="Nội dung"
                        value={art.content}
                        rows={3}
                        onChange={(content) => updateArticle(art.id, { content })}
                      />
                      <DarkSwitch
                        label="Hiển thị bài viết"
                        checked={art.published}
                        onChange={(published) => updateArticle(art.id, { published })}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() =>
                dispatch({
                  type: "UPDATE_ABOUT",
                  patch: {
                    teamMembers: [
                      ...about.teamMembers,
                      {
                        id: `member-${Date.now().toString(36)}`,
                        name: "Thành viên mới",
                        role: "Developer",
                        bio: "Phát triển trải nghiệm Flavour Street.",
                        initials: "TV",
                        icon: "code",
                      },
                    ],
                  },
                })
              }
              className="flex h-8 w-full cursor-pointer items-center justify-center gap-1 rounded border border-dashed border-blue-500/50 bg-blue-500/10 text-xs font-semibold text-blue-300"
            >
              <Plus className="size-3.5" />
              <span>Thêm thành viên</span>
            </button>
            {about.teamMembers.map((m) => (
              <div
                key={m.id}
                className="space-y-2 rounded-lg border border-white/[0.08] bg-[#0b0d12]/70 p-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-200">{m.name}</span>
                  <button
                    type="button"
                    aria-label="Xóa thành viên"
                    onClick={() =>
                      dispatch({
                        type: "UPDATE_ABOUT",
                        patch: {
                          teamMembers: about.teamMembers.filter((x) => x.id !== m.id),
                        },
                      })
                    }
                    className="cursor-pointer rounded p-1 text-zinc-500 hover:text-red-400"
                  >
                    <Trash2 className="size-3" />
                  </button>
                </div>
                <DarkInput
                  label="Họ tên"
                  value={m.name}
                  onChange={(name) =>
                    dispatch({
                      type: "UPDATE_ABOUT",
                      patch: {
                        teamMembers: about.teamMembers.map((x) =>
                          x.id === m.id ? { ...x, name } : x
                        ),
                      },
                    })
                  }
                />
                <DarkInput
                  label="Vai trò"
                  value={m.role}
                  onChange={(role) =>
                    dispatch({
                      type: "UPDATE_ABOUT",
                      patch: {
                        teamMembers: about.teamMembers.map((x) =>
                          x.id === m.id ? { ...x, role } : x
                        ),
                      },
                    })
                  }
                />
                <DarkTextarea
                  label="Giới thiệu"
                  value={m.bio}
                  rows={2}
                  onChange={(bio) =>
                    dispatch({
                      type: "UPDATE_ABOUT",
                      patch: {
                        teamMembers: about.teamMembers.map((x) =>
                          x.id === m.id ? { ...x, bio } : x
                        ),
                      },
                    })
                  }
                />
              </div>
            ))}
          </div>
        )}
      </InspectorGroup>
    </div>
  );
}
