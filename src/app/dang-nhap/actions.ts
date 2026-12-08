"use server";

import { redirect } from "next/navigation";
import {
  isAdminAuthConfigured,
  setAdminSessionCookie,
  verifyCredentials,
} from "@/lib/auth";

export interface LoginActionState {
  error: string | null;
}

function sanitizeNextPath(rawNext: unknown): string {
  if (typeof rawNext !== "string") return "/tuy-bien";
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return "/tuy-bien";
  }
  return trimmed;
}

export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  if (!isAdminAuthConfigured()) {
    return {
      error: "Thiếu cấu hình AUTH_SECRET, ADMIN_EMAIL hoặc ADMIN_PASSWORD trên máy chủ.",
    };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const nextPath = sanitizeNextPath(formData.get("next"));

  if (!email || !password) {
    return { error: "Vui lòng nhập đầy đủ email và mật khẩu." };
  }

  const verified = verifyCredentials(email, password);
  if (!verified.valid) {
    return { error: "Email hoặc mật khẩu quản trị không chính xác." };
  }

  await setAdminSessionCookie(verified.email, verified.role);
  redirect(nextPath);
}
