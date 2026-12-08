import { beforeEach, describe, expect, it } from "vitest";
import {
  createSignedSessionToken,
  verifyCredentials,
  verifySignedSessionToken,
} from "@/lib/auth-token";
import {
  sanitizeClassName,
  sanitizeElementId,
  sanitizePageSlug,
  sanitizeUrl,
  tokenizeSafeRichText,
} from "@/lib/sanitize";
import {
  canAccessResource,
  canPublishSite,
  checkRateLimit,
  resetRateLimitsForTests,
  verifySameOriginRequest,
} from "@/lib/security";
import { SiteConfigSchema } from "@/lib/site-config-schema";
import { DEFAULT_SITE_CONFIG } from "@/lib/default-site-config";

describe("Security Controls — XSS, URLs, Sanitization", () => {
  it("blocks javascript:, data:, vbscript: and obfuscated XSS URLs", () => {
    expect(sanitizeUrl("javascript:alert(1)")).toBe("#");
    expect(sanitizeUrl("java\nscript:alert(document.cookie)")).toBe("#");
    expect(sanitizeUrl("DATA:text/html,<script>alert(1)</script>")).toBe("#");
    expect(sanitizeUrl("vbscript:msgbox(1)")).toBe("#");
    expect(sanitizeUrl("//evil.com/phish")).toBe("#");
  });

  it("allows safe relative, anchor, http/https, and mailto URLs", () => {
    expect(sanitizeUrl("/tin-tuc")).toBe("/tin-tuc");
    expect(sanitizeUrl("#contact-cta")).toBe("#contact-cta");
    expect(sanitizeUrl("https://flavourstreet.vn/demo")).toBe("https://flavourstreet.vn/demo");
    expect(sanitizeUrl("mailto:hello@flavourstreet.vn")).toBe("mailto:hello@flavourstreet.vn");
  });

  it("strips raw HTML tags and unsafe link URLs from RichText tokens", () => {
    const tokens = tokenizeSafeRichText(
      'Xin chào <script>alert(1)</script> **đậm** [Bấm](javascript:evil())'
    );
    const joined = JSON.stringify(tokens);
    expect(joined).not.toContain("<script>");
    expect(joined).toContain("bold");
    const linkTok = tokens.find((t) => t.kind === "link");
    expect(linkTok).toEqual({ kind: "link", label: "Bấm", href: "#" });
  });

  it("sanitizes CSS className and HTML id strictly", () => {
    expect(sanitizeClassName('mx-auto text-white "onmouseover=alert(1)" <svg>')).toBe(
      "mx-auto text-white"
    );
    expect(sanitizeElementId("hero-1")).toBe("hero-1");
    expect(sanitizeElementId("1invalid<>")).toBe("");
    expect(sanitizePageSlug("Su Kien Moi!!")).toBe("/su-kien-moi");
  });

  it("rejects unexpected mass-assignment keys in strict SiteConfigSchema", () => {
    const payload = {
      ...DEFAULT_SITE_CONFIG,
      isAdmin: true,
      __malicious__: "hack",
    };
    const parsed = SiteConfigSchema.safeParse(payload);
    expect(parsed.success).toBe(false);
  });
});

describe("Security Controls — Auth, RBAC, IDOR, CSRF, Rate Limit", () => {
  beforeEach(() => {
    process.env.AUTH_SECRET = "unit-test-secret-0123456789abcdef";
    process.env.ADMIN_EMAIL = "admin@test.local";
    process.env.ADMIN_PASSWORD = "AdminPass!123";
    process.env.EDITOR_EMAIL = "editor@test.local";
    process.env.EDITOR_PASSWORD = "EditorPass!123";
    resetRateLimitsForTests();
  });

  it("signs, verifies, and rejects tampered or expired tokens", () => {
    const now = 1_700_000_000;
    const token = createSignedSessionToken("admin@test.local", "admin", now);
    const ok = verifySignedSessionToken(token, now + 60);
    expect(ok?.email).toBe("admin@test.local");
    expect(ok?.role).toBe("admin");

    // Expired
    expect(verifySignedSessionToken(token, now + 999_999)).toBeNull();

    // Tampered signature
    const [body, sig] = token.split(".");
    const tampered = `${body}.${sig.slice(0, -1)}X`;
    expect(verifySignedSessionToken(tampered, now + 60)).toBeNull();
  });

  it("prevents privilege escalation when editor tries to forge admin role", () => {
    const cred = verifyCredentials("editor@test.local", "EditorPass!123");
    expect(cred.valid).toBe(true);
    if (cred.valid) expect(cred.role).toBe("editor");

    // Even if signed token claims admin role on editor email, verifier enforces configured server role
    const now = 1_700_000_000;
    const forgedRoleToken = createSignedSessionToken("editor@test.local", "admin", now);
    const verified = verifySignedSessionToken(forgedRoleToken, now + 10);
    expect(verified?.role).toBe("editor");
    expect(canPublishSite(verified!.role)).toBe(false);
  });

  it("enforces ownership (IDOR prevention) on non-admin resources and system templates", () => {
    const editorActor = { userId: "usr_editor1", email: "editor@test.local", role: "editor" as const };
    const adminActor = { userId: "usr_admin1", email: "admin@test.local", role: "admin" as const };

    expect(canAccessResource(editorActor, "usr_editor1", false)).toBe(true);
    expect(canAccessResource(editorActor, "usr_other", false)).toBe(false);
    expect(canAccessResource(editorActor, "usr_editor1", true)).toBe(false);
    expect(canAccessResource(adminActor, "usr_other", true)).toBe(true);
  });

  it("rejects cross-origin CSRF requests while allowing same-origin", () => {
    const badOriginReq = new Request("http://localhost:3000/api/builder/publish", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "https://attacker.example",
      },
    });
    expect(verifySameOriginRequest(badOriginReq).ok).toBe(false);

    const crossSiteReq = new Request("http://localhost:3000/api/builder/publish", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        "sec-fetch-site": "cross-site",
      },
    });
    expect(verifySameOriginRequest(crossSiteReq).ok).toBe(false);

    const goodReq = new Request("http://localhost:3000/api/builder/publish", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "http://localhost:3000",
        "sec-fetch-site": "same-origin",
      },
    });
    expect(verifySameOriginRequest(goodReq).ok).toBe(true);
  });

  it("enforces sliding-window rate limiting", () => {
    const t0 = 1_000_000;
    expect(checkRateLimit("publish:u1", 2, 60_000, t0).allowed).toBe(true);
    expect(checkRateLimit("publish:u1", 2, 60_000, t0 + 100).allowed).toBe(true);
    const blocked = checkRateLimit("publish:u1", 2, 60_000, t0 + 200);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterMs).toBeGreaterThan(0);
  });
});
