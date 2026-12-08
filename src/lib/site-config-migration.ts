import type { BuilderPage, BuilderSection } from "./builder-schema";
import { DEFAULT_SITE_CONFIG } from "./default-site-config";
import { type SiteConfig, SiteConfigSchema } from "./site-config-schema";

function mergeRecord<T extends Record<string, unknown>>(base: T, raw: unknown): T {
  if (!raw || typeof raw !== "object") return base;
  return { ...base, ...(raw as Record<string, unknown>) };
}

function buildLegacyAboutSections(config: SiteConfig): BuilderSection[] {
  const map: Record<string, { name: string; nativeModule: BuilderSection["nativeModule"] }> = {
    hero: { name: "Hero giới thiệu", nativeModule: "about-hero" },
    story: { name: "Our Story (Câu chuyện)", nativeModule: "about-story" },
    values: { name: "Mission & Values", nativeModule: "about-values" },
    showcase: { name: "Games Showcase", nativeModule: "about-showcase" },
    team: { name: "Team (Đội ngũ)", nativeModule: "about-team" },
    cta: { name: "Contact CTA", nativeModule: "about-cta" },
  };
  return config.about.sections.map((s) => ({
    id: `sec-about-${s.id}`,
    name: map[s.id]?.name ?? s.label,
    presetType: "native-about",
    nativeModule: map[s.id]?.nativeModule,
    styles: { base: { visible: s.visible } },
    elements: [],
  }));
}

function buildLegacyNewsSections(config: SiteConfig): BuilderSection[] {
  const map: Record<string, { name: string; nativeModule: BuilderSection["nativeModule"] }> = {
    catalog: { name: "Bộ lọc & Lưới bài viết", nativeModule: "news-catalog" },
    newsletter: { name: "Đăng ký nhận tin", nativeModule: "news-newsletter" },
    footer: { name: "Footer chân trang", nativeModule: "news-footer" },
  };
  return config.news.sections.map((s) => ({
    id: `sec-news-${s.id}`,
    name: map[s.id]?.name ?? s.label,
    presetType: "native-news",
    nativeModule: map[s.id]?.nativeModule,
    styles: { base: { visible: s.visible } },
    elements: [],
  }));
}

/**
 * Safely migrates any persisted v1 or partial v2 SiteConfig JSON into a strictly validated v2 SiteConfig.
 */
export function migrateToSiteConfigV2(raw: unknown): SiteConfig {
  const direct = SiteConfigSchema.safeParse(raw);
  if (direct.success) {
    return { ...direct.data, schemaVersion: 2 };
  }

  if (!raw || typeof raw !== "object") {
    return DEFAULT_SITE_CONFIG;
  }

  const obj = raw as Record<string, unknown>;
  const theme = mergeRecord(DEFAULT_SITE_CONFIG.theme, obj.theme);
  const header = mergeRecord(DEFAULT_SITE_CONFIG.header, obj.header);
  const home = mergeRecord(DEFAULT_SITE_CONFIG.home, obj.home);
  const about = mergeRecord(DEFAULT_SITE_CONFIG.about, obj.about);
  const news = mergeRecord(DEFAULT_SITE_CONFIG.news, obj.news);
  const contact = mergeRecord(DEFAULT_SITE_CONFIG.contact, obj.contact);

  const partialV2Base: SiteConfig = {
    schemaVersion: 2,
    theme,
    header,
    home,
    about,
    news,
    contact,
    pages: DEFAULT_SITE_CONFIG.pages,
  };

  let migratedPages: BuilderPage[] = DEFAULT_SITE_CONFIG.pages;
  if (Array.isArray(obj.pages) && obj.pages.length > 0) {
    migratedPages = obj.pages as BuilderPage[];
  } else {
    migratedPages = DEFAULT_SITE_CONFIG.pages.map((page) => {
      if (page.id === "page-about") {
        return { ...page, sections: buildLegacyAboutSections(partialV2Base) };
      }
      if (page.id === "page-news") {
        return { ...page, sections: buildLegacyNewsSections(partialV2Base) };
      }
      return page;
    });
  }

  const repaired = SiteConfigSchema.safeParse({
    ...partialV2Base,
    pages: migratedPages,
  });

  return repaired.success ? repaired.data : DEFAULT_SITE_CONFIG;
}
