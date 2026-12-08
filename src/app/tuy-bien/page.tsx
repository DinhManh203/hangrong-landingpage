import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { VisualStudio } from "@/components/studio/visual-studio";
import { getAdminSession } from "@/lib/auth";
import { getStudioState } from "@/lib/site-config-server";

export const metadata: Metadata = {
  title: "Studio Tùy Biến | Flavour Street",
  robots: { index: false, follow: false },
};

async function StudioGate() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/dang-nhap?next=/tuy-bien");
  }

  const studioState = await getStudioState(session.userId);
  return (
    <VisualStudio
      initialState={studioState}
      actor={{ userId: session.userId, email: session.email, role: session.role }}
    />
  );
}

export default function StudioPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-slate-950 font-[system-ui,-apple-system,sans-serif] text-sm font-semibold text-slate-300">
          Đang tải Flavour Studio Pro từ MongoDB...
        </div>
      }
    >
      <StudioGate />
    </Suspense>
  );
}
