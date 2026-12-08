"use client";

import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  CloudOff,
  Download,
  ExternalLink,
  Eye,
  History,
  Loader2,
  LogOut,
  Monitor,
  Redo2,
  RotateCcw,
  Save,
  Settings,
  Smartphone,
  Sparkles,
  SquareDashed,
  Tablet,
  Undo2,
  Upload,
} from "lucide-react";
import Link from "next/link";
import type { Breakpoint, BuilderPage } from "@/lib/builder-schema";
import type { SaveStatus } from "@/lib/editor/editor-store";
import { CustomDarkSelect } from "./studio-ui";

interface TopToolbarProps {
  activePage: BuilderPage;
  pages: BuilderPage[];
  breakpoint: Breakpoint;
  canUndo: boolean;
  canRedo: boolean;
  canPublish: boolean;
  showOutlines: boolean;
  previewCleanMode: boolean;
  saveStatus: SaveStatus;
  hasUnpublishedChanges: boolean;
  isBusy: boolean;
  mongoConnected: boolean;
  adminEmail: string;
  onSelectPage: (pageId: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onSetBreakpoint: (bp: Breakpoint) => void;
  onToggleOutlines: () => void;
  onTogglePreviewClean: () => void;
  onSaveDraft: () => void;
  onPublish: () => void;
  onOpenSettings: () => void;
  onOpenHistory: () => void;
  onExportJson: () => void;
  onOpenImport: () => void;
  onOpenReset: () => void;
  onLogout: () => void;
}

export function TopToolbar({
  activePage,
  pages,
  breakpoint,
  canUndo,
  canRedo,
  canPublish,
  showOutlines,
  previewCleanMode,
  saveStatus,
  hasUnpublishedChanges,
  isBusy,
  mongoConnected,
  adminEmail,
  onSelectPage,
  onUndo,
  onRedo,
  onSetBreakpoint,
  onToggleOutlines,
  onTogglePreviewClean,
  onSaveDraft,
  onPublish,
  onOpenSettings,
  onOpenHistory,
  onExportJson,
  onOpenImport,
  onOpenReset,
  onLogout,
}: TopToolbarProps) {
  function renderSaveBadge() {
    if (!mongoConnected) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[11px] text-red-300">
          <CloudOff className="size-3" />
          <span>Offline DB</span>
        </span>
      );
    }
    if (saveStatus === "saving") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-[11px] text-blue-300">
          <Loader2 className="size-3 animate-spin" />
          <span>Đang tự lưu...</span>
        </span>
      );
    }
    if (saveStatus === "conflict") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-red-500/40 bg-red-500/15 px-2 py-0.5 text-[11px] font-semibold text-red-200">
          <AlertCircle className="size-3" />
          <span>Xung đột phiên bản</span>
        </span>
      );
    }
    if (saveStatus === "offline-queued" || saveStatus === "error") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[11px] text-amber-200">
          <CloudOff className="size-3" />
          <span>Đã lưu tạm</span>
        </span>
      );
    }
    if (hasUnpublishedChanges) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[11px] text-sky-300">
          <Cloud className="size-3" />
          <span>Nháp chưa xuất bản</span>
        </span>
      );
    }
    return (
      <span className="hidden items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-300 xl:inline-flex">
        <CheckCircle2 className="size-3" />
        <span>Đã lưu &amp; Live</span>
      </span>
    );
  }

  return (
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#13161c] px-3 py-1.5">
      {/* Left: Brand, Active Page Selector, Undo/Redo */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 rounded-md bg-white/[0.06] px-2 py-1">
          <Sparkles className="size-3.5 text-amber-400" />
          <span className="text-xs font-bold tracking-tight text-white">Studio Pro</span>
        </div>

        <CustomDarkSelect
          ariaLabel="Chuyển trang chỉnh sửa"
          value={activePage.id}
          onChange={onSelectPage}
          className="h-7.5 w-44"
          options={pages.map((p) => ({
            value: p.id,
            label: `${p.title} (${p.slug})`,
          }))}
        />

        <div className="flex items-center rounded-md border border-white/[0.06] bg-[#0b0d12] p-0.5">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            title="Hoàn tác (Ctrl+Z)"
            aria-label="Hoàn tác"
            className="cursor-pointer rounded p-1 text-zinc-300 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Undo2 className="size-3.5" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            title="Làm lại (Ctrl+Y)"
            aria-label="Làm lại"
            className="cursor-pointer rounded p-1 text-zinc-300 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Redo2 className="size-3.5" />
          </button>
        </div>

        {renderSaveBadge()}
      </div>

      {/* Center: Breakpoint & Canvas Modes */}
      <div className="flex items-center gap-1.5">
        <div className="flex items-center rounded-lg border border-white/[0.06] bg-[#0b0d12] p-0.5">
          {[
            { bp: "desktop" as const, Icon: Monitor, label: "Desktop (Màn lớn)" },
            { bp: "tablet" as const, Icon: Tablet, label: "Tablet (768px)" },
            { bp: "mobile" as const, Icon: Smartphone, label: "Mobile (390px)" },
          ].map(({ bp, Icon, label }) => (
            <button
              key={bp}
              type="button"
              aria-label={label}
              title={label}
              onClick={() => onSetBreakpoint(bp)}
              className={`cursor-pointer rounded-md p-1.5 transition-colors ${
                breakpoint === bp
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              <Icon className="size-3.5" />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onToggleOutlines}
          title="Bật/tắt đường viền phần tử"
          className={`inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-md border px-2 text-xs font-medium transition-colors ${
            showOutlines
              ? "border-blue-500/40 bg-blue-500/15 text-blue-300"
              : "border-white/[0.08] bg-[#191d26] text-zinc-400 hover:text-white"
          }`}
        >
          <SquareDashed className="size-3.5" />
          <span className="hidden xl:inline">Khung</span>
        </button>

        <button
          type="button"
          onClick={onTogglePreviewClean}
          title="Chế độ xem trước sạch"
          className={`inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-md border px-2 text-xs font-medium transition-colors ${
            previewCleanMode
              ? "border-amber-400/50 bg-amber-400/20 text-amber-200"
              : "border-white/[0.08] bg-[#191d26] text-zinc-300 hover:text-white"
          }`}
        >
          <Eye className="size-3.5" />
          <span className="hidden xl:inline">Preview</span>
        </button>
      </div>

      {/* Right: Actions */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onOpenSettings}
          title="Cài đặt Hệ thống thiết kế (Global)"
          className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-md border border-white/[0.08] bg-[#191d26] px-2 text-xs text-zinc-300 hover:bg-[#222733] hover:text-white"
        >
          <Settings className="size-3.5" />
        </button>

        <button
          type="button"
          disabled={isBusy}
          onClick={onSaveDraft}
          title="Lưu bản nháp vào MongoDB"
          className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-md border border-white/12 bg-white/[0.05] px-2.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.1] disabled:opacity-50"
        >
          <Save className="size-3.5" />
          <span>Lưu nháp</span>
        </button>

        <button
          type="button"
          disabled={isBusy || !canPublish}
          onClick={onPublish}
          title={
            canPublish
              ? "Xuất bản cấu hình lên website Live"
              : "Tài khoản Editor chỉ lưu nháp, cần Admin để xuất bản"
          }
          className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-md bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <CheckCircle2 className="size-3.5" />
          <span>Xuất bản Live</span>
        </button>

        <button
          type="button"
          onClick={onOpenHistory}
          title="Lịch sử phiên bản"
          className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-md border border-white/[0.08] bg-[#191d26] px-2 text-xs text-zinc-300 hover:bg-[#222733]"
        >
          <History className="size-3.5" />
        </button>

        <button
          type="button"
          onClick={onExportJson}
          title="Xuất JSON"
          className="inline-flex h-7.5 cursor-pointer items-center rounded-md border border-white/[0.08] bg-[#191d26] px-2 text-zinc-300 hover:bg-[#222733]"
        >
          <Download className="size-3.5" />
        </button>

        <button
          type="button"
          onClick={onOpenImport}
          title="Nhập JSON"
          className="inline-flex h-7.5 cursor-pointer items-center rounded-md border border-white/[0.08] bg-[#191d26] px-2 text-zinc-300 hover:bg-[#222733]"
        >
          <Upload className="size-3.5" />
        </button>

        <button
          type="button"
          onClick={onOpenReset}
          title="Khôi phục mặc định"
          className="inline-flex h-7.5 cursor-pointer items-center rounded-md border border-white/[0.08] bg-[#191d26] px-2 text-zinc-300 hover:bg-[#222733]"
        >
          <RotateCcw className="size-3.5" />
        </button>

        <Link
          href={activePage.slug}
          target="_blank"
          rel="noopener noreferrer"
          title="Thoát / Xem trang thật"
          className="inline-flex h-7.5 items-center gap-1 rounded-md border border-white/[0.08] bg-[#191d26] px-2 text-xs text-sky-400 hover:bg-[#222733]"
        >
          <ExternalLink className="size-3.5" />
        </Link>

        <button
          type="button"
          onClick={onLogout}
          title={`Đăng xuất (${adminEmail})`}
          className="inline-flex h-7.5 cursor-pointer items-center rounded-md border border-white/[0.08] bg-[#191d26] px-2 text-red-400 hover:bg-red-500/15"
        >
          <LogOut className="size-3.5" />
        </button>
      </div>
    </header>
  );
}
