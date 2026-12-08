import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { guardBuilderApi } from "@/lib/api-guard";
import {
  ForbiddenError,
  rollbackToRevision,
  SITE_CONFIG_CACHE_TAG,
} from "@/lib/site-config-server";

const RestoreBodySchema = z.object({
  revisionId: z.string().min(1),
  mode: z.enum(["draft", "publish"]).default("draft"),
});

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON không hợp lệ." }, { status: 400 });
  }

  const parsed = RestoreBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Tham số khôi phục không hợp lệ." }, { status: 400 });
  }

  const guard = await guardBuilderApi(request, {
    rateKey: "restore",
    maxPerMinute: 20,
    requirePublishRole: parsed.data.mode === "publish",
  });
  if (!guard.ok) return guard.response;

  try {
    const res = await rollbackToRevision(
      parsed.data.revisionId,
      guard.session.email,
      parsed.data.mode,
      guard.session
    );
    if (parsed.data.mode === "publish") {
      revalidateTag(SITE_CONFIG_CACHE_TAG, { expire: 0 });
    }
    return NextResponse.json({
      ok: true,
      config: res.config,
      draftVersion: res.draftVersion,
      publishedVersion: res.publishedVersion,
      publishedAt: res.publishedAt?.toISOString(),
      revision: res.revision,
      backupNote: res.backupNote,
    });
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Không thể khôi phục." },
      { status: 400 }
    );
  }
}
