import { NextResponse } from "next/server";
import { guardBuilderApi } from "@/lib/api-guard";
import { listRevisionsPaginated } from "@/lib/site-config-server";

export async function GET(request: Request) {
  const guard = await guardBuilderApi(request, {
    rateKey: "revisions-read",
    maxPerMinute: 60,
    requireMutationCsrf: false,
  });
  if (!guard.ok) return guard.response;

  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get("limit") ?? 15);
  const skip = Number(searchParams.get("skip") ?? 0);

  const data = await listRevisionsPaginated(limit, skip);
  return NextResponse.json(data);
}
