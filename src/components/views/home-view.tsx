"use client";

import { PageBuilderView } from "@/components/builder/page-builder-view";
import { DEFAULT_SITE_CONFIG } from "@/lib/default-site-config";
import type { SiteConfig } from "@/lib/site-config-schema";

export interface PageViewProps {
  config: SiteConfig;
  previewMode?: boolean;
  onPreviewNavigate?: (href: string) => void;
}

export function HomeView({ config, previewMode = false, onPreviewNavigate }: PageViewProps) {
  const page =
    config.pages?.find((p) => p.slug === "/") ?? DEFAULT_SITE_CONFIG.pages[0];
  return (
    <PageBuilderView
      config={config}
      page={page}
      previewMode={previewMode}
      onPreviewNavigate={onPreviewNavigate}
    />
  );
}
