import { NextResponse } from "next/server";
import { z } from "zod";
import { guardBuilderApi } from "@/lib/api-guard";
import { SiteConfigSchema } from "@/lib/site-config-schema";
import { saveDraftConfig, VersionConflictError } from "@/lib/site-config-server";

const AutosaveBodySchema = z.object({
  config: SiteConfigSchema,
  expectedVersion: z.number().int().min(1).optional(),
});

export async function PUT(request: Request) {
  const guard = await guardBuilderApi(request, {
    rateKey: "autosave",
    maxPerMinute: 90,
  });
  if (!guard.ok) return guard.response;

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON không hợp lệ." }, { status: 400 });
  }

  const parsed = AutosaveBodySchema.safeParse(json);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { error: first ? `${first.path.map(String).join(".")}: ${first.message}` : "Dữ liệu không hợp lệ." },
      { status: 400 }
    );
  }

  try {
    const saved = await saveDraftConfig(
      parsed.data.config,
      guard.session.email,
      parsed.data.expectedVersion
    );
    return NextResponse.json({
      ok: true,
      draftVersion: saved.draftVersion,
      updatedAt: saved.updatedAt.toISOString(),
    });
  } catch (error) {
    if (error instanceof VersionConflictError) {
      return NextResponse.json(
        { error: error.message, currentVersion: error.currentVersion },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi lưu bản nháp." },
      { status: 500 }
    );
  }
}
