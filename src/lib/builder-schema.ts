import { z } from "zod";

export const BreakpointSchema = z.enum(["desktop", "tablet", "mobile"]);
export type Breakpoint = z.infer<typeof BreakpointSchema>;

export const ElementTypeSchema = z.enum([
  "heading",
  "text",
  "richtext",
  "image",
  "button",
  "badge",
  "card",
  "icon",
  "media",
  "divider",
  "grid",
]);
export type ElementType = z.infer<typeof ElementTypeSchema>;

export const SectionPresetSchema = z.enum([
  "hero",
  "about",
  "services",
  "portfolio",
  "projects",
  "news",
  "testimonials",
  "team",
  "contact",
  "cta",
  "footer",
  "custom",
  "native-home",
  "native-about",
  "native-news",
  "native-contact",
]);
export type SectionPresetType = z.infer<typeof SectionPresetSchema>;

export const NativeModuleSchema = z.enum([
  "trailer",
  "about-hero",
  "about-story",
  "about-values",
  "about-showcase",
  "about-team",
  "about-cta",
  "news-catalog",
  "news-newsletter",
  "news-footer",
  "contact-main",
]);
export type NativeModuleType = z.infer<typeof NativeModuleSchema>;

const ColorTokenSchema = z
  .string()
  .max(40)
  .regex(/^(#[0-9a-fA-F]{6}|transparent|inherit|var\(--fs-[a-z-]+\))$/, "Màu không hợp lệ");

export const StylePropsSchema = z
  .object({
    color: ColorTokenSchema.optional(),
    backgroundColor: ColorTokenSchema.optional(),
    gradientFrom: ColorTokenSchema.optional(),
    gradientTo: ColorTokenSchema.optional(),
    gradientDirection: z.enum(["to-b", "to-r", "to-br"]).optional(),
    fontSizePx: z.number().min(10).max(96).optional(),
    fontWeight: z.enum(["400", "500", "600", "700", "800"]).optional(),
    lineHeight: z.enum(["tight", "snug", "normal", "relaxed"]).optional(),
    letterSpacing: z.enum(["tight", "normal", "wide"]).optional(),
    textAlign: z.enum(["left", "center", "right"]).optional(),
    borderWidth: z.number().int().min(0).max(8).optional(),
    borderColor: ColorTokenSchema.optional(),
    borderRadiusPx: z.number().int().min(0).max(48).optional(),
    boxShadow: z.enum(["none", "sm", "md", "lg", "cartoon"]).optional(),
    opacity: z.number().min(0.1).max(1).optional(),
    width: z.enum(["auto", "full", "3/4", "1/2", "1/3"]).optional(),
    height: z.enum(["auto", "sm", "md", "lg"]).optional(),
    minHeightPx: z.number().int().min(0).max(900).optional(),
    paddingX: z.number().int().min(0).max(96).optional(),
    paddingY: z.number().int().min(0).max(120).optional(),
    marginTop: z.number().int().min(-32).max(96).optional(),
    marginBottom: z.number().int().min(-32).max(96).optional(),
    gap: z.number().int().min(0).max(64).optional(),
    display: z.enum(["block", "flex", "grid"]).optional(),
    flexDirection: z.enum(["row", "column"]).optional(),
    gridCols: z.number().int().min(1).max(4).optional(),
    alignItems: z.enum(["start", "center", "end", "stretch"]).optional(),
    justifyContent: z.enum(["start", "center", "end", "between"]).optional(),
    position: z.enum(["relative", "sticky"]).optional(),
    overflow: z.enum(["visible", "hidden"]).optional(),
    className: z.string().max(320).optional(),
    htmlId: z.string().max(64).optional(),
    visible: z.boolean().optional(),
    zIndex: z.number().int().min(0).max(60).optional(),
    animation: z.enum(["none", "fade-in", "slide-up", "pop"]).optional(),
    transitionMs: z.number().int().min(0).max(1000).optional(),
  })
  .strict();

export type StyleProps = z.infer<typeof StylePropsSchema>;

export const ResponsiveStyleSchema = z.object({
  base: StylePropsSchema.default({}),
  tablet: StylePropsSchema.optional(),
  mobile: StylePropsSchema.optional(),
});
export type ResponsiveStyleProps = z.infer<typeof ResponsiveStyleSchema>;

export const IconNameSchema = z.enum([
  "sparkles",
  "flame",
  "heart",
  "utensils",
  "bike",
  "store",
  "compass",
  "mail",
  "message",
  "globe",
  "map",
  "star",
  "zap",
  "award",
]);
export type BuilderIconName = z.infer<typeof IconNameSchema>;

export const BuilderCardItemSchema = z.object({
  id: z.string().min(1).max(80),
  title: z.string().max(160),
  description: z.string().max(500),
  badge: z.string().max(50).optional(),
  iconName: IconNameSchema.optional(),
  href: z.string().max(300).optional(),
  imageSrc: z.string().max(500).optional(),
});
export type BuilderCardItem = z.infer<typeof BuilderCardItemSchema>;

export const BuilderElementContentSchema = z
  .object({
    text: z.string().max(1200).optional(),
    headingLevel: z.enum(["h1", "h2", "h3", "h4"]).optional(),
    richText: z.string().max(4000).optional(),
    src: z.string().max(500).optional(),
    alt: z.string().max(200).optional(),
    href: z.string().max(500).optional(),
    buttonLabel: z.string().max(80).optional(),
    buttonVariant: z.enum(["primary", "secondary", "glass", "ghost"]).optional(),
    iconName: IconNameSchema.optional(),
    subtitle: z.string().max(500).optional(),
    mediaKind: z.enum(["image", "video"]).optional(),
    columns: z.number().int().min(1).max(4).optional(),
    items: z.array(BuilderCardItemSchema).max(24).optional(),
  })
  .strict();

export const BuilderElementSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().min(1).max(80),
  type: ElementTypeSchema,
  content: BuilderElementContentSchema.default({}),
  styles: ResponsiveStyleSchema.default({ base: {} }),
  reusableId: z.string().max(80).optional(),
});
export type BuilderElement = z.infer<typeof BuilderElementSchema>;

export const BuilderSectionSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().min(1).max(80),
  presetType: SectionPresetSchema,
  nativeModule: NativeModuleSchema.optional(),
  styles: ResponsiveStyleSchema.default({ base: {} }),
  elements: z.array(BuilderElementSchema).max(60),
  reusableId: z.string().max(80).optional(),
});
export type BuilderSection = z.infer<typeof BuilderSectionSchema>;

export const BuilderPageSchema = z.object({
  id: z.string().min(1).max(80),
  slug: z.string().min(1).max(120),
  title: z.string().min(1).max(80),
  description: z.string().max(240).default(""),
  isSystem: z.boolean().default(false),
  published: z.boolean().default(true),
  ownerId: z.string().min(1).max(120).default("system-admin"),
  sections: z.array(BuilderSectionSchema).max(40),
});
export type BuilderPage = z.infer<typeof BuilderPageSchema>;

export const TemplatePayloadSchema = z.object({
  name: z.string().min(1).max(80),
  category: z.enum(["Landing", "Studio", "Tin tức", "Liên hệ", "Tùy chỉnh"]),
  description: z.string().max(240).default(""),
  sections: z.array(BuilderSectionSchema).min(1).max(40),
});

export interface BuilderTemplateDTO {
  id: string;
  name: string;
  category: string;
  description: string;
  isSystem: boolean;
  ownerId: string;
  createdAt: string;
  sections: BuilderSection[];
}

export const ReusableBlockPayloadSchema = z.object({
  name: z.string().min(1).max(80),
  category: z.string().min(1).max(40).default("Chung"),
  section: BuilderSectionSchema,
});

export interface ReusableBlockDTO {
  id: string;
  name: string;
  category: string;
  ownerId: string;
  createdAt: string;
  section: BuilderSection;
}
