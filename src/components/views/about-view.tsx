"use client";

import { PageBuilderView } from "@/components/builder/page-builder-view";
import { DEFAULT_SITE_CONFIG } from "@/lib/default-site-config";
import type { SiteConfig } from "@/lib/site-config-schema";

export interface AboutViewProps {
  config: SiteConfig;
  previewMode?: boolean;
  onPreviewNavigate?: (href: string) => void;
}

export function AboutView({ config, previewMode = false, onPreviewNavigate }: AboutViewProps) {
  const page =
    config.pages?.find((p) => p.slug === "/ve-chung-toi") ?? DEFAULT_SITE_CONFIG.pages[2];
  return (
    <PageBuilderView
      config={config}
      page={page}
      previewMode={previewMode}
      onPreviewNavigate={onPreviewNavigate}
    />
  );
}
