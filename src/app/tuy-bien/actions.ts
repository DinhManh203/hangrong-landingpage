"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { clearAdminSessionCookie, requireAdminSession } from "@/lib/auth";
import { DEFAULT_SITE_CONFIG } from "@/lib/default-site-config";
import { isMongoConfigured } from "@/lib/mongodb";
import { type SiteConfig, SiteConfigSchema } from "@/lib/site-config-schema";
import {
  ForbiddenError,
  publishSiteConfig,
  rollbackToRevision,
  saveDraftConfig,
  SITE_CONFIG_CACHE_TAG,
  type StudioRevision,
  VersionConflictError,
} from "@/lib/site-config-server";

export type StudioActionResult<T = Record<string, never>> =
  | ({ ok: true } & T)
  | { ok: false; error: string; conflictVersion?: number };

function formatValidationError(error: { issues: { path: PropertyKey[]; message: string }[] }): string {
  const first = error.issues[0];
  if (!first) return "Dữ liệu cấu hình không hợp lệ.";
  const pathStr = first.path.map(String).join(".");
  return pathStr ? `${pathStr}: ${first.message}` : first.message;
}

export async function saveDraftAction(
  rawConfig: SiteConfig,
  expectedVersion?: number
): Promise<StudioActionResult<{ updatedAt: string; draftVersion: number }>> {
  const session = await requireAdminSession();
  if (!isMongoConfigured()) {
    return { ok: false, error: "Chưa kết nối MONGODB_URI." };
  }

  const parsed = SiteConfigSchema.safeParse(rawConfig);
  if (!parsed.success) {
    return { ok: false, error: formatValidationError(parsed.error) };
  }

  try {
    const res = await saveDraftConfig(parsed.data, session.email, expectedVersion);
    return {
      ok: true,
      updatedAt: res.updatedAt.toISOString(),
      draftVersion: res.draftVersion,
    };
  } catch (error) {
    if (error instanceof VersionConflictError) {
      return { ok: false, error: error.message, conflictVersion: error.currentVersion };
    }
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Không thể lưu bản nháp vào MongoDB.",
    };
  }
}

export async function publishConfigAction(
  rawConfig: SiteConfig,
  note?: string
): Promise<
  StudioActionResult<{
    publishedAt: string;
    draftVersion: number;
    publishedVersion: number;
    revision: StudioRevision;
  }>
> {
  const session = await requireAdminSession();
  if (!isMongoConfigured()) {
    return { ok: false, error: "Chưa kết nối MONGODB_URI." };
  }

  const parsed = SiteConfigSchema.safeParse(rawConfig);
  if (!parsed.success) {
    return { ok: false, error: formatValidationError(parsed.error) };
  }

  try {
    const res = await publishSiteConfig(
      parsed.data,
      session.email,
      note?.trim() || "Xuất bản từ Studio",
      session
    );
    updateTag(SITE_CONFIG_CACHE_TAG);
    return {
      ok: true,
      publishedAt: res.publishedAt.toISOString(),
      draftVersion: res.draftVersion,
      publishedVersion: res.publishedVersion,
      revision: res.revision,
    };
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return { ok: false, error: error.message };
    }
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Không thể xuất bản lên MongoDB.",
    };
  }
}

export async function rollbackRevisionAction(
  revisionId: string,
  mode: "draft" | "publish" = "publish"
): Promise<
  StudioActionResult<{
    config: SiteConfig;
    draftVersion: number;
    publishedAt?: string;
    revision?: StudioRevision;
    backupNote?: string;
  }>
> {
  const session = await requireAdminSession();
  if (!isMongoConfigured()) {
    return { ok: false, error: "Chưa kết nối MONGODB_URI." };
  }

  try {
    const res = await rollbackToRevision(revisionId, session.email, mode, session);
    if (mode === "publish") {
      updateTag(SITE_CONFIG_CACHE_TAG);
    }
    return {
      ok: true,
      config: res.config,
      draftVersion: res.draftVersion,
      publishedAt: res.publishedAt?.toISOString(),
      revision: res.revision,
      backupNote: res.backupNote,
    };
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return { ok: false, error: error.message };
    }
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Không thể khôi phục phiên bản.",
    };
  }
}

export async function resetDefaultAction(publishImmediately: boolean): Promise<
  StudioActionResult<{
    config: SiteConfig;
    updatedAt: string;
    draftVersion: number;
    publishedAt?: string;
    revision?: StudioRevision;
  }>
> {
  const session = await requireAdminSession();
  if (!isMongoConfigured()) {
    return { ok: false, error: "Chưa kết nối MONGODB_URI." };
  }

  try {
    if (publishImmediately) {
      const res = await publishSiteConfig(
        DEFAULT_SITE_CONFIG,
        session.email,
        "Khôi phục mặc định",
        session
      );
      updateTag(SITE_CONFIG_CACHE_TAG);
      return {
        ok: true,
        config: DEFAULT_SITE_CONFIG,
        updatedAt: res.publishedAt.toISOString(),
        draftVersion: res.draftVersion,
        publishedAt: res.publishedAt.toISOString(),
        revision: res.revision,
      };
    }

    const res = await saveDraftConfig(DEFAULT_SITE_CONFIG, session.email);
    return {
      ok: true,
      config: DEFAULT_SITE_CONFIG,
      updatedAt: res.updatedAt.toISOString(),
      draftVersion: res.draftVersion,
    };
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return { ok: false, error: error.message };
    }
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Không thể đặt lại mặc định.",
    };
  }
}

export async function logoutAction() {
  await clearAdminSessionCookie();
  redirect("/dang-nhap");
}
