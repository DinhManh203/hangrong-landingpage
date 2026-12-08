import { NextResponse } from "next/server";
import { guardBuilderApi } from "@/lib/api-guard";
import { deleteReusableBlock, ForbiddenError } from "@/lib/site-config-server";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await guardBuilderApi(request, {
    rateKey: "reusable-delete",
    maxPerMinute: 30,
  });
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  try {
    await deleteReusableBlock(guard.session, id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Không thể xóa block." },
      { status: 400 }
    );
  }
}
