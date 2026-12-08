import "server-only";

import { NextResponse } from "next/server";
import { type AdminSession, getAdminSession } from "./auth";
import { isMongoConfigured } from "./mongodb";
import {
  canPublishSite,
  checkRateLimit,
  verifySameOriginRequest,
} from "./security";

export interface GuardOptions {
  rateKey: string;
  maxPerMinute: number;
  requireMutationCsrf?: boolean;
  requirePublishRole?: boolean;
  requireMongo?: boolean;
}

export type GuardResult =
  | { ok: true; session: AdminSession }
  | { ok: false; response: NextResponse };

export async function guardBuilderApi(
  request: Request,
  options: GuardOptions
): Promise<GuardResult> {
  if (options.requireMutationCsrf !== false && request.method !== "GET" && request.method !== "HEAD") {
    const csrf = verifySameOriginRequest(request);
    if (!csrf.ok) {
      return {
        ok: false,
        response: NextResponse.json({ error: csrf.reason }, { status: 403 }),
      };
    }
  }

  const session = await getAdminSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Chưa đăng nhập hoặc phiên hết hạn." }, { status: 401 }),
    };
  }

  const limit = checkRateLimit(
    `${options.rateKey}:${session.userId}`,
    options.maxPerMinute,
    60_000
  );
  if (!limit.allowed) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Bạn thao tác quá nhanh. Vui lòng thử lại sau vài giây." },
        {
          status: 429,
          headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) },
        }
      ),
    };
  }

  if (options.requirePublishRole && !canPublishSite(session.role)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Tài khoản Editor không có quyền xuất bản lên Production." },
        { status: 403 }
      ),
    };
  }

  if (options.requireMongo !== false && !isMongoConfigured()) {
    return {
      ok: false,
      response: NextResponse.json({ error: "MONGODB_URI chưa được cấu hình." }, { status: 503 }),
    };
  }

  return { ok: true, session };
}
