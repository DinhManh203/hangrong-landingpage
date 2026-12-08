"use client";

import { useEffect, useState } from "react";
import { PageBuilderView } from "@/components/builder/page-builder-view";
import type { Breakpoint } from "@/lib/builder-schema";
import { DEFAULT_SITE_CONFIG } from "@/lib/default-site-config";
import type { SiteConfig } from "@/lib/site-config-schema";

export default function StudioPreviewPage() {
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [activeSlug, setActiveSlug] = useState<string>("/");
  const [breakpoint, setBreakpoint] = useState<Breakpoint>("desktop");

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      const data = event.data as
        | { type?: string; config?: SiteConfig; page?: string; breakpoint?: Breakpoint }
        | null;
      if (data?.type === "FS_PREVIEW_SYNC" && data.config && data.page) {
        setConfig(data.config);
        setActiveSlug(data.page);
        if (data.breakpoint) setBreakpoint(data.breakpoint);
      }
    }

    window.addEventListener("message", handleMessage);
    window.parent?.postMessage({ type: "FS_PREVIEW_READY" }, window.location.origin);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  const activePage =
    config.pages.find((p) => p.slug === activeSlug) ??
    config.pages[0] ??
    DEFAULT_SITE_CONFIG.pages[0];

  function handleNavigate(href: string) {
    window.parent?.postMessage({ type: "FS_PREVIEW_NAV", href }, window.location.origin);
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden">
      <PageBuilderView
        config={config}
        page={activePage}
        breakpoint={breakpoint}
        previewMode
        onPreviewNavigate={handleNavigate}
      />
    </div>
  );
}
