import { z } from "zod";
import { BuilderPageSchema } from "./builder-schema";

const HexColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Màu HEX không hợp lệ");

export const ThemeConfigSchema = z.object({
  skyFrom: HexColorSchema,
  skyVia: HexColorSchema,
  skyTo: HexColorSchema,
  accentColor: HexColorSchema,
  cardBg: HexColorSchema,
  cardInk: HexColorSchema,
  mutedInk: HexColorSchema,
  ctaBg: HexColorSchema,
  cardRadiusPx: z.number().int().min(8).max(36),
  showLoadingScreen: z.boolean(),
  showPaperPlane: z.boolean(),
  showCornerBushes: z.boolean(),
  // Global Design System tokens (v2 with backward-compatible defaults)
  colorMode: z.enum(["light", "dark"]).default("light"),
  fontFamily: z.enum(["boris", "sans", "mono"]).default("boris"),
  fontSizeScale: z.number().min(0.85).max(1.25).default(1),
  spacingScale: z.number().min(0.8).max(1.3).default(1),
  containerWidthPx: z.number().int().min(900).max(1440).default(1024),
  shadowPreset: z.enum(["cartoon", "soft", "flat"]).default("cartoon"),
  buttonPreset: z.enum(["pill-cartoon", "rounded-solid", "outline"]).default("pill-cartoon"),
  radiusPreset: z.enum(["pill", "rounded", "sharp"]).default("rounded"),
});

export const NavLinkItemSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(40),
  href: z.string().min(1).max(200),
  visible: z.boolean(),
});

export const HeaderConfigSchema = z.object({
  logoSrc: z.string().min(1),
  logoAlt: z.string().min(1).max(80),
  downloadLabel: z.string().min(1).max(40),
  downloadHref: z.string().min(1).max(200),
  navLinks: z.array(NavLinkItemSchema).min(1),
});

export const HomeConfigSchema = z.object({
  playButtonLabel: z.string().min(1).max(40),
  pauseOverlayLabel: z.string().min(1).max(40),
  replayOverlayLabel: z.string().min(1).max(40),
  trailerSrc: z.string().min(1).max(500),
  entranceDelayMs: z.number().int().min(0).max(15000),
});

export const AboutSectionIdSchema = z.enum(["hero", "story", "values", "showcase", "team", "cta"]);

export const AboutSectionItemSchema = z.object({
  id: AboutSectionIdSchema,
  label: z.string().min(1).max(60),
  visible: z.boolean(),
});

export const AboutConfigSchema = z.object({
  sections: z.array(AboutSectionItemSchema).min(1),
  heroBadge: z.string().max(60),
  heroTitle: z.string().min(1).max(160),
  heroSubtitle: z.string().max(400),
  heroPrimaryCtaLabel: z.string().min(1).max(50),
  heroSecondaryCtaLabel: z.string().min(1).max(50),
  stats: z.array(
    z.object({
      id: z.string().min(1),
      value: z.string().min(1).max(20),
      label: z.string().min(1).max(40),
    })
  ),
  storyTag: z.string().max(40),
  storyTitle: z.string().min(1).max(120),
  storyParagraph1: z.string().max(600),
  storyParagraph2: z.string().max(600),
  storyLogoSrc: z.string().min(1),
  storyMascotSrc: z.string().min(1),
  valuesTag: z.string().max(40),
  valuesTitle: z.string().min(1).max(120),
  values: z.array(
    z.object({
      id: z.string().min(1),
      title: z.string().min(1).max(80),
      description: z.string().max(300),
      icon: z.enum(["flame", "sparkles", "heart", "utensils", "bike", "store"]),
    })
  ),
  showcaseBadge: z.string().max(40),
  showcaseTag: z.string().max(40),
  showcaseSubtitle: z.string().max(120),
  showcaseTitle: z.string().min(1).max(120),
  showcaseDescription: z.string().max(500),
  showcaseCtaLabel: z.string().min(1).max(60),
  showcaseLogoSrc: z.string().min(1),
  showcaseFeatures: z.array(
    z.object({
      id: z.string().min(1),
      label: z.string().min(1).max(80),
      icon: z.enum(["utensils", "bike", "store", "compass"]),
    })
  ),
  teamTag: z.string().max(40),
  teamTitle: z.string().min(1).max(120),
  teamLocation: z.string().max(100),
  teamMembers: z.array(
    z.object({
      id: z.string().min(1),
      name: z.string().min(1).max(80),
      role: z.string().min(1).max(80),
      bio: z.string().max(240),
      initials: z.string().min(1).max(4),
      icon: z.enum(["gamepad", "palette", "code", "music"]),
    })
  ),
  ctaBadge: z.string().max(40),
  ctaTitle: z.string().min(1).max(140),
  ctaSubtitle: z.string().max(360),
  ctaPrimaryLabel: z.string().min(1).max(50),
  ctaSecondaryLabel: z.string().min(1).max(50),
});

export const NewsCategorySchema = z.enum(["Thông báo", "Devlog", "Cập nhật"]);

export const NewsSectionIdSchema = z.enum(["catalog", "newsletter", "footer"]);

export const NewsSectionItemSchema = z.object({
  id: NewsSectionIdSchema,
  label: z.string().min(1).max(60),
  visible: z.boolean(),
});

export const NewsArticleSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(180),
  summary: z.string().min(1).max(400),
  content: z.string().min(1).max(4000),
  category: NewsCategorySchema,
  date: z.string().min(1).max(30),
  published: z.boolean(),
});

export const NewsConfigSchema = z.object({
  sections: z.array(NewsSectionItemSchema).min(1),
  filterHeading: z.string().min(1).max(60),
  latestHeading: z.string().min(1).max(80),
  searchPlaceholder: z.string().max(60),
  loadMoreLabel: z.string().min(1).max(60),
  pageBatch: z.number().int().min(3).max(24),
  loadStep: z.number().int().min(1).max(12),
  articles: z.array(NewsArticleSchema),
  newsletterBadge: z.string().max(40),
  newsletterTitle: z.string().min(1).max(140),
  newsletterSubtitle: z.string().max(300),
  newsletterButtonLabel: z.string().min(1).max(40),
  discordHref: z.string().max(300),
  facebookHref: z.string().max(300),
  footerBrand: z.string().min(1).max(60),
  footerTagline: z.string().max(120),
  footerEmail: z.string().max(120),
  footerAddress: z.string().max(120),
  footerCopyright: z.string().max(120),
});

export const ContactChannelSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(60),
  value: z.string().min(1).max(120),
  href: z.string().max(300),
  icon: z.enum(["mail", "message", "globe", "map"]),
});

export const ContactConfigSchema = z.object({
  heading: z.string().min(1).max(120),
  subtitle: z.string().max(300),
  infoTitle: z.string().min(1).max(80),
  infoSubtitle: z.string().max(240),
  supportHours: z.string().max(120),
  channels: z.array(ContactChannelSchema),
  formTitle: z.string().min(1).max(80),
  formSubtitle: z.string().max(240),
  submitLabel: z.string().min(1).max(50),
});

export const SiteConfigSchema = z
  .object({
    schemaVersion: z.number().int().min(1).max(2).default(2),
    theme: ThemeConfigSchema,
    header: HeaderConfigSchema,
    home: HomeConfigSchema,
    about: AboutConfigSchema,
    news: NewsConfigSchema,
    contact: ContactConfigSchema,
    pages: z.array(BuilderPageSchema).min(1).max(30),
  })
  .strict();

export type ThemeConfig = z.infer<typeof ThemeConfigSchema>;
export type HeaderConfig = z.infer<typeof HeaderConfigSchema>;
export type HomeConfig = z.infer<typeof HomeConfigSchema>;
export type AboutSectionId = z.infer<typeof AboutSectionIdSchema>;
export type AboutConfig = z.infer<typeof AboutConfigSchema>;
export type NewsCategory = z.infer<typeof NewsCategorySchema>;
export type NewsSectionId = z.infer<typeof NewsSectionIdSchema>;
export type NewsArticle = z.infer<typeof NewsArticleSchema>;
export type NewsConfig = z.infer<typeof NewsConfigSchema>;
export type ContactChannel = z.infer<typeof ContactChannelSchema>;
export type ContactConfig = z.infer<typeof ContactConfigSchema>;
export type SiteConfig = z.infer<typeof SiteConfigSchema>;
