import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { UserRole } from "./security";

export interface SessionPayload {
  userId: string;
  email: string;
  role: UserRole;
  exp: number;
}

export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

export function sha256Equal(left: string, right: string): boolean {
  const a = createHash("sha256").update(left).digest();
  const b = createHash("sha256").update(right).digest();
  return timingSafeEqual(a, b);
}

function deriveUserId(email: string): string {
  return `usr_${createHash("sha256").update(email.trim().toLowerCase()).digest("hex").slice(0, 12)}`;
}

export function getEnvAuthConfig() {
  const secret = process.env.AUTH_SECRET?.trim() || "";
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || "";
  const adminPassword = process.env.ADMIN_PASSWORD || "";
  const editorEmail = process.env.EDITOR_EMAIL?.trim().toLowerCase() || "";
  const editorPassword = process.env.EDITOR_PASSWORD || "";
  return {
    secret,
    adminEmail,
    adminPassword,
    editorEmail,
    editorPassword,
    configured: Boolean(secret && adminEmail && adminPassword),
  };
}

export function verifyCredentials(
  emailInput: string,
  passwordInput: string
): { valid: true; email: string; role: UserRole; userId: string } | { valid: false } {
  const cfg = getEnvAuthConfig();
  if (!cfg.configured) return { valid: false };
  const cleanEmail = emailInput.trim().toLowerCase();

  if (sha256Equal(cleanEmail, cfg.adminEmail) && sha256Equal(passwordInput, cfg.adminPassword)) {
    return { valid: true, email: cfg.adminEmail, role: "admin", userId: deriveUserId(cfg.adminEmail) };
  }

  if (
    cfg.editorEmail &&
    cfg.editorPassword &&
    sha256Equal(cleanEmail, cfg.editorEmail) &&
    sha256Equal(passwordInput, cfg.editorPassword)
  ) {
    return {
      valid: true,
      email: cfg.editorEmail,
      role: "editor",
      userId: deriveUserId(cfg.editorEmail),
    };
  }

  return { valid: false };
}

function signPayload(encodedPayload: string, secret: string): string {
  return createHmac("sha256", secret).update(encodedPayload).digest("base64url");
}

export function createSignedSessionToken(
  email: string,
  role: UserRole = "admin",
  nowSeconds = Math.floor(Date.now() / 1000)
): string {
  const { secret } = getEnvAuthConfig();
  if (!secret) throw new Error("AUTH_SECRET is not configured");
  const normalized = email.trim().toLowerCase();
  const payload: SessionPayload = {
    userId: deriveUserId(normalized),
    email: normalized,
    role,
    exp: nowSeconds + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(encoded, secret);
  return `${encoded}.${sig}`;
}

export function verifySignedSessionToken(
  token: string | undefined,
  nowSeconds = Math.floor(Date.now() / 1000)
): SessionPayload | null {
  if (!token) return null;
  const cfg = getEnvAuthConfig();
  if (!cfg.configured) return null;

  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  if (!encoded || !providedSig) return null;

  const expectedSig = signPayload(encoded, cfg.secret);
  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as Partial<SessionPayload>;
    if (!parsed?.email || typeof parsed.exp !== "number") return null;
    if (parsed.exp <= nowSeconds) return null;

    const cleanEmail = parsed.email.trim().toLowerCase();
    let expectedRole: UserRole | null = null;
    if (sha256Equal(cleanEmail, cfg.adminEmail)) {
      expectedRole = "admin";
    } else if (cfg.editorEmail && sha256Equal(cleanEmail, cfg.editorEmail)) {
      expectedRole = "editor";
    }
    if (!expectedRole) return null;

    // Enforce server-configured role to prevent any tampered role escalation inside payload
    return {
      userId: deriveUserId(cleanEmail),
      email: cleanEmail,
      role: expectedRole,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}
