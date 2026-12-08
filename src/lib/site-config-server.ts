import "server-only";

import { ObjectId } from "mongodb";
import { cacheLife, cacheTag, io } from "next/cache";
import type {
  BuilderSection,
  BuilderTemplateDTO,
  ReusableBlockDTO,
} from "./builder-schema";
import { DEFAULT_SITE_CONFIG, STARTER_TEMPLATES } from "./default-site-config";
import { getMongoDb, isMongoConfigured } from "./mongodb";
import { type AuthActor, canAccessResource, canPublishSite } from "./security";
import { migrateToSiteConfigV2 } from "./site-config-migration";
import { type SiteConfig, SiteConfigSchema } from "./site-config-schema";

export const SITE_CONFIG_CACHE_TAG = "site-config";
const COLLECTION_CONFIGS = "site_configs";
const COLLECTION_REVISIONS = "site_config_revisions";
const COLLECTION_TEMPLATES = "site_templates";
const COLLECTION_REUSABLE = "reusable_blocks";
const MAIN_DOC_ID = "main";
const MAX_REVISIONS = 40;

export class VersionConflictError extends Error {
  readonly currentVersion: number;
  constructor(message: string, currentVersion: number) {
    super(message);
    this.name = "VersionConflictError";
    this.currentVersion = currentVersion;
  }
}

export class ForbiddenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ForbiddenError";
  }
}

interface SiteConfigDoc {
  _id: string;
  schemaVersion?: number;
  draftVersion?: number;
  publishedVersion?: number;
  draftConfig: SiteConfig;
  publishedConfig: SiteConfig;
  updatedAt: Date;
  publishedAt: Date;
  updatedBy: string;
  ownerId?: string;
}

interface SiteConfigRevisionDoc {
  _id?: ObjectId;
  version?: number;
  config: SiteConfig;
  note: string;
  createdBy: string;
  ownerId?: string;
  createdAt: Date;
}

interface SiteTemplateDoc {
  _id?: ObjectId;
  name: string;
  category: string;
  description: string;
  sections: BuilderSection[];
  isSystem: boolean;
  ownerId: string;
  createdAt: Date;
}

interface ReusableBlockDoc {
  _id?: ObjectId;
  name: string;
  category: string;
  section: BuilderSection;
  ownerId: string;
  createdAt: Date;
}

export interface StudioRevision {
  id: string;
  version: number;
  note: string;
  createdBy: string;
  createdAt: string;
  config: SiteConfig;
}

export interface StudioState {
  draftConfig: SiteConfig;
  publishedConfig: SiteConfig;
  draftVersion: number;
  publishedVersion: number;
  updatedAt: string;
  publishedAt: string;
  revisions: StudioRevision[];
  templates: BuilderTemplateDTO[];
  reusableBlocks: ReusableBlockDTO[];
  mongoConnected: boolean;
}

const globalForIndexes = globalThis as typeof globalThis & {
  __fsBuilderIndexesEnsured?: Promise<void>;
};

async function ensureIndexes() {
  if (!globalForIndexes.__fsBuilderIndexesEnsured) {
    globalForIndexes.__fsBuilderIndexesEnsured = (async () => {
      const db = await getMongoDb();
      await Promise.all([
        db.collection(COLLECTION_REVISIONS).createIndex({ createdAt: -1 }),
        db.collection(COLLECTION_TEMPLATES).createIndex({ ownerId: 1, createdAt: -1 }),
        db.collection(COLLECTION_REUSABLE).createIndex({ ownerId: 1, createdAt: -1 }),
      ]);
    })().catch((err) => {
      globalForIndexes.__fsBuilderIndexesEnsured = undefined;
      console.error("[site-config] Index setup warning:", err);
    });
  }
  await globalForIndexes.__fsBuilderIndexesEnsured;
}

export function sanitizeSiteConfig(raw: unknown): SiteConfig {
  return migrateToSiteConfigV2(raw);
}

async function ensureSiteConfigDoc(): Promise<SiteConfigDoc> {
  await ensureIndexes();
  const db = await getMongoDb();
  const col = db.collection<SiteConfigDoc>(COLLECTION_CONFIGS);
  const existing = await col.findOne({ _id: MAIN_DOC_ID });
  if (existing) return existing;

  const now = new Date();
  const initialDoc: SiteConfigDoc = {
    _id: MAIN_DOC_ID,
    schemaVersion: 2,
    draftVersion: 1,
    publishedVersion: 1,
    draftConfig: DEFAULT_SITE_CONFIG,
    publishedConfig: DEFAULT_SITE_CONFIG,
    updatedAt: now,
    publishedAt: now,
    updatedBy: "system-seed",
    ownerId: "system-admin",
  };

  try {
    await col.insertOne(initialDoc);
    return initialDoc;
  } catch {
    const raced = await col.findOne({ _id: MAIN_DOC_ID });
    return raced ?? initialDoc;
  }
}

async function ensureStarterTemplates() {
  const db = await getMongoDb();
  const col = db.collection<SiteTemplateDoc>(COLLECTION_TEMPLATES);
  const count = await col.countDocuments({ isSystem: true });
  if (count > 0) return;

  const now = new Date();
  await col.insertMany(
    STARTER_TEMPLATES.map((tpl) => ({
      name: tpl.name,
      category: tpl.category,
      description: tpl.description,
      sections: tpl.sections,
      isSystem: true,
      ownerId: tpl.ownerId,
      createdAt: now,
    }))
  );
}

export async function getPublishedSiteConfig(): Promise<SiteConfig> {
  "use cache";
  cacheLife("hours");
  cacheTag(SITE_CONFIG_CACHE_TAG);

  if (!isMongoConfigured()) {
    return DEFAULT_SITE_CONFIG;
  }

  try {
    const doc = await ensureSiteConfigDoc();
    return sanitizeSiteConfig(doc.publishedConfig);
  } catch (error) {
    console.error("[site-config] Failed to read published config from MongoDB:", error);
    return DEFAULT_SITE_CONFIG;
  }
}

export async function getStudioState(actorUserId = "system-admin"): Promise<StudioState> {
  await io();
  const nowIso = new Date().toISOString();
  if (!isMongoConfigured()) {
    return {
      draftConfig: DEFAULT_SITE_CONFIG,
      publishedConfig: DEFAULT_SITE_CONFIG,
      draftVersion: 1,
      publishedVersion: 1,
      updatedAt: nowIso,
      publishedAt: nowIso,
      revisions: [],
      templates: STARTER_TEMPLATES.map((tpl) => ({ ...tpl, createdAt: nowIso })),
      reusableBlocks: [],
      mongoConnected: false,
    };
  }

  try {
    const db = await getMongoDb();
    const doc = await ensureSiteConfigDoc();
    await ensureStarterTemplates();

    const [revDocs, tplDocs, reusableDocs] = await Promise.all([
      db
        .collection<SiteConfigRevisionDoc>(COLLECTION_REVISIONS)
        .find({})
        .sort({ createdAt: -1 })
        .limit(20)
        .toArray(),
      db
        .collection<SiteTemplateDoc>(COLLECTION_TEMPLATES)
        .find({ $or: [{ isSystem: true }, { ownerId: actorUserId }] })
        .sort({ createdAt: -1 })
        .limit(40)
        .toArray(),
      db
        .collection<ReusableBlockDoc>(COLLECTION_REUSABLE)
        .find({ $or: [{ ownerId: actorUserId }, { ownerId: "system-admin" }] })
        .sort({ createdAt: -1 })
        .limit(40)
        .toArray(),
    ]);

    return {
      draftConfig: sanitizeSiteConfig(doc.draftConfig),
      publishedConfig: sanitizeSiteConfig(doc.publishedConfig),
      draftVersion: doc.draftVersion ?? 1,
      publishedVersion: doc.publishedVersion ?? 1,
      updatedAt: (doc.updatedAt ?? new Date()).toISOString(),
      publishedAt: (doc.publishedAt ?? new Date()).toISOString(),
      revisions: revDocs.map((rev, idx) => ({
        id: rev._id ? rev._id.toHexString() : "",
        version: rev.version ?? revDocs.length - idx,
        note: rev.note,
        createdBy: rev.createdBy,
        createdAt: (rev.createdAt ?? new Date()).toISOString(),
        config: sanitizeSiteConfig(rev.config),
      })),
      templates: tplDocs.map((t) => ({
        id: t._id ? t._id.toHexString() : "",
        name: t.name,
        category: t.category,
        description: t.description,
        isSystem: t.isSystem,
        ownerId: t.ownerId,
        createdAt: (t.createdAt ?? new Date()).toISOString(),
        sections: t.sections,
      })),
      reusableBlocks: reusableDocs.map((b) => ({
        id: b._id ? b._id.toHexString() : "",
        name: b.name,
        category: b.category,
        ownerId: b.ownerId,
        createdAt: (b.createdAt ?? new Date()).toISOString(),
        section: b.section,
      })),
      mongoConnected: true,
    };
  } catch (error) {
    console.error("[site-config] Failed to load Studio state:", error);
    return {
      draftConfig: DEFAULT_SITE_CONFIG,
      publishedConfig: DEFAULT_SITE_CONFIG,
      draftVersion: 1,
      publishedVersion: 1,
      updatedAt: nowIso,
      publishedAt: nowIso,
      revisions: [],
      templates: STARTER_TEMPLATES.map((tpl) => ({ ...tpl, createdAt: nowIso })),
      reusableBlocks: [],
      mongoConnected: false,
    };
  }
}

export async function saveDraftConfig(
  config: SiteConfig,
  updatedBy: string,
  expectedVersion?: number
): Promise<{ updatedAt: Date; draftVersion: number }> {
  const validConfig = SiteConfigSchema.parse(config);
  const db = await getMongoDb();
  const col = db.collection<SiteConfigDoc>(COLLECTION_CONFIGS);
  const currentDoc = await ensureSiteConfigDoc();
  const currentVersion = currentDoc.draftVersion ?? 1;

  if (typeof expectedVersion === "number" && expectedVersion !== currentVersion) {
    throw new VersionConflictError(
      `Xung đột phiên bản (bạn đang ở v${expectedVersion}, máy chủ đang ở v${currentVersion}). Vui lòng tải lại bản mới.`,
      currentVersion
    );
  }

  const now = new Date();
  const filter =
    typeof expectedVersion === "number"
      ? {
          _id: MAIN_DOC_ID,
          $or: [{ draftVersion: expectedVersion }, { draftVersion: { $exists: false } }],
        }
      : { _id: MAIN_DOC_ID };

  const updated = await col.findOneAndUpdate(
    filter,
    {
      $set: {
        schemaVersion: 2,
        draftConfig: validConfig,
        updatedAt: now,
        updatedBy,
      },
      $setOnInsert: { ownerId: "system-admin" },
      $inc: { draftVersion: 1 },
    },
    { returnDocument: "after" }
  );

  if (!updated) {
    const latest = await col.findOne({ _id: MAIN_DOC_ID });
    throw new VersionConflictError(
      "Bản nháp vừa được cập nhật ở phiên khác. Vui lòng đồng bộ lại.",
      latest?.draftVersion ?? currentVersion
    );
  }

  return { updatedAt: now, draftVersion: updated.draftVersion ?? currentVersion + 1 };
}

export async function publishSiteConfig(
  config: SiteConfig,
  updatedBy: string,
  note = "Xuất bản từ Studio",
  actor?: AuthActor
): Promise<{ publishedAt: Date; draftVersion: number; publishedVersion: number; revision: StudioRevision }> {
  if (actor && !canPublishSite(actor.role)) {
    throw new ForbiddenError("Tài khoản Editor không có quyền xuất bản lên Production.");
  }

  const validConfig = SiteConfigSchema.parse(config);
  const db = await getMongoDb();
  const configsCol = db.collection<SiteConfigDoc>(COLLECTION_CONFIGS);
  const revCol = db.collection<SiteConfigRevisionDoc>(COLLECTION_REVISIONS);
  const current = await ensureSiteConfigDoc();

  const now = new Date();
  const nextDraftVer = (current.draftVersion ?? 1) + 1;
  const nextPubVer = (current.publishedVersion ?? 1) + 1;

  await configsCol.updateOne(
    { _id: MAIN_DOC_ID },
    {
      $set: {
        schemaVersion: 2,
        draftConfig: validConfig,
        publishedConfig: validConfig,
        draftVersion: nextDraftVer,
        publishedVersion: nextPubVer,
        updatedAt: now,
        publishedAt: now,
        updatedBy,
      },
    }
  );

  const insertResult = await revCol.insertOne({
    version: nextPubVer,
    config: validConfig,
    note,
    createdBy: updatedBy,
    ownerId: actor?.userId ?? "system-admin",
    createdAt: now,
  });

  const overflow = await revCol
    .find({}, { projection: { _id: 1 } })
    .sort({ createdAt: -1 })
    .skip(MAX_REVISIONS)
    .toArray();
  if (overflow.length > 0) {
    const staleIds = overflow.map((item) => item._id).filter((id): id is ObjectId => Boolean(id));
    if (staleIds.length > 0) {
      await revCol.deleteMany({ _id: { $in: staleIds } });
    }
  }

  return {
    publishedAt: now,
    draftVersion: nextDraftVer,
    publishedVersion: nextPubVer,
    revision: {
      id: insertResult.insertedId.toHexString(),
      version: nextPubVer,
      note,
      createdBy: updatedBy,
      createdAt: now.toISOString(),
      config: validConfig,
    },
  };
}

export async function listRevisionsPaginated(limit = 15, skip = 0) {
  const db = await getMongoDb();
  const revCol = db.collection<SiteConfigRevisionDoc>(COLLECTION_REVISIONS);
  const safeLimit = Math.min(50, Math.max(1, limit));
  const safeSkip = Math.max(0, skip);
  const [items, total] = await Promise.all([
    revCol.find({}).sort({ createdAt: -1 }).skip(safeSkip).limit(safeLimit).toArray(),
    revCol.countDocuments({}),
  ]);

  return {
    total,
    revisions: items.map((rev, idx) => ({
      id: rev._id ? rev._id.toHexString() : "",
      version: rev.version ?? total - safeSkip - idx,
      note: rev.note,
      createdBy: rev.createdBy,
      createdAt: (rev.createdAt ?? new Date()).toISOString(),
      config: sanitizeSiteConfig(rev.config),
    })),
  };
}

export async function rollbackToRevision(
  revisionId: string,
  updatedBy: string,
  mode: "draft" | "publish" = "publish",
  actor?: AuthActor
): Promise<{
  config: SiteConfig;
  draftVersion: number;
  publishedVersion?: number;
  publishedAt?: Date;
  revision?: StudioRevision;
  backupNote?: string;
}> {
  if (!ObjectId.isValid(revisionId)) {
    throw new Error("Mã phiên bản không hợp lệ.");
  }

  const db = await getMongoDb();
  const rev = await db
    .collection<SiteConfigRevisionDoc>(COLLECTION_REVISIONS)
    .findOne({ _id: new ObjectId(revisionId) });

  if (!rev) {
    throw new Error("Không tìm thấy phiên bản này trong lịch sử.");
  }

  const validConfig = sanitizeSiteConfig(rev.config);

  // Preserve current unsaved/unpublished draft in revision history before overwriting
  const currentDoc = await ensureSiteConfigDoc();
  const currentDraft = sanitizeSiteConfig(currentDoc.draftConfig);
  const draftChanged = JSON.stringify(currentDraft) !== JSON.stringify(validConfig);
  if (draftChanged) {
    await db.collection<SiteConfigRevisionDoc>(COLLECTION_REVISIONS).insertOne({
      version: currentDoc.draftVersion ?? 1,
      config: currentDraft,
      note: `Sao lưu nháp trước khi khôi phục (${rev.note})`,
      createdBy: updatedBy,
      ownerId: actor?.userId ?? "system-admin",
      createdAt: new Date(),
    });
  }

  if (mode === "draft") {
    const saved = await saveDraftConfig(validConfig, updatedBy);
    return {
      config: validConfig,
      draftVersion: saved.draftVersion,
      backupNote: draftChanged ? "Đã sao lưu bản nháp trước đó vào Lịch sử." : undefined,
    };
  }

  const published = await publishSiteConfig(
    validConfig,
    updatedBy,
    `Khôi phục bản lưu: ${rev.note}`,
    actor
  );
  return {
    config: validConfig,
    draftVersion: published.draftVersion,
    publishedVersion: published.publishedVersion,
    publishedAt: published.publishedAt,
    revision: published.revision,
    backupNote: draftChanged ? "Đã sao lưu bản nháp trước đó vào Lịch sử." : undefined,
  };
}

export async function listTemplates(actor: AuthActor, limit = 30, skip = 0) {
  await ensureStarterTemplates();
  const db = await getMongoDb();
  const col = db.collection<SiteTemplateDoc>(COLLECTION_TEMPLATES);
  const query =
    actor.role === "admin"
      ? {}
      : { $or: [{ isSystem: true }, { ownerId: actor.userId }] };
  const [docs, total] = await Promise.all([
    col.find(query).sort({ createdAt: -1 }).skip(Math.max(0, skip)).limit(Math.min(50, limit)).toArray(),
    col.countDocuments(query),
  ]);
  return {
    total,
    templates: docs.map((t) => ({
      id: t._id ? t._id.toHexString() : "",
      name: t.name,
      category: t.category,
      description: t.description,
      isSystem: t.isSystem,
      ownerId: t.ownerId,
      createdAt: (t.createdAt ?? new Date()).toISOString(),
      sections: t.sections,
    })),
  };
}

export async function createTemplate(
  actor: AuthActor,
  input: { name: string; category: string; description: string; sections: BuilderSection[] }
): Promise<BuilderTemplateDTO> {
  const db = await getMongoDb();
  const col = db.collection<SiteTemplateDoc>(COLLECTION_TEMPLATES);
  const now = new Date();
  const res = await col.insertOne({
    name: input.name,
    category: input.category,
    description: input.description,
    sections: input.sections,
    isSystem: false,
    ownerId: actor.userId,
    createdAt: now,
  });
  return {
    id: res.insertedId.toHexString(),
    name: input.name,
    category: input.category,
    description: input.description,
    isSystem: false,
    ownerId: actor.userId,
    createdAt: now.toISOString(),
    sections: input.sections,
  };
}

export async function deleteTemplate(actor: AuthActor, id: string) {
  if (!ObjectId.isValid(id)) throw new Error("Mã template không hợp lệ.");
  const db = await getMongoDb();
  const col = db.collection<SiteTemplateDoc>(COLLECTION_TEMPLATES);
  const target = await col.findOne({ _id: new ObjectId(id) });
  if (!target) throw new Error("Không tìm thấy template.");
  if (target.isSystem) {
    throw new ForbiddenError("Không thể xóa template hệ thống mặc định.");
  }
  if (!canAccessResource(actor, target.ownerId, target.isSystem)) {
    throw new ForbiddenError("Bạn không có quyền xóa template này.");
  }
  await col.deleteOne({ _id: target._id });
}

export async function listReusableBlocks(actor: AuthActor) {
  const db = await getMongoDb();
  const col = db.collection<ReusableBlockDoc>(COLLECTION_REUSABLE);
  const query =
    actor.role === "admin"
      ? {}
      : { $or: [{ ownerId: actor.userId }, { ownerId: "system-admin" }] };
  const docs = await col.find(query).sort({ createdAt: -1 }).limit(50).toArray();
  return docs.map((b) => ({
    id: b._id ? b._id.toHexString() : "",
    name: b.name,
    category: b.category,
    ownerId: b.ownerId,
    createdAt: (b.createdAt ?? new Date()).toISOString(),
    section: b.section,
  }));
}

export async function createReusableBlock(
  actor: AuthActor,
  input: { name: string; category: string; section: BuilderSection }
): Promise<ReusableBlockDTO> {
  const db = await getMongoDb();
  const col = db.collection<ReusableBlockDoc>(COLLECTION_REUSABLE);
  const now = new Date();
  const res = await col.insertOne({
    name: input.name,
    category: input.category,
    section: input.section,
    ownerId: actor.userId,
    createdAt: now,
  });
  return {
    id: res.insertedId.toHexString(),
    name: input.name,
    category: input.category,
    ownerId: actor.userId,
    createdAt: now.toISOString(),
    section: input.section,
  };
}

export async function deleteReusableBlock(actor: AuthActor, id: string) {
  if (!ObjectId.isValid(id)) throw new Error("Mã block không hợp lệ.");
  const db = await getMongoDb();
  const col = db.collection<ReusableBlockDoc>(COLLECTION_REUSABLE);
  const target = await col.findOne({ _id: new ObjectId(id) });
  if (!target) throw new Error("Không tìm thấy block tái sử dụng.");
  if (!canAccessResource(actor, target.ownerId, false)) {
    throw new ForbiddenError("Bạn không có quyền xóa block này.");
  }
  await col.deleteOne({ _id: target._id });
}
