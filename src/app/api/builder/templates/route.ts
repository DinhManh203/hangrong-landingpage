import { NextResponse } from "next/server";
import { guardBuilderApi } from "@/lib/api-guard";
import { TemplatePayloadSchema } from "@/lib/builder-schema";
import { createTemplate, listTemplates } from "@/lib/site-config-server";

export async function GET(request: Request) {
  const guard = await guardBuilderApi(request, {
    rateKey: "templates-read",
    maxPerMinute: 120,
    requireMutationCsrf: false,
  });
  if (!guard.ok) return guard.response;

  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get("limit") ?? 30);
  const skip = Number(searchParams.get("skip") ?? 0);

  const data = await listTemplates(guard.session, limit, skip);
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const guard = await guardBuilderApi(request, {
    rateKey: "templates-write",
    maxPerMinute: 30,
  });
  if (!guard.ok) return guard.response;

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON không hợp lệ." }, { status: 400 });
  }

  const parsed = TemplatePayloadSchema.safeParse(json);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { error: first ? `${first.path.map(String).join(".")}: ${first.message}` : "Template không hợp lệ." },
      { status: 400 }
    );
  }

  const template = await createTemplate(guard.session, parsed.data);
  return NextResponse.json({ template }, { status: 201 });
}
