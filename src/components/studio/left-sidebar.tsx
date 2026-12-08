"use client";

import {
  ArrowDown,
  ArrowUp,
  Blocks,
  Bookmark,
  ChevronDown,
  ChevronRight,
  ClipboardPaste,
  Copy,
  Eye,
  EyeOff,
  FilePlus2,
  Files,
  Layers,
  LayoutTemplate,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { createElementPreset, createSectionPreset } from "@/lib/builder-presets";
import type {
  Breakpoint,
  BuilderPage,
  BuilderSection,
  BuilderTemplateDTO,
  ElementType,
  ReusableBlockDTO,
  SectionPresetType,
} from "@/lib/builder-schema";
import type { EditorAction, LeftSidebarTab } from "@/lib/editor/editor-store";
import { isVisibleAtBreakpoint } from "@/lib/responsive-style";
import type { AuthActor } from "@/lib/security";
import { CustomDarkSelect } from "./studio-ui";

const SECTION_BLOCKS: { preset: SectionPresetType; label: string; desc: string }[] = [
  { preset: "hero", label: "Hero Banner", desc: "Tiêu đề lớn, huy hiệu & CTA" },
  { preset: "services", label: "Services / Lưới 3 cột", desc: "Tính năng hoặc dịch vụ" },
  { preset: "about", label: "About Us", desc: "Câu chuyện giới thiệu" },
  { preset: "portfolio", label: "Portfolio / Bản đồ", desc: "Trưng bày sản phẩm" },
  { preset: "projects", label: "Projects", desc: "Danh sách dự án" },
  { preset: "news", label: "News Highlight", desc: "Điểm tin nổi bật" },
  { preset: "testimonials", label: "Testimonials", desc: "Cảm nhận người chơi" },
  { preset: "team", label: "Team Grid", desc: "Giới thiệu thành viên" },
  { preset: "contact", label: "Contact Card", desc: "Thẻ mời liên hệ" },
  { preset: "cta", label: "Call To Action", desc: "Hộp kêu gọi hành động" },
  { preset: "footer", label: "Footer", desc: "Chân trang đầy đủ" },
  { preset: "custom", label: "Khối trống (Custom)", desc: "Tự do thêm element" },
];

const ATOMIC_ELEMENTS: { type: ElementType; label: string }[] = [
  { type: "heading", label: "Heading (Tiêu đề)" },
  { type: "text", label: "Text (Đoạn văn)" },
  { type: "richtext", label: "Rich Text" },
  { type: "button", label: "Button CTA" },
  { type: "badge", label: "Badge (Nhãn)" },
  { type: "image", label: "Image (Hình ảnh)" },
  { type: "media", label: "Video / Media" },
  { type: "card", label: "Cartoon Card" },
  { type: "grid", label: "Multi Grid" },
  { type: "icon", label: "Icon Box" },
  { type: "divider", label: "Divider" },
];

export function LeftSidebar({
  activeTab,
  pages,
  activePage,
  selectedSectionId,
  selectedElementId,
  copiedSection,
  breakpoint,
  templates,
  reusableBlocks,
  actor,
  dispatch,
  onPreviewTemplate,
  onSaveTemplateFromPage,
  onDeleteTemplate,
  onDeleteReusableBlock,
}: {
  activeTab: LeftSidebarTab;
  pages: BuilderPage[];
  activePage: BuilderPage;
  selectedSectionId: string | null;
  selectedElementId: string | null;
  copiedSection: BuilderSection | null;
  breakpoint: Breakpoint;
  templates: BuilderTemplateDTO[];
  reusableBlocks: ReusableBlockDTO[];
  actor: AuthActor;
  dispatch: React.Dispatch<EditorAction>;
  onPreviewTemplate: (tpl: BuilderTemplateDTO) => void;
  onSaveTemplateFromPage: (name: string, category: string) => Promise<void>;
  onDeleteTemplate: (id: string) => Promise<void>;
  onDeleteReusableBlock: (id: string) => Promise<void>;
}) {
  const [newPageTitle, setNewPageTitle] = useState("");
  const [newPageSlug, setNewPageSlug] = useState("");
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [renameSlugDraft, setRenameSlugDraft] = useState("");
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
  const [tplName, setTplName] = useState("");
  const [tplCategory, setTplCategory] = useState("Landing");
  const [savingTpl, setSavingTpl] = useState(false);

  const selectedSec = activePage.sections.find((s) => s.id === selectedSectionId);

  function handleCreatePage(e: React.FormEvent) {
    e.preventDefault();
    if (!newPageTitle.trim()) return;
    dispatch({
      type: "CREATE_PAGE",
      title: newPageTitle.trim(),
      slug: newPageSlug.trim() || `/${newPageTitle.trim()}`,
      ownerId: actor.userId,
    });
    setNewPageTitle("");
    setNewPageSlug("");
  }

  async function handleSaveTemplate(e: React.FormEvent) {
    e.preventDefault();
    if (!tplName.trim() || activePage.sections.length === 0) return;
    setSavingTpl(true);
    try {
      await onSaveTemplateFromPage(tplName.trim(), tplCategory);
      setTplName("");
    } finally {
      setSavingTpl(false);
    }
  }

  return (
    <aside className="flex h-72 min-h-0 shrink-0 flex-col overflow-hidden border-b border-white/[0.08] bg-[#14171f] lg:h-full lg:w-[290px] lg:border-r lg:border-b-0 xl:w-[310px]">
      <div className="grid shrink-0 grid-cols-4 border-b border-white/[0.08] bg-[#101319]">
        {[
          { id: "pages" as const, label: "Pages", Icon: Files },
          { id: "layers" as const, label: "Layers", Icon: Layers },
          { id: "components" as const, label: "Blocks", Icon: Blocks },
          { id: "templates" as const, label: "Mẫu", Icon: LayoutTemplate },
        ].map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => dispatch({ type: "SET_LEFT_TAB", tab: id })}
              className={`flex cursor-pointer flex-col items-center gap-1 border-b-2 py-2.5 text-[11px] font-medium transition-colors ${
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

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {/* TAB 1: PAGES */}
        {activeTab === "pages" && (
          <div className="space-y-3">
            <form
              onSubmit={handleCreatePage}
              className="space-y-2 rounded-lg border border-white/[0.08] bg-[#0b0d12]/70 p-2.5"
            >
              <div className="text-[11px] font-semibold text-zinc-300 uppercase">Tạo trang mới</div>
              <input
                aria-label="Tên trang mới"
                type="text"
                value={newPageTitle}
                onChange={(e) => setNewPageTitle(e.currentTarget.value)}
                placeholder="VD: Sự kiện mùa hè"
                className="h-8 w-full rounded border border-white/10 bg-[#14171f] px-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-blue-500 focus:outline-none"
              />
              <div className="flex gap-1.5">
                <input
                  aria-label="Đường dẫn trang mới"
                  type="text"
                  value={newPageSlug}
                  onChange={(e) => setNewPageSlug(e.currentTarget.value)}
                  placeholder="/su-kien"
                  className="h-8 flex-1 rounded border border-white/10 bg-[#14171f] px-2 font-mono text-[11px] text-zinc-200 placeholder:text-zinc-600 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded bg-blue-600 px-2.5 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  <FilePlus2 className="size-3.5" />
                  <span>Tạo</span>
                </button>
              </div>
            </form>

            <div className="space-y-1.5">
              {pages.map((p) => {
                const isActive = p.id === activePage.id;
                const isEditing = editingPageId === p.id;
                return (
                  <div
                    key={p.id}
                    className={`rounded-lg border p-2 transition-colors ${
                      isActive
                        ? "border-blue-500/60 bg-blue-500/12"
                        : "border-white/[0.07] bg-[#0b0d12]/60 hover:border-white/15"
                    }`}
                  >
                    {isEditing ? (
                      <div className="space-y-1.5">
                        <input
                          type="text"
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.currentTarget.value)}
                          className="h-7 w-full rounded border border-white/15 bg-[#14171f] px-2 text-xs text-white"
                        />
                        {!p.isSystem && (
                          <input
                            type="text"
                            value={renameSlugDraft}
                            onChange={(e) => setRenameSlugDraft(e.currentTarget.value)}
                            className="h-7 w-full rounded border border-white/15 bg-[#14171f] px-2 font-mono text-[11px] text-zinc-300"
                          />
                        )}
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingPageId(null)}
                            className="cursor-pointer rounded px-2 py-0.5 text-[11px] text-zinc-400 hover:bg-white/10"
                          >
                            Hủy
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              dispatch({
                                type: "RENAME_PAGE",
                                pageId: p.id,
                                title: renameDraft,
                                slug: p.isSystem ? undefined : renameSlugDraft,
                              });
                              setEditingPageId(null);
                            }}
                            className="cursor-pointer rounded bg-blue-600 px-2 py-0.5 text-[11px] font-semibold text-white"
                          >
                            Lưu
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => dispatch({ type: "SELECT_PAGE", pageId: p.id })}
                          className="min-w-0 flex-1 cursor-pointer text-left"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-xs font-semibold text-white">
                              {p.title}
                            </span>
                            {p.isSystem && (
                              <span className="rounded bg-white/10 px-1 py-0.5 text-[9.5px] text-zinc-400">
                                Chính
                              </span>
                            )}
                          </div>
                          <div className="truncate font-mono text-[10.5px] text-zinc-500">
                            {p.slug} • {p.sections.length} khối
                          </div>
                        </button>
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            title="Đổi tên / sửa đường dẫn"
                            onClick={() => {
                              setEditingPageId(p.id);
                              setRenameDraft(p.title);
                              setRenameSlugDraft(p.slug);
                            }}
                            className="cursor-pointer rounded p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                          >
                            <Pencil className="size-3" />
                          </button>
                          <button
                            type="button"
                            title="Nhân bản trang"
                            onClick={() =>
                              dispatch({
                                type: "DUPLICATE_PAGE",
                                pageId: p.id,
                                ownerId: actor.userId,
                              })
                            }
                            className="cursor-pointer rounded p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                          >
                            <Copy className="size-3" />
                          </button>
                          {!p.isSystem && (
                            <button
                              type="button"
                              title="Xóa trang"
                              onClick={() => dispatch({ type: "DELETE_PAGE", pageId: p.id })}
                              className="cursor-pointer rounded p-1 text-zinc-400 hover:bg-red-500/20 hover:text-red-300"
                            >
                              <Trash2 className="size-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: LAYERS / NAVIGATOR */}
        {activeTab === "layers" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-zinc-400 uppercase">
                Cây cấu trúc ({activePage.title})
              </span>
              {copiedSection && (
                <button
                  type="button"
                  onClick={() =>
                    dispatch({ type: "PASTE_SECTION", afterSectionId: selectedSectionId })
                  }
                  className="inline-flex cursor-pointer items-center gap-1 rounded bg-sky-500/15 px-2 py-0.5 text-[10.5px] font-semibold text-sky-300 hover:bg-sky-500/25"
                >
                  <ClipboardPaste className="size-3" />
                  <span>Dán khối</span>
                </button>
              )}
            </div>

            {activePage.sections.length === 0 ? (
              <p className="rounded-lg border border-white/[0.06] bg-[#0b0d12]/60 p-4 text-center text-xs text-zinc-500">
                Chưa có section nào. Mở tab Blocks để thêm.
              </p>
            ) : (
              <div className="space-y-1.5">
                {activePage.sections.map((sec, idx) => {
                  const secSelected = selectedSectionId === sec.id && !selectedElementId;
                  const collapsed = collapsedSections[sec.id] ?? false;
                  const visible = isVisibleAtBreakpoint(sec.styles, breakpoint);

                  return (
                    <div
                      key={sec.id}
                      className={`rounded-lg border ${
                        secSelected
                          ? "border-amber-400/60 bg-amber-500/10"
                          : "border-white/[0.07] bg-[#0b0d12]/60"
                      }`}
                    >
                      <div className="flex items-center gap-1 px-2 py-1.5">
                        <button
                          type="button"
                          aria-label="Mở rộng / thu gọn"
                          onClick={() =>
                            setCollapsedSections((prev) => ({
                              ...prev,
                              [sec.id]: !collapsed,
                            }))
                          }
                          className="cursor-pointer rounded p-0.5 text-zinc-500 hover:text-zinc-200"
                        >
                          {collapsed || sec.elements.length === 0 ? (
                            <ChevronRight className="size-3" />
                          ) : (
                            <ChevronDown className="size-3" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => dispatch({ type: "SELECT_SECTION", sectionId: sec.id })}
                          className={`min-w-0 flex-1 cursor-pointer truncate text-left text-xs font-medium ${
                            visible ? "text-zinc-200" : "text-zinc-500 line-through"
                          }`}
                        >
                          {sec.name}
                        </button>

                        <button
                          type="button"
                          aria-label="Lên trên"
                          disabled={idx === 0}
                          onClick={() =>
                            dispatch({ type: "REORDER_SECTION", sectionId: sec.id, delta: -1 })
                          }
                          className="cursor-pointer rounded p-0.5 text-zinc-500 hover:text-white disabled:opacity-25"
                        >
                          <ArrowUp className="size-3" />
                        </button>
                        <button
                          type="button"
                          aria-label="Xuống dưới"
                          disabled={idx === activePage.sections.length - 1}
                          onClick={() =>
                            dispatch({ type: "REORDER_SECTION", sectionId: sec.id, delta: 1 })
                          }
                          className="cursor-pointer rounded p-0.5 text-zinc-500 hover:text-white disabled:opacity-25"
                        >
                          <ArrowDown className="size-3" />
                        </button>
                        <button
                          type="button"
                          aria-label="Ẩn/Hiện"
                          onClick={() =>
                            dispatch({
                              type: "UPDATE_SECTION_STYLES",
                              sectionId: sec.id,
                              patch: { visible: !visible },
                            })
                          }
                          className={`cursor-pointer rounded p-0.5 ${
                            visible ? "text-emerald-400" : "text-zinc-600"
                          }`}
                        >
                          {visible ? <Eye className="size-3" /> : <EyeOff className="size-3" />}
                        </button>
                        {!sec.nativeModule && (
                          <button
                            type="button"
                            aria-label="Xóa section"
                            onClick={() => dispatch({ type: "DELETE_SECTION", sectionId: sec.id })}
                            className="cursor-pointer rounded p-0.5 text-zinc-500 hover:text-red-400"
                          >
                            <Trash2 className="size-3" />
                          </button>
                        )}
                      </div>

                      {!collapsed && sec.elements.length > 0 && (
                        <div className="space-y-0.5 border-t border-white/[0.05] px-2 py-1.5 pl-6">
                          {sec.elements.map((el) => {
                            const elSel =
                              selectedSectionId === sec.id && selectedElementId === el.id;
                            const elVis = isVisibleAtBreakpoint(el.styles, breakpoint);
                            return (
                              <div
                                key={el.id}
                                className={`flex items-center justify-between gap-1 rounded px-1.5 py-1 ${
                                  elSel ? "bg-blue-600/25 text-white" : "hover:bg-white/[0.04]"
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    dispatch({
                                      type: "SELECT_ELEMENT",
                                      sectionId: sec.id,
                                      elementId: el.id,
                                    })
                                  }
                                  className={`min-w-0 flex-1 cursor-pointer truncate text-left text-[11px] ${
                                    elVis ? "text-zinc-300" : "text-zinc-500 line-through"
                                  }`}
                                >
                                  {el.name}
                                </button>
                                <button
                                  type="button"
                                  aria-label="Nhân bản phần tử"
                                  onClick={() =>
                                    dispatch({
                                      type: "DUPLICATE_ELEMENT",
                                      sectionId: sec.id,
                                      elementId: el.id,
                                    })
                                  }
                                  className="cursor-pointer rounded p-0.5 text-zinc-500 hover:text-white"
                                >
                                  <Copy className="size-3" />
                                </button>
                                <button
                                  type="button"
                                  aria-label="Xóa phần tử"
                                  onClick={() =>
                                    dispatch({
                                      type: "DELETE_ELEMENT",
                                      sectionId: sec.id,
                                      elementId: el.id,
                                    })
                                  }
                                  className="cursor-pointer rounded p-0.5 text-zinc-500 hover:text-red-400"
                                >
                                  <Trash2 className="size-3" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: COMPONENTS / BLOCKS */}
        {activeTab === "components" && (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-zinc-400 uppercase">
                  Phần tử cơ bản (Drag / Click)
                </span>
              </div>
              {selectedSec?.nativeModule && (
                <p className="rounded bg-amber-500/10 px-2 py-1.5 text-[10.5px] text-amber-200">
                  Khối đang chọn là module gốc. Click vào một Custom Section hoặc kéo Section mới bên
                  dưới để thêm phần tử lẻ.
                </p>
              )}
              <div className="grid grid-cols-2 gap-1.5">
                {ATOMIC_ELEMENTS.map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    draggable
                    onDragStart={(e) =>
                      e.dataTransfer.setData(
                        "application/fs-palette",
                        JSON.stringify({ kind: "element", value: item.type })
                      )
                    }
                    onClick={() => {
                      if (selectedSec && !selectedSec.nativeModule) {
                        dispatch({
                          type: "ADD_ELEMENT",
                          sectionId: selectedSec.id,
                          element: createElementPreset(item.type),
                        });
                      } else {
                        const sec = createSectionPreset("custom");
                        sec.elements = [createElementPreset(item.type)];
                        dispatch({ type: "ADD_SECTION", section: sec });
                      }
                    }}
                    className="flex cursor-grab items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#0b0d12]/80 px-2 py-2 text-left text-[11px] font-medium text-zinc-200 hover:border-blue-500/50 hover:bg-blue-500/10 active:cursor-grabbing"
                  >
                    <Plus className="size-3 shrink-0 text-blue-400" />
                    <span className="truncate">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 border-t border-white/[0.07] pt-3">
              <span className="block text-[11px] font-semibold text-zinc-400 uppercase">
                Section dựng sẵn
              </span>
              <div className="space-y-1.5">
                {SECTION_BLOCKS.map((blk) => (
                  <button
                    key={blk.preset}
                    type="button"
                    draggable
                    onDragStart={(e) =>
                      e.dataTransfer.setData(
                        "application/fs-palette",
                        JSON.stringify({ kind: "section", value: blk.preset })
                      )
                    }
                    onClick={() => dispatch({ type: "ADD_SECTION", presetType: blk.preset })}
                    className="flex w-full cursor-grab items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#0b0d12]/70 px-2.5 py-2 text-left transition-colors hover:border-blue-500/50 hover:bg-blue-500/10 active:cursor-grabbing"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-zinc-200">{blk.label}</div>
                      <div className="truncate text-[10.5px] text-zinc-500">{blk.desc}</div>
                    </div>
                    <Plus className="size-3.5 shrink-0 text-blue-400" />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 border-t border-white/[0.07] pt-3">
              <span className="block text-[11px] font-semibold text-zinc-400 uppercase">
                Khối tái sử dụng ({reusableBlocks.length})
              </span>
              {reusableBlocks.length === 0 ? (
                <p className="text-[11px] text-zinc-500">
                  Chọn một Section tùy biến trên Canvas và nhấn nút Lưu tái sử dụng để lưu tại đây.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {reusableBlocks.map((rb) => (
                    <div
                      key={rb.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#0b0d12]/70 px-2.5 py-2"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          dispatch({
                            type: "ADD_SECTION",
                            section: {
                              ...rb.section,
                              id: `sec-rb-${Date.now().toString(36)}`,
                              reusableId: rb.id,
                            },
                          })
                        }
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left"
                      >
                        <Bookmark className="size-3 shrink-0 text-amber-400" />
                        <span className="truncate text-xs font-medium text-zinc-200">
                          {rb.name}
                        </span>
                      </button>
                      {(actor.role === "admin" || rb.ownerId === actor.userId) && (
                        <button
                          type="button"
                          aria-label="Xóa block tái sử dụng"
                          onClick={() => void onDeleteReusableBlock(rb.id)}
                          className="cursor-pointer rounded p-1 text-zinc-500 hover:text-red-400"
                        >
                          <Trash2 className="size-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: TEMPLATES */}
        {activeTab === "templates" && (
          <div className="space-y-3">
            <form
              onSubmit={handleSaveTemplate}
              className="space-y-2 rounded-lg border border-white/[0.08] bg-[#0b0d12]/70 p-2.5"
            >
              <div className="text-[11px] font-semibold text-zinc-300 uppercase">
                Lưu trang hiện tại thành mẫu
              </div>
              <input
                aria-label="Tên template mới"
                type="text"
                value={tplName}
                onChange={(e) => setTplName(e.currentTarget.value)}
                placeholder="VD: Landing Sự kiện Tết"
                className="h-8 w-full rounded border border-white/10 bg-[#14171f] px-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-blue-500 focus:outline-none"
              />
              <div className="flex gap-1.5">
                <CustomDarkSelect
                  ariaLabel="Phân loại template"
                  value={tplCategory}
                  onChange={setTplCategory}
                  className="flex-1 bg-[#14171f]"
                  options={[
                    { value: "Landing", label: "Landing" },
                    { value: "Studio", label: "Studio" },
                    { value: "Tin tức", label: "Tin tức" },
                    { value: "Liên hệ", label: "Liên hệ" },
                    { value: "Tùy chỉnh", label: "Tùy chỉnh" },
                  ]}
                />
                <button
                  type="submit"
                  disabled={savingTpl || !tplName.trim()}
                  className="h-8 cursor-pointer rounded bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-45"
                >
                  {savingTpl ? "Đang lưu..." : "Lưu mẫu"}
                </button>
              </div>
            </form>

            <div className="space-y-2">
              {templates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="space-y-2 rounded-lg border border-white/[0.08] bg-[#0b0d12]/70 p-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-semibold text-zinc-100">
                          {tpl.name}
                        </span>
                        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9.5px] text-zinc-400">
                          {tpl.category}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[10.5px] text-zinc-500">{tpl.description}</p>
                    </div>
                    {!tpl.isSystem && (actor.role === "admin" || tpl.ownerId === actor.userId) && (
                      <button
                        type="button"
                        aria-label="Xóa template"
                        onClick={() => void onDeleteTemplate(tpl.id)}
                        className="cursor-pointer rounded p-1 text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onPreviewTemplate(tpl)}
                      className="h-7 cursor-pointer rounded border border-white/12 bg-white/[0.05] text-[11px] font-medium text-zinc-200 hover:bg-white/10"
                    >
                      Xem trước
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: "APPLY_TEMPLATE",
                          sections: tpl.sections,
                          mode: "append",
                        })
                      }
                      className="h-7 cursor-pointer rounded bg-blue-600/80 text-[11px] font-semibold text-white hover:bg-blue-600"
                    >
                      Áp dụng
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
