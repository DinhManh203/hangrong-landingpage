"use client";

import { FolderOpen, Loader2, Upload, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import type { MediaAssetItem } from "@/app/api/media/route";

interface MediaPickerFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  mediaKind: "image" | "video" | "any";
  hint?: string;
}

export function MediaPickerField({
  label,
  value,
  onChange,
  mediaKind,
  hint,
}: MediaPickerFieldProps) {
  const inputId = useId();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [assets, setAssets] = useState<MediaAssetItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function toggleDrawer() {
    if (drawerOpen) {
      setDrawerOpen(false);
      return;
    }

    setDrawerOpen(true);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/media");
      const data = (await res.json()) as { assets?: MediaAssetItem[]; error?: string };
      if (!res.ok) throw new Error(data.error || "Không thể tải danh sách tệp.");
      const all = data.assets ?? [];
      setAssets(mediaKind === "any" ? all : all.filter((item) => item.kind === mediaKind));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi tải thư viện.");
    } finally {
      setLoading(false);
    }
  }

  async function handleFileSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    setError(null);
    const body = new FormData();
    body.append("file", file);

    try {
      const res = await fetch("/api/media", { method: "POST", body });
      const data = (await res.json()) as { asset?: MediaAssetItem; error?: string };
      if (!res.ok || !data.asset) {
        throw new Error(data.error || "Tải lên thất bại.");
      }
      setAssets((prev) => [data.asset!, ...prev]);
      onChange(data.asset.url);
      setDrawerOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải tệp lên.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="text-[11px] font-medium text-zinc-300">
          {label}
        </label>
        <button
          type="button"
          onClick={toggleDrawer}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-white/10 bg-[#1c202a] px-2 py-0.5 text-[11px] font-medium text-zinc-200 transition-colors hover:border-white/20 hover:bg-[#252a36]"
        >
          <FolderOpen className="size-3 text-blue-400" />
          <span>{drawerOpen ? "Đóng" : "Chọn tệp"}</span>
        </button>
      </div>

      <input
        id={inputId}
        name={inputId}
        type="text"
        value={value}
        onChange={(e) => onChange(e.currentTarget.value)}
        placeholder="/logo-images/... hoặc https://..."
        className="h-8 w-full rounded-md border border-white/10 bg-[#0b0d12] px-2.5 font-mono text-[11px] text-zinc-100 placeholder:text-zinc-600 focus:border-blue-500 focus:outline-none"
      />
      {hint && <p className="text-[10.5px] leading-snug text-zinc-500">{hint}</p>}

      {drawerOpen && (
        <div className="rounded-lg border border-white/12 bg-[#0b0d12] p-2.5 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-zinc-200">Thư viện &amp; Tải lên</span>
            <div className="flex items-center gap-1.5">
              <input
                ref={fileInputRef}
                type="file"
                accept={
                  mediaKind === "video"
                    ? "video/mp4,video/webm"
                    : mediaKind === "image"
                      ? "image/png,image/jpeg,image/webp,image/gif,image/avif"
                      : "image/png,image/jpeg,image/webp,image/gif,image/avif,video/mp4,video/webm"
                }
                onChange={handleFileSelect}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-6.5 cursor-pointer items-center gap-1 rounded border border-blue-500/40 bg-blue-500/15 px-2 text-[11px] font-medium text-blue-300 hover:bg-blue-500/25 disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 className="size-3 animate-spin" />
                ) : (
                  <Upload className="size-3" />
                )}
                <span>{uploading ? "Đang tải..." : "Tải tệp"}</span>
              </button>
              <button
                type="button"
                aria-label="Đóng"
                onClick={() => setDrawerOpen(false)}
                className="cursor-pointer rounded p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="size-3.5" />
              </button>
            </div>
          </div>

          {error && (
            <p className="mt-2 rounded bg-red-500/15 px-2.5 py-1.5 text-[11px] font-medium text-red-300">
              {error}
            </p>
          )}

          {loading ? (
            <div className="mt-3 flex items-center justify-center py-4 text-[11px] text-zinc-400">
              <Loader2 className="mr-1.5 size-3.5 animate-spin" />
              <span>Đang tải...</span>
            </div>
          ) : assets.length === 0 ? (
            <p className="mt-2 text-[11px] text-zinc-500">Chưa có tệp phù hợp.</p>
          ) : (
            <div className="mt-2 grid max-h-44 grid-cols-2 gap-1.5 overflow-y-auto pr-0.5">
              {assets.map((asset) => {
                const selected = value === asset.url;
                return (
                  <button
                    key={asset.url}
                    type="button"
                    onClick={() => {
                      onChange(asset.url);
                      setDrawerOpen(false);
                    }}
                    className={`flex cursor-pointer flex-col overflow-hidden rounded-md border text-left transition-all ${
                      selected
                        ? "border-blue-500 bg-blue-500/15 ring-1 ring-blue-500/40"
                        : "border-white/10 bg-[#141821] hover:border-white/25"
                    }`}
                  >
                    <div className="flex h-14 w-full items-center justify-center overflow-hidden bg-black/40 p-1">
                      {asset.kind === "image" ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={asset.url}
                          alt={asset.name}
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                          VIDEO
                        </span>
                      )}
                    </div>
                    <div className="truncate px-1.5 py-1 text-[10.5px] font-medium text-zinc-300">
                      {asset.name}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
