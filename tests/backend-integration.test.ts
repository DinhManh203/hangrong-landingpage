import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createSectionPreset } from "@/lib/builder-presets";
import { DEFAULT_SITE_CONFIG } from "@/lib/default-site-config";
import { createSignedSessionToken } from "@/lib/auth-token";
import { resetRateLimitsForTests } from "@/lib/security";

// Load .env.local variables if running inside Vitest
const envLocalPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envLocalPath)) {
  const lines = fs.readFileSync(envLocalPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq > 0) {
      const k = trimmed.slice(0, eq).trim();
      const v = trimmed.slice(eq + 1).trim();
      if (!process.env[k]) process.env[k] = v;
    }
  }
}

let activeCookieValue: string | undefined;

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === "fs_admin_session" && activeCookieValue ? { value: activeCookieValue } : undefined,
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

vi.mock("next/cache", () => ({
  io: async () => {},
  cacheLife: () => {},
  cacheTag: () => {},
  revalidateTag: vi.fn(),
  updateTag: vi.fn(),
}));

import { PUT as autosavePut } from "@/app/api/builder/autosave/route";
import { POST as publishPost } from "@/app/api/builder/publish/route";
import { POST as mediaPost } from "@/app/api/media/route";
import { getMongoDb } from "@/lib/mongodb";
import {
  createTemplate,
  deleteTemplate,
  ForbiddenError,
  listTemplates,
} from "@/lib/site-config-server";

describe("Backend API & Real MongoDB Integration", () => {
  const createdTemplateIds: string[] = [];

  beforeAll(() => {
    process.env.AUTH_SECRET = process.env.AUTH_SECRET || "unit-test-secret-0123456789abcdef";
    process.env.ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@flavourstreet.vn";
    process.env.ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "AdminPass!123";
    process.env.EDITOR_EMAIL = "editor@flavourstreet.vn";
    process.env.EDITOR_PASSWORD = "EditorPass!123";
    resetRateLimitsForTests();
  });

  afterAll(async () => {
    if (!process.env.MONGODB_URI) return;
    try {
      const db = await getMongoDb();
      await db.collection("site_configs").deleteOne({ _id: "vitest_concurrency_probe" as never });
      const adminActor = {
        userId: "vitest-cleanup",
        email: process.env.ADMIN_EMAIL!,
        role: "admin" as const,
      };
      for (const id of createdTemplateIds) {
        await deleteTemplate(adminActor, id).catch(() => {});
      }
    } catch {
      // Ignore cleanup errors
    }
  });

  it("rejects unauthenticated autosave (401), CSRF cross-origin (403), and invalid config payload (400)", async () => {
    activeCookieValue = undefined;
    const req401 = new Request("http://localhost:3000/api/builder/autosave", {
      method: "PUT",
      headers: { host: "localhost:3000", "content-type": "application/json" },
      body: JSON.stringify({ config: DEFAULT_SITE_CONFIG }),
    });
    expect((await autosavePut(req401)).status).toBe(401);

    activeCookieValue = createSignedSessionToken(process.env.ADMIN_EMAIL!, "admin");
    const reqCsrf = new Request("http://localhost:3000/api/builder/autosave", {
      method: "PUT",
      headers: {
        host: "localhost:3000",
        origin: "https://evil-attacker.example",
        "content-type": "application/json",
      },
      body: JSON.stringify({ config: DEFAULT_SITE_CONFIG }),
    });
    expect((await autosavePut(reqCsrf)).status).toBe(403);

    const reqInvalid = new Request("http://localhost:3000/api/builder/autosave", {
      method: "PUT",
      headers: {
        host: "localhost:3000",
        origin: "http://localhost:3000",
        "content-type": "application/json",
      },
      body: JSON.stringify({ config: { ...DEFAULT_SITE_CONFIG, theme: { skyFrom: "not-hex" } } }),
    });
    expect((await autosavePut(reqInvalid)).status).toBe(400);
  });

  it("blocks Editor role from publishing to production (403 Forbidden)", async () => {
    activeCookieValue = createSignedSessionToken("editor@flavourstreet.vn", "editor");
    const req = new Request("http://localhost:3000/api/builder/publish", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "http://localhost:3000",
        "content-type": "application/json",
      },
      body: JSON.stringify({ config: DEFAULT_SITE_CONFIG }),
    });
    const res = await publishPost(req);
    expect(res.status).toBe(403);
  });

  it("rejects dangerous MIME uploads (.svg / html) on /api/media", async () => {
    activeCookieValue = createSignedSessionToken(process.env.ADMIN_EMAIL!, "admin");
    const formData = new FormData();
    formData.append(
      "file",
      new File(['<svg onload="alert(1)"></svg>'], "xss.svg", { type: "image/svg+xml" })
    );

    const req = new Request("http://localhost:3000/api/media", {
      method: "POST",
      headers: { host: "localhost:3000", origin: "http://localhost:3000" },
      body: formData,
    });
    const res = await mediaPost(req);
    expect(res.status).toBe(400);
  });

  it("verifies real MongoDB ping, template ownership/IDOR check, and optimistic locking", async () => {
    if (!process.env.MONGODB_URI) return;

    const db = await getMongoDb();
    const ping = await db.admin().ping();
    expect(ping.ok).toBe(1);

    // 1. Optimistic Concurrency check on isolated probe doc
    const col = db.collection<{ _id: string; draftVersion: number }>("site_configs");
    await col.deleteOne({ _id: "vitest_concurrency_probe" });
    await col.insertOne({ _id: "vitest_concurrency_probe", draftVersion: 1 });

    const firstWrite = await col.findOneAndUpdate(
      { _id: "vitest_concurrency_probe", draftVersion: 1 },
      { $inc: { draftVersion: 1 } },
      { returnDocument: "after" }
    );
    expect(firstWrite?.draftVersion).toBe(2);

    const staleWrite = await col.findOneAndUpdate(
      { _id: "vitest_concurrency_probe", draftVersion: 1 },
      { $inc: { draftVersion: 1 } },
      { returnDocument: "after" }
    );
    expect(staleWrite).toBeNull();

    // 2. Real Template persistence & IDOR denial
    const ownerA = { userId: "usr_ownerA", email: "a@test.local", role: "editor" as const };
    const attackerB = { userId: "usr_attackerB", email: "b@test.local", role: "editor" as const };

    const tpl = await createTemplate(ownerA, {
      name: "Vitest Probe Template",
      category: "Tùy chỉnh",
      description: "Automated test template",
      sections: [createSectionPreset("hero")],
    });
    createdTemplateIds.push(tpl.id);

    const listA = await listTemplates(ownerA);
    expect(listA.templates.some((t) => t.id === tpl.id)).toBe(true);

    await expect(deleteTemplate(attackerB, tpl.id)).rejects.toBeInstanceOf(ForbiddenError);
    await deleteTemplate(ownerA, tpl.id);
    const listAfter = await listTemplates(ownerA);
    expect(listAfter.templates.some((t) => t.id === tpl.id)).toBe(false);
  });
});
