export type UserRole = "admin" | "editor";

export interface AuthActor {
  userId: string;
  email: string;
  role: UserRole;
}

const rateBuckets = new Map<string, number[]>();
const MAX_TRACKED_KEYS = 2000;

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
  nowMs = Date.now()
): { allowed: boolean; remaining: number; retryAfterMs: number } {
  const cutoff = nowMs - windowMs;
  const existing = (rateBuckets.get(key) ?? []).filter((ts) => ts > cutoff);

  if (existing.length >= maxRequests) {
    const oldest = existing[0] ?? nowMs;
    rateBuckets.set(key, existing);
    return {
      allowed: false,
      remaining: 0,
      retryAfterMs: Math.max(0, oldest + windowMs - nowMs),
    };
  }

  existing.push(nowMs);
  if (rateBuckets.size > MAX_TRACKED_KEYS) {
    const firstKey = rateBuckets.keys().next().value;
    if (firstKey) rateBuckets.delete(firstKey);
  }
  rateBuckets.set(key, existing);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.length),
    retryAfterMs: 0,
  };
}

export function resetRateLimitsForTests() {
  rateBuckets.clear();
}

export function verifySameOriginRequest(request: Request): { ok: true } | { ok: false; reason: string } {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return { ok: false, reason: "Yêu cầu cross-site bị từ chối (CSRF protection)." };
  }

  const host =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host")?.trim();

  if (!host) {
    return { ok: true };
  }

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        return { ok: false, reason: "Origin không khớp với máy chủ (CSRF check)." };
      }
    } catch {
      return { ok: false, reason: "Origin không hợp lệ." };
    }
    return { ok: true };
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const refHost = new URL(referer).host;
      if (refHost !== host) {
        return { ok: false, reason: "Referer không khớp với máy chủ (CSRF check)." };
      }
    } catch {
      return { ok: false, reason: "Referer không hợp lệ." };
    }
  }

  return { ok: true };
}

export function canAccessResource(
  actor: AuthActor,
  resourceOwnerId: string | undefined | null,
  isSystem = false
): boolean {
  if (actor.role === "admin") return true;
  if (isSystem) return false;
  if (!resourceOwnerId) return false;
  return actor.userId === resourceOwnerId;
}

export function canPublishSite(role: UserRole): boolean {
  return role === "admin";
}
