"use client";

import { X } from "lucide-react";
import { PageBuilderView } from "@/components/builder/page-builder-view";
import type { BuilderTemplateDTO } from "@/lib/builder-schema";
import type { SiteConfig } from "@/lib/site-config-schema";
import type { StudioRevision } from "@/lib/site-config-server";

export function HistoryModal({
  open,
  revisions,
  isBusy,
  canPublish,
  onClose,
  onRestore,
}: {
  open: boolean;
  revisions: StudioRevision[];
  isBusy: boolean;
  canPublish: boolean;
  onClose: () => void;
  onRestore: (revisionId: string, mode: "draft" | "publish") => void;
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Lịch sử phiên bản MongoDB"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-xl rounded-xl border border-white/10 bg-[#161922] p-5 text-zinc-100 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white">Lịch sử phiên bản MongoDB</h2>
          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="cursor-pointer rounded p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="size-4" />
          </button>
        </div>
        <p className="mt-1 text-xs text-zinc-400">
          Khôi phục phiên bản trước tự động sao lưu bản nháp hiện tại vào lịch sử để không mất dữ
          liệu đang sửa dở.
        </p>
        <div className="mt-3 max-h-80 space-y-2 overflow-y-auto pr-1">
          {revisions.length === 0 ? (
            <p className="py-6 text-center text-xs text-zinc-500">Chưa có bản xuất bản nào.</p>
          ) : (
            revisions.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#0b0d12]/70 px-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-zinc-200">
                    v{rev.version} • {rev.note}
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    {new Date(rev.createdAt).toLocaleString("vi-VN")} • {rev.createdBy}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onRestore(rev.id, "draft")}
                    className="cursor-pointer rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:bg-white/10 disabled:opacity-50"
                  >
                    Đưa vào Nháp
                  </button>
                  {canPublish && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onRestore(rev.id, "publish")}
                      className="cursor-pointer rounded-md border border-blue-500/40 bg-blue-500/15 px-2.5 py-1 text-[11px] font-medium text-blue-300 hover:bg-blue-500/25 disabled:opacity-50"
                    >
                      Khôi phục Live
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function ImportJsonModal({
  open,
  importText,
  importError,
  onChangeText,
  onApply,
  onClose,
}: {
  open: boolean;
  importText: string;
  importError: string | null;
  onChangeText: (text: string) => void;
  onApply: () => void;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Nhập cấu hình JSON"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-lg rounded-xl border border-white/10 bg-[#161922] p-5 text-zinc-100 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white">Nhập cấu hình từ JSON</h2>
          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="cursor-pointer rounded p-1 text-zinc-400 hover:bg-white/10"
          >
            <X className="size-4" />
          </button>
        </div>
        <input
          type="file"
          accept="application/json,.json"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (file) onChangeText(await file.text());
          }}
          className="mt-2.5 block w-full text-xs text-zinc-400 file:mr-2 file:cursor-pointer file:rounded-md file:border file:border-white/10 file:bg-[#0b0d12] file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-zinc-200"
        />
        <textarea
          rows={8}
          value={importText}
          onChange={(e) => onChangeText(e.currentTarget.value)}
          placeholder='{"schemaVersion": 2, "theme": {...}, ...}'
          className="mt-2.5 w-full rounded-lg border border-white/10 bg-[#0b0d12] p-2.5 font-mono text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-blue-500 focus:outline-none"
        />
        {importError && (
          <p className="mt-2 rounded-md bg-red-500/15 px-3 py-1.5 text-xs text-red-300">
            {importError}
          </p>
        )}
        <div className="mt-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-8 cursor-pointer rounded-md border border-white/10 px-3 text-xs text-zinc-300"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={onApply}
            className="h-8 cursor-pointer rounded-md bg-blue-600 px-3.5 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Áp dụng vào bản nháp
          </button>
        </div>
      </div>
    </div>
  );
}

export function ResetModal({
  open,
  isBusy,
  canPublish,
  onReset,
  onClose,
}: {
  open: boolean;
  isBusy: boolean;
  canPublish: boolean;
  onReset: (publishImmediately: boolean) => void;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Khôi phục cấu hình mặc định"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-md rounded-xl border border-white/10 bg-[#161922] p-5 text-zinc-100 shadow-2xl">
        <h2 className="text-sm font-bold text-white">Khôi phục về giao diện gốc?</h2>
        <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
          Thao tác này đưa toàn bộ Global Design System, các trang, khối dựng sẵn và tin tức về bộ
          cấu hình ban đầu.
        </p>
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-8 cursor-pointer rounded-md border border-white/10 px-3 text-xs text-zinc-300"
          >
            Hủy
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onReset(false)}
            className="h-8 cursor-pointer rounded-md border border-blue-500/40 bg-blue-500/15 px-3 text-xs font-medium text-blue-300"
          >
            Chỉ đặt lại Nháp
          </button>
          {canPublish && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onReset(true)}
              className="h-8 cursor-pointer rounded-md bg-red-600 px-3.5 text-xs font-semibold text-white hover:bg-red-500"
            >
              Đặt lại &amp; Xuất bản Live
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function TemplatePreviewModal({
  template,
  config,
  onApply,
  onClose,
}: {
  template: BuilderTemplateDTO | null;
  config: SiteConfig;
  onApply: (mode: "append" | "replace") => void;
  onClose: () => void;
}) {
  if (!template) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Xem trước template ${template.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-white/12 bg-[#161922] text-zinc-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div>
            <h2 className="text-sm font-bold text-white">{template.name}</h2>
            <p className="text-xs text-zinc-400">{template.description}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onApply("append")}
              className="h-8 cursor-pointer rounded-md border border-white/15 bg-white/5 px-3 text-xs font-semibold text-zinc-100 hover:bg-white/10"
            >
              Chèn thêm vào cuối trang
            </button>
            <button
              type="button"
              onClick={() => onApply("replace")}
              className="h-8 cursor-pointer rounded-md bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Thay thế khối tùy chỉnh
            </button>
            <button
              type="button"
              aria-label="Đóng"
              onClick={onClose}
              className="cursor-pointer rounded p-1 text-zinc-400 hover:bg-white/10"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
        <div className="font-sans flex-1 overflow-y-auto">
          <PageBuilderView
            config={config}
            previewMode
            page={{
              id: "tpl-preview",
              slug: "/",
              title: template.name,
              description: template.description,
              isSystem: false,
              published: true,
              ownerId: template.ownerId,
              sections: template.sections,
            }}
          />
        </div>
      </div>
    </div>
  );
}
