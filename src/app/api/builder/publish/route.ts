import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { guardBuilderApi } from "@/lib/api-guard";
import { SiteConfigSchema } from "@/lib/site-config-schema";
import {
  ForbiddenError,
  publishSiteConfig,
  SITE_CONFIG_CACHE_TAG,
} from "@/lib/site-config-server";

const PublishBodySchema = z.object({
  config: SiteConfigSchema,
  note: z.string().max(120).optional(),
});

export async function POST(request: Request) {
  const guard = await guardBuilderApi(request, {
    rateKey: "publish",
    maxPerMinute: 30,
    requirePublishRole: true,
  });
  if (!guard.ok) return guard.response;

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON không hợp lệ." }, { status: 400 });
  }

  const parsed = PublishBodySchema.safeParse(json);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { error: first ? `${first.path.map(String).join(".")}: ${first.message}` : "Cấu hình không hợp lệ." },
      { status: 400 }
    );
  }

  try {
    const res = await publishSiteConfig(
      parsed.data.config,
      guard.session.email,
      parsed.data.note?.trim() || "Xuất bản từ Studio API",
      guard.session
    );
    revalidateTag(SITE_CONFIG_CACHE_TAG, { expire: 0 });
    return NextResponse.json({
      ok: true,
      draftVersion: res.draftVersion,
      publishedVersion: res.publishedVersion,
      publishedAt: res.publishedAt.toISOString(),
      revision: res.revision,
    });
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Không thể xuất bản." },
      { status: 500 }
    );
  }
}
