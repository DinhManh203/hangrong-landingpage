import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/studio/login-form";
import { getAdminSession, isAdminAuthConfigured } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Đăng nhập Studio | Flavour Street",
  robots: { index: false, follow: false },
};

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const rawNext = typeof params.next === "string" ? params.next.trim() : "/tuy-bien";
  const nextPath =
    rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/tuy-bien";

  const session = await getAdminSession();
  if (session) {
    redirect(nextPath);
  }

  return <LoginForm nextPath={nextPath} authConfigured={isAdminAuthConfigured()} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-b from-[#0e4990] via-[#1c5ca1] to-[#68a7cd] px-5 py-12">
      <Suspense
        fallback={
          <div className="h-96 w-full max-w-md animate-pulse rounded-3xl border-[3px] border-[#4a2511] bg-[#fff8eb]/80" />
        }
      >
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
