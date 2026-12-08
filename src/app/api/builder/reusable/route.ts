import { NextResponse } from "next/server";
import { guardBuilderApi } from "@/lib/api-guard";
import { ReusableBlockPayloadSchema } from "@/lib/builder-schema";
import { createReusableBlock, listReusableBlocks } from "@/lib/site-config-server";

export async function GET(request: Request) {
  const guard = await guardBuilderApi(request, {
    rateKey: "reusable-read",
    maxPerMinute: 120,
    requireMutationCsrf: false,
  });
  if (!guard.ok) return guard.response;

  const blocks = await listReusableBlocks(guard.session);
  return NextResponse.json({ blocks });
}

export async function POST(request: Request) {
  const guard = await guardBuilderApi(request, {
    rateKey: "reusable-write",
    maxPerMinute: 30,
  });
  if (!guard.ok) return guard.response;

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON không hợp lệ." }, { status: 400 });
  }

  const parsed = ReusableBlockPayloadSchema.safeParse(json);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { error: first ? `${first.path.map(String).join(".")}: ${first.message}` : "Block không hợp lệ." },
      { status: 400 }
    );
  }

  const block = await createReusableBlock(guard.session, parsed.data);
  return NextResponse.json({ block }, { status: 201 });
}
