"use client";

import { useActionState } from "react";
import { ArrowLeft, KeyRound, LockKeyhole, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { type LoginActionState, loginAction } from "@/app/dang-nhap/actions";
import { Button } from "@/components/ui/button";

const INITIAL_STATE: LoginActionState = { error: null };

export function LoginForm({
  nextPath,
  authConfigured,
}: {
  nextPath: string;
  authConfigured: boolean;
}) {
  const [state, formAction, isPending] = useActionState(loginAction, INITIAL_STATE);

  return (
    <div className="w-full max-w-md rounded-3xl border-[3px] border-[#4a2511] bg-[#fff8eb] p-7 text-[#4a2511] shadow-[0_10px_0_#4a2511] sm:p-8">
      <div className="flex flex-col items-center text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl border-[3px] border-[#4a2511] bg-[#fde68a] shadow-[0_4px_0_#4a2511]">
          <LockKeyhole className="size-7 text-[#4a2511]" />
        </div>
        <h1 className="mt-4 text-3xl font-bold">Studio Quản Trị</h1>
        <p className="mt-1.5 font-[system-ui,-apple-system,sans-serif] text-sm text-[#6b4423]">
          Đăng nhập để tùy biến giao diện, nội dung &amp; bài viết trực tiếp trên web.
        </p>
      </div>

      {!authConfigured && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-2xl border-2 border-[#c2410c]/50 bg-[#ffedd5] p-3.5 font-[system-ui,-apple-system,sans-serif] text-xs font-medium text-[#9a3412]"
        >
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          <span>
            Chưa phát hiện biến môi trường `AUTH_SECRET`, `ADMIN_EMAIL` hoặc `ADMIN_PASSWORD`.
            Hãy kiểm tra `.env.local`.
          </span>
        </div>
      )}

      <form
        action={formAction}
        className="mt-6 flex flex-col gap-4 font-[system-ui,-apple-system,sans-serif]"
      >
        <input type="hidden" name="next" value={nextPath} />

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-bold text-[#4a2511]">Email quản trị</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            className="h-11 w-full rounded-xl border-2 border-[#4a2511]/35 bg-white px-3.5 text-sm text-[#4a2511] placeholder:text-[#9c7a5c] focus:border-[#4a2511] focus:outline-none focus:ring-3 focus:ring-[#f59e0b]/40"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-bold text-[#4a2511]">Mật khẩu</span>
          <input
            type="password"
            name="password"
            required
            autoComplete="current-password"
            className="h-11 w-full rounded-xl border-2 border-[#4a2511]/35 bg-white px-3.5 text-sm text-[#4a2511] placeholder:text-[#9c7a5c] focus:border-[#4a2511] focus:outline-none focus:ring-3 focus:ring-[#f59e0b]/40"
          />
        </label>

        {state.error && (
          <p
            role="alert"
            className="rounded-xl border-2 border-[#c2410c]/40 bg-[#ffedd5] px-3.5 py-2.5 text-xs font-semibold text-[#9a3412]"
          >
            {state.error}
          </p>
        )}

        <Button
          type="submit"
          disabled={isPending || !authConfigured}
          className="mt-1 h-12 w-full cursor-pointer gap-2 rounded-full border-[3px] border-[#4a2511] bg-[#f59e0b] text-base font-bold text-[#4a2511] shadow-[0_4px_0_#4a2511] transition-all hover:bg-[#fbbf24] active:translate-y-0.5 active:shadow-[0_2px_0_#4a2511] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <KeyRound className="size-4" />
          <span>{isPending ? "Đang xác thực..." : "Đăng nhập Studio"}</span>
        </Button>
      </form>

      <div className="mt-5 border-t border-[#4a2511]/15 pt-4 text-center font-[system-ui,-apple-system,sans-serif]">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6b4423] transition-colors hover:text-[#4a2511]"
        >
          <ArrowLeft className="size-3.5" />
          <span>Quay về trang chủ Flavour Street</span>
        </Link>
      </div>
    </div>
  );
}
