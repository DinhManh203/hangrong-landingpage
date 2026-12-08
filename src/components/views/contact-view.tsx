"use client";

import { PageBuilderView } from "@/components/builder/page-builder-view";
import { DEFAULT_SITE_CONFIG } from "@/lib/default-site-config";
import type { SiteConfig } from "@/lib/site-config-schema";

export interface ContactViewProps {
  config: SiteConfig;
  previewMode?: boolean;
  onPreviewNavigate?: (href: string) => void;
}

export function ContactView({ config, previewMode = false, onPreviewNavigate }: ContactViewProps) {
  const page =
    config.pages?.find((p) => p.slug === "/lien-he") ?? DEFAULT_SITE_CONFIG.pages[3];
  return (
    <PageBuilderView
      config={config}
      page={page}
      previewMode={previewMode}
      onPreviewNavigate={onPreviewNavigate}
    />
  );
}
