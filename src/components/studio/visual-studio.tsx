"use client";

import { AlertTriangle, X } from "lucide-react";
import { useCallback, useEffect, useReducer, useState, useTransition } from "react";
import {
  logoutAction,
  publishConfigAction,
  resetDefaultAction,
  rollbackRevisionAction,
  saveDraftAction,
} from "@/app/tuy-bien/actions";
import { PageBuilderView } from "@/components/builder/page-builder-view";
import { createElementPreset, createSectionPreset } from "@/lib/builder-presets";
import type {
  BuilderTemplateDTO,
  ElementType,
  ReusableBlockDTO,
  SectionPresetType,
} from "@/lib/builder-schema";
import { createInitialEditorState, editorReducer } from "@/lib/editor/editor-store";
import { useAutosave } from "@/lib/editor/use-autosave";
import { type AuthActor, canPublishSite } from "@/lib/security";
import { migrateToSiteConfigV2 } from "@/lib/site-config-migration";
import { SiteConfigSchema } from "@/lib/site-config-schema";
import type { StudioRevision, StudioState } from "@/lib/site-config-server";
import { LeftSidebar } from "./left-sidebar";
import { RightInspector } from "./right-inspector";
import {
  HistoryModal,
  ImportJsonModal,
  ResetModal,
  TemplatePreviewModal,
} from "./studio-modals";
import { TopToolbar } from "./top-toolbar";

export function VisualStudio({
  initialState,
  actor,
}: {
  initialState: StudioState;
  actor: AuthActor;
}) {
  const [state, dispatch] = useReducer(
    editorReducer,
    {
      draftConfig: initialState.draftConfig,
      publishedConfig: initialState.publishedConfig,
      draftVersion: initialState.draftVersion,
      publishedVersion: initialState.publishedVersion,
    },
    createInitialEditorState
  );

  const [revisions, setRevisions] = useState<StudioRevision[]>(initialState.revisions);
  const [templates, setTemplates] = useState<BuilderTemplateDTO[]>(initialState.templates);
  const [reusableBlocks, setReusableBlocks] = useState<ReusableBlockDTO[]>(
    initialState.reusableBlocks
  );

  const [isPending, startTransition] = useTransition();
  const [notice, setNotice] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<BuilderTemplateDTO | null>(null);
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState<string | null>(null);

  const activePage =
    state.document.pages.find((p) => p.id === state.activePageId) ?? state.document.pages[0];
  const canPublish = canPublishSite(actor.role);

  const { recoveryCandidate, applyRecoveredDraft, dismissRecoveryDraft } = useAutosave({
    document: state.document,
    serverVersion: state.serverVersion,
    isDirty: state.isDirty,
    dispatch,
  });

  const handleManualSave = useCallback(() => {
    startTransition(async () => {
      dispatch({ type: "SET_SAVE_STATUS", status: "saving" });
      const res = await saveDraftAction(state.document, state.serverVersion);
      if (!res.ok) {
        dispatch({ type: "SET_SAVE_STATUS", status: res.conflictVersion ? "conflict" : "error", error: res.error });
        setNotice({ kind: "err", text: res.error });
        return;
      }
      dispatch({
        type: "MARK_SAVED",
        draftVersion: res.draftVersion,
        savedJson: JSON.stringify(state.document),
      });
      setNotice({ kind: "ok", text: `Đã lưu bản nháp v${res.draftVersion} vào MongoDB.` });
    });
  }, [state.document, state.serverVersion]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const inInput =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleManualSave();
        return;
      }
      if (inInput) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) dispatch({ type: "REDO" });
        else dispatch({ type: "UNDO" });
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        dispatch({ type: "REDO" });
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleManualSave]);

  function handlePublish() {
    startTransition(async () => {
      const res = await publishConfigAction(state.document, "Xuất bản từ Studio Pro");
      if (!res.ok) {
        setNotice({ kind: "err", text: res.error });
        return;
      }
      dispatch({
        type: "MARK_PUBLISHED",
        draftVersion: res.draftVersion,
        publishedVersion: res.publishedVersion,
        savedJson: JSON.stringify(state.document),
      });
      setRevisions((prev) => [res.revision, ...prev].slice(0, 40));
      setNotice({ kind: "ok", text: `Đã xuất bản Live v${res.publishedVersion} & làm mới cache.` });
    });
  }

  function handleRestore(revisionId: string, mode: "draft" | "publish") {
    startTransition(async () => {
      const res = await rollbackRevisionAction(revisionId, mode);
      if (!res.ok) {
        setNotice({ kind: "err", text: res.error });
        return;
      }
      dispatch({ type: "SET_DOCUMENT", document: res.config, recordHistory: true });
      const json = JSON.stringify(res.config);
      if (mode === "publish" && res.revision) {
        dispatch({
          type: "MARK_PUBLISHED",
          draftVersion: res.draftVersion,
          publishedVersion: res.revision.version,
          savedJson: json,
        });
        setRevisions((prev) => [res.revision!, ...prev].slice(0, 40));
      } else {
        dispatch({ type: "MARK_SAVED", draftVersion: res.draftVersion, savedJson: json });
      }
      setHistoryOpen(false);
      setNotice({
        kind: "ok",
        text: res.backupNote
          ? `Đã khôi phục phiên bản (${res.backupNote})`
          : "Đã khôi phục phiên bản thành công.",
      });
    });
  }

  function handleReset(publishImmediately: boolean) {
    startTransition(async () => {
      const res = await resetDefaultAction(publishImmediately);
      if (!res.ok) {
        setNotice({ kind: "err", text: res.error });
        return;
      }
      dispatch({ type: "SET_DOCUMENT", document: res.config, recordHistory: true });
      const json = JSON.stringify(res.config);
      if (publishImmediately && res.revision) {
        dispatch({
          type: "MARK_PUBLISHED",
          draftVersion: res.draftVersion,
          publishedVersion: res.revision.version,
          savedJson: json,
        });
        setRevisions((prev) => [res.revision!, ...prev].slice(0, 40));
      } else {
        dispatch({ type: "MARK_SAVED", draftVersion: res.draftVersion, savedJson: json });
      }
      setResetOpen(false);
      setNotice({ kind: "ok", text: "Đã khôi phục cấu hình mặc định." });
    });
  }

  async function handleSaveReusableSection(sectionId: string) {
    const sec = activePage.sections.find((s) => s.id === sectionId);
    if (!sec || sec.nativeModule) return;
    try {
      const res = await fetch("/api/builder/reusable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: sec.name,
          category: sec.presetType,
          section: sec,
        }),
      });
      const data = (await res.json()) as { block?: ReusableBlockDTO; error?: string };
      if (!res.ok || !data.block) throw new Error(data.error || "Không thể lưu block.");
      setReusableBlocks((prev) => [data.block!, ...prev]);
      setNotice({ kind: "ok", text: `Đã lưu “${sec.name}” vào Khối tái sử dụng.` });
    } catch (err) {
      setNotice({ kind: "err", text: err instanceof Error ? err.message : "Lỗi lưu block." });
    }
  }

  async function handleSaveTemplateFromPage(name: string, category: string) {
    try {
      const res = await fetch("/api/builder/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          category,
          description: `Tạo từ trang ${activePage.title} (${activePage.sections.length} khối)`,
          sections: activePage.sections,
        }),
      });
      const data = (await res.json()) as { template?: BuilderTemplateDTO; error?: string };
      if (!res.ok || !data.template) throw new Error(data.error || "Không thể lưu template.");
      setTemplates((prev) => [data.template!, ...prev]);
      setNotice({ kind: "ok", text: `Đã lưu mẫu “${name}” lên MongoDB.` });
    } catch (err) {
      setNotice({ kind: "err", text: err instanceof Error ? err.message : "Lỗi lưu template." });
    }
  }

  async function handleDeleteTemplate(id: string) {
    const res = await fetch(`/api/builder/templates/${id}`, { method: "DELETE" });
    if (res.ok) {
      setTemplates((prev) => prev.filter((t) => t.id !== id));
      setNotice({ kind: "ok", text: "Đã xóa template." });
    }
  }

  async function handleDeleteReusableBlock(id: string) {
    const res = await fetch(`/api/builder/reusable/${id}`, { method: "DELETE" });
    if (res.ok) {
      setReusableBlocks((prev) => prev.filter((b) => b.id !== id));
      setNotice({ kind: "ok", text: "Đã xóa khối tái sử dụng." });
    }
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(state.document, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "flavour-street-config-v2.json";
    a.click();
    URL.revokeObjectURL(url);
    setNotice({ kind: "ok", text: "Đã xuất tệp JSON cấu hình v2." });
  }

  function handleApplyImport() {
    try {
      const parsedRaw = JSON.parse(importText);
      const migrated = migrateToSiteConfigV2(parsedRaw);
      const strict = SiteConfigSchema.safeParse(migrated);
      if (!strict.success) {
        setImportError(strict.error.issues[0]?.message || "Cấu hình JSON không hợp lệ.");
        return;
      }
      dispatch({ type: "SET_DOCUMENT", document: strict.data, recordHistory: true });
      setImportOpen(false);
      setImportText("");
      setImportError(null);
      setNotice({ kind: "ok", text: "Đã nạp JSON vào bản nháp. Hệ thống đang tự động lưu..." });
    } catch {
      setImportError("Chuỗi JSON không đúng cú pháp.");
    }
  }

  const canvasWidthClass =
    state.breakpoint === "mobile"
      ? "w-[390px] rounded-[34px] border-[6px] border-[#222734]"
      : state.breakpoint === "tablet"
        ? "w-[768px] rounded-2xl border-[4px] border-[#222734]"
        : "w-full max-w-[1360px] rounded-xl border border-white/[0.1]";

  return (
    <div
      data-studio="true"
      className="flex min-h-screen flex-col bg-[#0c0e12] font-[system-ui,-apple-system,sans-serif] text-zinc-100 lg:h-screen lg:overflow-hidden"
    >
      <TopToolbar
        activePage={activePage}
        pages={state.document.pages}
        breakpoint={state.breakpoint}
        canUndo={state.past.length > 0}
        canRedo={state.future.length > 0}
        canPublish={canPublish}
        showOutlines={state.showOutlines}
        previewCleanMode={state.previewCleanMode}
        saveStatus={state.saveStatus}
        hasUnpublishedChanges={state.hasUnpublishedChanges}
        isBusy={isPending}
        mongoConnected={initialState.mongoConnected}
        adminEmail={actor.email}
        onSelectPage={(pageId) => dispatch({ type: "SELECT_PAGE", pageId })}
        onUndo={() => dispatch({ type: "UNDO" })}
        onRedo={() => dispatch({ type: "REDO" })}
        onSetBreakpoint={(breakpoint) => dispatch({ type: "SET_BREAKPOINT", breakpoint })}
        onToggleOutlines={() => dispatch({ type: "TOGGLE_OUTLINES" })}
        onTogglePreviewClean={() => dispatch({ type: "TOGGLE_PREVIEW_CLEAN" })}
        onSaveDraft={handleManualSave}
        onPublish={handlePublish}
        onOpenSettings={() => dispatch({ type: "SET_RIGHT_TAB", tab: "global" })}
        onOpenHistory={() => setHistoryOpen(true)}
        onExportJson={handleExportJson}
        onOpenImport={() => setImportOpen(true)}
        onOpenReset={() => setResetOpen(true)}
        onLogout={() => {
          void logoutAction();
        }}
      />

      {/* Conflict / Offline recovery banner */}
      {recoveryCandidate && (
        <div className="flex shrink-0 items-center justify-between border-b border-amber-500/30 bg-amber-500/15 px-4 py-1.5 text-xs text-amber-100">
          <div className="flex items-center gap-2">
            <AlertTriangle className="size-3.5 text-amber-300" />
            <span>
              Phát hiện bản chỉnh sửa chưa đồng bộ từ{" "}
              {new Date(recoveryCandidate.savedAt).toLocaleString("vi-VN")}.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={applyRecoveredDraft}
              className="cursor-pointer rounded bg-amber-400 px-2.5 py-0.5 text-[11px] font-bold text-[#4a2511]"
            >
              Khôi phục
            </button>
            <button
              type="button"
              onClick={dismissRecoveryDraft}
              className="cursor-pointer rounded px-2 py-0.5 text-[11px] text-amber-200 hover:bg-white/10"
            >
              Bỏ qua
            </button>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {notice && (
        <div
          role="status"
          className={`flex shrink-0 items-center justify-between border-b px-4 py-1.5 text-xs font-medium ${
            notice.kind === "ok"
              ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-200"
              : "border-red-500/30 bg-red-500/15 text-red-200"
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            aria-label="Đóng thông báo"
            onClick={() => setNotice(null)}
            className="cursor-pointer rounded p-0.5 hover:bg-white/10"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      {/* 3-Column Studio Workspace */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {!state.previewCleanMode && (
          <LeftSidebar
            activeTab={state.leftTab}
            pages={state.document.pages}
            activePage={activePage}
            selectedSectionId={state.selectedSectionId}
            selectedElementId={state.selectedElementId}
            copiedSection={state.copiedSection}
            breakpoint={state.breakpoint}
            templates={templates}
            reusableBlocks={reusableBlocks}
            actor={actor}
            dispatch={dispatch}
            onPreviewTemplate={setPreviewTemplate}
            onSaveTemplateFromPage={handleSaveTemplateFromPage}
            onDeleteTemplate={handleDeleteTemplate}
            onDeleteReusableBlock={handleDeleteReusableBlock}
          />
        )}

        {/* Center Live Canvas */}
        <section
          aria-label="Canvas xem trước và chỉnh sửa trực quan"
          onClick={() => dispatch({ type: "SELECT_SECTION", sectionId: null })}
          className="min-h-0 flex-1 overflow-auto bg-[#0c0e12] bg-[radial-gradient(#242834_1px,transparent_1px)] [background-size:18px_18px] p-4 sm:p-6"
        >
          <div
            className={`font-sans relative mx-auto flex min-h-full flex-col overflow-x-clip shadow-[0_24px_80px_rgba(0,0,0,0.65)] transition-all duration-200 ${canvasWidthClass}`}
          >
            <PageBuilderView
              config={state.document}
              page={activePage}
              breakpoint={state.breakpoint}
              editable={!state.previewCleanMode}
              previewMode={state.previewCleanMode}
              showOutlines={state.showOutlines}
              selectedSectionId={state.selectedSectionId}
              selectedElementId={state.selectedElementId}
              onSelectSection={(sectionId) =>
                dispatch({ type: "SELECT_SECTION", sectionId })
              }
              onSelectElement={(sectionId, elementId) =>
                dispatch({ type: "SELECT_ELEMENT", sectionId, elementId })
              }
              onDuplicateSection={(sectionId) =>
                dispatch({ type: "DUPLICATE_SECTION", sectionId })
              }
              onDeleteSection={(sectionId) =>
                dispatch({ type: "DELETE_SECTION", sectionId })
              }
              onReorderSection={(sectionId, delta) =>
                dispatch({ type: "REORDER_SECTION", sectionId, delta })
              }
              onCopySection={(sectionId) =>
                dispatch({ type: "COPY_SECTION", sectionId })
              }
              onSaveReusable={(sectionId) => {
                void handleSaveReusableSection(sectionId);
              }}
              onToggleSectionVisibility={(sectionId) => {
                const sec = activePage.sections.find((s) => s.id === sectionId);
                if (!sec) return;
                dispatch({
                  type: "UPDATE_SECTION_STYLES",
                  sectionId,
                  patch: { visible: sec.styles.base.visible === false },
                });
              }}
              onDuplicateElement={(sectionId, elementId) =>
                dispatch({ type: "DUPLICATE_ELEMENT", sectionId, elementId })
              }
              onDeleteElement={(sectionId, elementId) =>
                dispatch({ type: "DELETE_ELEMENT", sectionId, elementId })
              }
              onDropPaletteOnSection={(sectionId, kind, value) => {
                if (kind === "element") {
                  dispatch({
                    type: "ADD_ELEMENT",
                    sectionId,
                    element: createElementPreset(value as ElementType),
                  });
                } else {
                  const idx = activePage.sections.findIndex((s) => s.id === sectionId);
                  dispatch({
                    type: "ADD_SECTION",
                    presetType: value as SectionPresetType,
                    index: idx >= 0 ? idx + 1 : undefined,
                  });
                }
              }}
              onDropPaletteOnCanvas={(kind, value) => {
                if (kind === "section") {
                  dispatch({ type: "ADD_SECTION", presetType: value as SectionPresetType });
                } else {
                  const sec = createSectionPreset("custom");
                  sec.elements = [createElementPreset(value as ElementType)];
                  dispatch({ type: "ADD_SECTION", section: sec });
                }
              }}
              onReorderSectionDrag={(fromIndex, toIndex) =>
                dispatch({ type: "MOVE_SECTION_INDEX", fromIndex, toIndex })
              }
              onMoveElementDrag={(fromSectionId, elementId, toSectionId, toIndex) =>
                dispatch({
                  type: "MOVE_ELEMENT",
                  fromSectionId,
                  elementId,
                  toSectionId,
                  toIndex,
                })
              }
              onQuickAddElement={(sectionId, elementType) =>
                dispatch({
                  type: "ADD_ELEMENT",
                  sectionId,
                  element: createElementPreset(elementType),
                })
              }
              onQuickAddSection={(presetType) =>
                dispatch({ type: "ADD_SECTION", presetType })
              }
              onPreviewNavigate={(href) =>
                dispatch({ type: "SELECT_PAGE_BY_SLUG", slug: href })
              }
            />
          </div>
        </section>

        {!state.previewCleanMode && (
          <RightInspector
            activeTab={state.rightTab}
            config={state.document}
            activePage={activePage}
            selectedSectionId={state.selectedSectionId}
            selectedElementId={state.selectedElementId}
            breakpoint={state.breakpoint}
            dispatch={dispatch}
          />
        )}
      </div>

      <HistoryModal
        open={historyOpen}
        revisions={revisions}
        isBusy={isPending}
        canPublish={canPublish}
        onClose={() => setHistoryOpen(false)}
        onRestore={handleRestore}
      />

      <ImportJsonModal
        open={importOpen}
        importText={importText}
        importError={importError}
        onChangeText={setImportText}
        onApply={handleApplyImport}
        onClose={() => setImportOpen(false)}
      />

      <ResetModal
        open={resetOpen}
        isBusy={isPending}
        canPublish={canPublish}
        onReset={handleReset}
        onClose={() => setResetOpen(false)}
      />

      <TemplatePreviewModal
        template={previewTemplate}
        config={state.document}
        onClose={() => setPreviewTemplate(null)}
        onApply={(mode) => {
          if (!previewTemplate) return;
          dispatch({
            type: "APPLY_TEMPLATE",
            sections: previewTemplate.sections,
            mode,
          });
          setPreviewTemplate(null);
          setNotice({ kind: "ok", text: `Đã áp dụng mẫu “${previewTemplate.name}”.` });
        }}
      />
    </div>
  );
}
