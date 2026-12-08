import "server-only";

import { io } from "next/cache";
import { cookies } from "next/headers";
import {
  createSignedSessionToken,
  getEnvAuthConfig,
  SESSION_TTL_SECONDS,
  type SessionPayload,
  verifyCredentials,
  verifySignedSessionToken,
} from "./auth-token";
import type { UserRole } from "./security";

export const ADMIN_COOKIE_NAME = "fs_admin_session";
export type AdminSession = SessionPayload;

export function isAdminAuthConfigured(): boolean {
  return getEnvAuthConfig().configured;
}

export function verifyAdminCredentials(emailInput: string, passwordInput: string): boolean {
  return verifyCredentials(emailInput, passwordInput).valid;
}

export { verifyCredentials };

export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  await io();
  return verifySignedSessionToken(store.get(ADMIN_COOKIE_NAME)?.value);
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("Phiên đăng nhập quản trị không hợp lệ hoặc đã hết hạn.");
  }
  return session;
}

export async function setAdminSessionCookie(email: string, role: UserRole = "admin") {
  const store = await cookies();
  store.set(ADMIN_COOKIE_NAME, createSignedSessionToken(email, role), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearAdminSessionCookie() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE_NAME);
}
