"use client";

import {
  ArrowDown,
  Bike,
  Clock,
  Code2,
  Compass,
  Flame,
  Gamepad2,
  Globe,
  Heart,
  Mail,
  MapPin,
  MessageCircle,
  Music,
  Palette,
  Play,
  Sparkles,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ContactForm } from "@/components/contact-form";
import { SmartImage } from "@/components/media-asset";
import { NewsFeed } from "@/components/news-feed";
import { CARTOON_CARD_STYLE, CARTOON_CTA_STYLE } from "@/components/theme-shell";
import { TrailerPlayer } from "@/components/trailer-player";
import type { Breakpoint, NativeModuleType } from "@/lib/builder-schema";
import type { SiteConfig } from "@/lib/site-config-schema";
import { cn } from "@/lib/utils";

const VALUE_ICONS = {
  flame: Flame,
  sparkles: Sparkles,
  heart: Heart,
  utensils: UtensilsCrossed,
  bike: Bike,
  store: Store,
} as const;

const FEATURE_ICONS = {
  utensils: UtensilsCrossed,
  bike: Bike,
  store: Store,
  compass: Compass,
} as const;

const TEAM_ICONS = {
  gamepad: Gamepad2,
  palette: Palette,
  code: Code2,
  music: Music,
} as const;

const CHANNEL_ICONS = {
  mail: Mail,
  message: MessageCircle,
  globe: Globe,
  map: MapPin,
} as const;

const GLASS_CARD_CLASS =
  "border border-white/28 bg-[#07264d]/78 text-white shadow-[0_18px_44px_rgba(4,18,40,0.28)]";

export function NativeSectionRenderer({
  moduleType,
  config,
  breakpoint,
  previewMode = false,
  onPreviewNavigate,
}: {
  moduleType: NativeModuleType;
  config: SiteConfig;
  breakpoint: Breakpoint;
  previewMode?: boolean;
  onPreviewNavigate?: (href: string) => void;
}) {
  const { about, contact, theme } = config;
  const radiusStyle: CSSProperties = { borderRadius: "var(--fs-radius, 24px)" };
  const isMobile = breakpoint === "mobile";
  const isTablet = breakpoint === "tablet";

  function handleNavLink(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (!onPreviewNavigate || !href.startsWith("/")) return;
    event.preventDefault();
    onPreviewNavigate(href);
  }

  switch (moduleType) {
    case "trailer":
      return (
        <TrailerPlayer
          key={config.home.trailerSrc}
          config={config.home}
          instantReveal={previewMode || !config.theme.showPaperPlane}
        />
      );

    case "news-catalog":
      return (
        <NewsFeed
          config={config.news}
          navLinks={config.header.navLinks}
          activeNavHref="/tin-tuc"
          onlySection="catalog"
          forcedBreakpoint={breakpoint}
          onPreviewNavigate={onPreviewNavigate}
        />
      );

    case "news-newsletter":
      return (
        <NewsFeed
          config={config.news}
          navLinks={config.header.navLinks}
          activeNavHref="/tin-tuc"
          onlySection="newsletter"
          forcedBreakpoint={breakpoint}
          onPreviewNavigate={onPreviewNavigate}
        />
      );

    case "news-footer":
      return (
        <NewsFeed
          config={config.news}
          navLinks={config.header.navLinks}
          activeNavHref="/tin-tuc"
          onlySection="footer"
          forcedBreakpoint={breakpoint}
          onPreviewNavigate={onPreviewNavigate}
        />
      );

    case "about-hero":
      return (
        <div className="pointer-events-auto flex flex-col items-center text-center">
          {about.heroBadge && (
            <span
              style={{ color: "var(--fs-accent, #fde68a)" }}
              className="inline-flex items-center gap-2 rounded-full border border-white/45 bg-white/14 px-4 py-1 text-sm font-bold tracking-[0.03em]"
            >
              <Sparkles className="size-4" />
              <span>{about.heroBadge}</span>
            </span>
          )}

          <h1
            className={cn(
              "mt-4 max-w-3xl leading-tight font-bold text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.3)]",
              isMobile ? "text-3xl" : "text-4xl sm:text-5xl"
            )}
          >
            {about.heroTitle}
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.25)] sm:text-lg">
            {about.heroSubtitle}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#games-showcase"
              onClick={(e) => previewMode && e.preventDefault()}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-white/85 bg-[#0a3061]/70 px-6 text-base font-bold text-white shadow-[0_4px_14px_rgba(0,0,0,0.22)] transition-all hover:-translate-y-0.5 hover:bg-white/28 hover:text-[var(--fs-accent,#fde68a)]"
            >
              <span>{about.heroPrimaryCtaLabel}</span>
              <ArrowDown className="size-4" />
            </a>
            <a
              href="#contact-cta"
              onClick={(e) => previewMode && e.preventDefault()}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-white/50 bg-[#07264d]/65 px-6 text-base font-bold text-white/95 transition-all hover:-translate-y-0.5 hover:bg-white/20 hover:text-[var(--fs-accent,#fde68a)]"
            >
              <span>{about.heroSecondaryCtaLabel}</span>
            </a>
          </div>

          {about.stats.length > 0 && (
            <div className="mt-9 grid w-full max-w-xl grid-cols-3 gap-3 sm:gap-4">
              {about.stats.map((stat) => (
                <div
                  key={stat.id}
                  className="rounded-2xl border border-white/25 bg-[#07264d]/72 px-3 py-3.5"
                >
                  <div
                    style={{ color: "var(--fs-accent, #fde68a)" }}
                    className="text-2xl font-bold sm:text-3xl"
                  >
                    {stat.value}
                  </div>
                  <div className="mt-0.5 text-xs text-white/85 sm:text-sm">{stat.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      );

    case "about-story":
      return (
        <div
          style={radiusStyle}
          className={cn(
            "pointer-events-auto grid items-center gap-7 p-6 sm:p-9",
            !isMobile && !isTablet && "lg:grid-cols-12",
            GLASS_CARD_CLASS
          )}
        >
          <div
            style={{
              backgroundImage: `linear-gradient(to bottom, ${theme.skyFrom}, ${theme.skyVia}, ${theme.skyTo})`,
            }}
            className="flex flex-col items-center justify-center rounded-2xl border-2 border-[var(--fs-accent,#fde68a)]/55 p-6 shadow-inner lg:col-span-5"
          >
            <SmartImage
              src={about.storyLogoSrc}
              alt="Logo Flavour Street"
              width={324}
              height={160}
              loading={previewMode ? undefined : "eager"}
              className="h-20 w-[162px] object-contain select-none drop-shadow-[0_4px_8px_rgba(0,0,0,0.3)]"
            />
            <div className="mt-2 size-32 sm:size-36">
              <SmartImage
                src={about.storyMascotSrc}
                alt="Nhân vật giao hàng Flavour Street"
                width={256}
                height={256}
                className="size-full object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.28)]"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            {about.storyTag && (
              <span
                style={{ color: "var(--fs-accent, #fde68a)" }}
                className="text-sm font-bold tracking-[0.04em] uppercase"
              >
                {about.storyTag}
              </span>
            )}
            <h2 className="mt-1.5 text-2xl font-bold text-white sm:text-3xl">
              {about.storyTitle}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-white/90">{about.storyParagraph1}</p>
            <p className="mt-3 text-base leading-relaxed text-white/85">{about.storyParagraph2}</p>
          </div>
        </div>
      );

    case "about-values":
      return (
        <div className="pointer-events-auto">
          <div className="mx-auto max-w-2xl text-center">
            {about.valuesTag && (
              <span
                style={{ color: "var(--fs-accent, #fde68a)" }}
                className="text-sm font-bold tracking-[0.04em] uppercase"
              >
                {about.valuesTag}
              </span>
            )}
            <h2 className="mt-1.5 text-2xl font-bold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)] sm:text-3xl">
              {about.valuesTitle}
            </h2>
          </div>

          <div
            className={cn(
              "mt-7 grid gap-5",
              isMobile ? "grid-cols-1" : isTablet ? "grid-cols-2" : "md:grid-cols-3"
            )}
          >
            {about.values.map((item) => {
              const Icon = VALUE_ICONS[item.icon] ?? Flame;
              return (
                <div
                  key={item.id}
                  style={radiusStyle}
                  className={`flex flex-col p-6 transition-transform duration-200 hover:-translate-y-1 ${GLASS_CARD_CLASS}`}
                >
                  <div
                    style={{
                      backgroundColor: "var(--fs-accent, #fde68a)",
                      borderColor: "var(--fs-ink, #4a2511)",
                      color: "var(--fs-ink, #4a2511)",
                      boxShadow: "0 3px 0 var(--fs-ink, #4a2511)",
                    }}
                    className="flex size-12 items-center justify-center rounded-2xl border-2"
                  >
                    <Icon className="size-6" />
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/85 sm:text-base">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      );

    case "about-showcase":
      return (
        <div
          id="games-showcase"
          style={CARTOON_CARD_STYLE}
          className="pointer-events-auto scroll-mt-8 border-[3px] p-6 sm:p-9"
        >
          <div
            className={cn(
              "grid items-center gap-7",
              !isMobile && !isTablet && "lg:grid-cols-12"
            )}
          >
            <div className="lg:col-span-5">
              <div
                style={{
                  borderColor: "var(--fs-ink, #4a2511)",
                  boxShadow: "0 4px 0 var(--fs-ink, #4a2511)",
                  backgroundImage: `linear-gradient(to bottom, ${theme.skyFrom}, ${theme.skyVia}, ${theme.skyTo})`,
                }}
                className="flex flex-col items-center rounded-2xl border-[3px] p-6 text-center text-white"
              >
                {about.showcaseBadge && (
                  <span
                    style={{ color: "var(--fs-accent, #fde68a)" }}
                    className="rounded-full border border-[var(--fs-accent,#fde68a)]/70 bg-black/25 px-3 py-0.5 text-xs font-bold"
                  >
                    {about.showcaseBadge}
                  </span>
                )}
                <SmartImage
                  src={about.showcaseLogoSrc}
                  alt="Flavour Street Showcase"
                  width={324}
                  height={160}
                  className="mt-3 h-24 w-[194px] object-contain select-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.35)]"
                />
                <p className="mt-2 text-sm text-white/90">{about.showcaseSubtitle}</p>
                <Link
                  href="/"
                  onClick={(e) => handleNavLink(e, "/")}
                  className="mt-5 inline-flex h-10 items-center gap-2 rounded-full border border-white/85 bg-[#082d5c]/60 px-5 text-sm font-bold text-white transition-all hover:bg-white/25 hover:text-[var(--fs-accent,#fde68a)]"
                >
                  <Play className="size-4" />
                  <span>{about.showcaseCtaLabel}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              {about.showcaseTag && (
                <span className="text-sm font-bold tracking-[0.04em] text-[#b45309] uppercase">
                  {about.showcaseTag}
                </span>
              )}
              <h2 className="mt-1 text-2xl font-bold sm:text-3xl">{about.showcaseTitle}</h2>
              <p
                className="mt-2.5 text-base leading-relaxed"
                style={{ color: "var(--fs-muted-ink, #6b4423)" }}
              >
                {about.showcaseDescription}
              </p>

              <div
                className={cn(
                  "mt-5 grid gap-3",
                  isMobile ? "grid-cols-1" : "sm:grid-cols-2"
                )}
              >
                {about.showcaseFeatures.map((feat) => {
                  const Icon = FEATURE_ICONS[feat.icon] ?? UtensilsCrossed;
                  return (
                    <div
                      key={feat.id}
                      style={{ backgroundColor: "var(--fs-inner-bg, rgba(255,255,255,0.9))" }}
                      className="flex items-center gap-3 rounded-2xl border-2 border-[#4a2511]/20 px-3.5 py-2.5"
                    >
                      <div
                        style={{
                          backgroundColor: "var(--fs-accent, #fde68a)",
                          borderColor: "var(--fs-ink, #4a2511)",
                        }}
                        className="flex size-9 shrink-0 items-center justify-center rounded-full border-2"
                      >
                        <Icon className="size-4" style={{ color: "var(--fs-icon-ink, #4a2511)" }} />
                      </div>
                      <span className="text-sm font-bold sm:text-base">{feat.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      );

    case "about-team":
      return (
        <div className="pointer-events-auto">
          <div className="mx-auto max-w-2xl text-center">
            {about.teamTag && (
              <span
                style={{ color: "var(--fs-accent, #fde68a)" }}
                className="text-sm font-bold tracking-[0.04em] uppercase"
              >
                {about.teamTag}
              </span>
            )}
            <h2 className="mt-1.5 text-2xl font-bold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)] sm:text-3xl">
              {about.teamTitle}
            </h2>
            {about.teamLocation && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-white/85 sm:text-base">
                <MapPin className="size-4" style={{ color: "var(--fs-accent, #fde68a)" }} />
                <span>{about.teamLocation}</span>
              </p>
            )}
          </div>

          <div
            className={cn(
              "mt-7 grid gap-5",
              isMobile ? "grid-cols-1" : isTablet ? "grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-4"
            )}
          >
            {about.teamMembers.map((member) => {
              const Icon = TEAM_ICONS[member.icon] ?? Gamepad2;
              return (
                <div
                  key={member.id}
                  style={radiusStyle}
                  className={`flex flex-col items-center p-5 text-center transition-transform duration-200 hover:-translate-y-1 ${GLASS_CARD_CLASS}`}
                >
                  <div
                    style={{
                      backgroundColor: "var(--fs-accent, #fde68a)",
                      borderColor: "var(--fs-ink, #4a2511)",
                      color: "var(--fs-ink, #4a2511)",
                      boxShadow: "0 3px 0 var(--fs-ink, #4a2511)",
                    }}
                    className="relative flex size-16 items-center justify-center rounded-full border-[2.5px] text-lg font-bold"
                  >
                    <span>{member.initials}</span>
                    <span
                      style={{
                        borderColor: "var(--fs-ink, #4a2511)",
                        color: "var(--fs-ink, #4a2511)",
                      }}
                      className="absolute -right-1 -bottom-1 flex size-7 items-center justify-center rounded-full border-2 bg-white"
                    >
                      <Icon className="size-3.5" />
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-white">{member.name}</h3>
                  <div
                    style={{ color: "var(--fs-accent, #fde68a)" }}
                    className="text-xs font-bold tracking-[0.03em] uppercase"
                  >
                    {member.role}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-white/85">{member.bio}</p>
                </div>
              );
            })}
          </div>
        </div>
      );

    case "about-cta":
      return (
        <div
          id="contact-cta"
          style={CARTOON_CARD_STYLE}
          className="pointer-events-auto scroll-mt-8 border-[3px] px-6 py-8 text-center sm:px-10 sm:py-10"
        >
          {about.ctaBadge && (
            <span
              style={{ backgroundColor: "var(--fs-accent, #fde68a)" }}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#4a2511]/25 px-3.5 py-1 text-xs font-bold text-[#b45309] uppercase"
            >
              {about.ctaBadge}
            </span>
          )}
          <h2 className="mt-3 text-2xl font-bold sm:text-3xl">{about.ctaTitle}</h2>
          <p
            className="mx-auto mt-2 max-w-xl text-base leading-relaxed"
            style={{ color: "var(--fs-muted-ink, #6b4423)" }}
          >
            {about.ctaSubtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/lien-he"
              onClick={(e) => handleNavLink(e, "/lien-he")}
              style={CARTOON_CTA_STYLE}
              className="inline-flex h-12 items-center gap-2 rounded-full border-[3px] px-7 text-base font-bold transition-all hover:brightness-105 active:translate-y-0.5 sm:text-lg"
            >
              <MessageCircle className="size-5 shrink-0" />
              <span>{about.ctaPrimaryLabel}</span>
            </Link>
            <Link
              href="/"
              onClick={(e) => handleNavLink(e, "/")}
              style={{
                borderColor: "var(--fs-ink, #4a2511)",
                color: "var(--fs-ink, #4a2511)",
                boxShadow: "0 4px 0 var(--fs-ink, #4a2511)",
              }}
              className="inline-flex h-12 items-center gap-2 rounded-full border-[3px] bg-white px-7 text-base font-bold transition-all hover:bg-[#fef3c7] active:translate-y-0.5 sm:text-lg"
            >
              <Play className="size-4 shrink-0" />
              <span>{about.ctaSecondaryLabel}</span>
            </Link>
          </div>
        </div>
      );

    case "contact-main":
      return (
        <div className="pointer-events-auto w-full">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-3xl font-bold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.3)] sm:text-4xl">
              {contact.heading}
            </h1>
            <p className="mt-1.5 text-base text-white/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.28)] sm:text-lg">
              {contact.subtitle}
            </p>
          </div>

          <div
            className={cn(
              "mt-6 grid gap-6",
              isMobile ? "grid-cols-1" : isTablet ? "grid-cols-1" : "lg:grid-cols-12"
            )}
          >
            <section
              aria-label="Thông tin liên hệ"
              style={{ ...CARTOON_CARD_STYLE, boxShadow: "0 6px 0 var(--fs-ink, #4a2511)" }}
              className={cn(
                "flex h-full flex-col border-[3px] p-6 sm:p-7",
                !isMobile && !isTablet && "lg:col-span-5"
              )}
            >
              <h2 className="text-2xl font-bold">{contact.infoTitle}</h2>
              <p className="mt-1 text-base" style={{ color: "var(--fs-muted-ink, #6b4423)" }}>
                {contact.infoSubtitle}
              </p>

              <div className="mt-4 flex flex-col gap-2.5">
                {contact.channels.map((item) => {
                  const Icon = CHANNEL_ICONS[item.icon] ?? Mail;
                  const cardContent = (
                    <div
                      style={{ backgroundColor: "var(--fs-inner-bg, rgba(255,255,255,0.88))" }}
                      className="flex items-center gap-3.5 rounded-2xl border-2 border-[#4a2511]/20 px-4 py-2.5 transition-colors hover:border-[#4a2511]/50"
                    >
                      <div
                        style={{
                          backgroundColor: "var(--fs-accent, #fde68a)",
                          borderColor: "var(--fs-ink, #4a2511)",
                        }}
                        className="flex size-10 shrink-0 items-center justify-center rounded-full border-2"
                      >
                        <Icon className="size-[18px]" style={{ color: "var(--fs-icon-ink, #4a2511)" }} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold" style={{ color: "var(--fs-muted-ink, #8b6f56)" }}>
                          {item.label}
                        </div>
                        <div className="truncate text-base font-bold">{item.value}</div>
                      </div>
                    </div>
                  );

                  const trimmedHref = item.href.trim();
                  return trimmedHref ? (
                    <a
                      key={item.id}
                      href={trimmedHref}
                      target={trimmedHref.startsWith("http") ? "_blank" : undefined}
                      rel={trimmedHref.startsWith("http") ? "noopener noreferrer" : undefined}
                      onClick={(e) => previewMode && e.preventDefault()}
                    >
                      {cardContent}
                    </a>
                  ) : (
                    <div key={item.id}>{cardContent}</div>
                  );
                })}
              </div>

              {contact.supportHours && (
                <div className="mt-auto pt-4">
                  <div
                    className="flex items-center gap-2.5 rounded-2xl border-2 border-[#4a2511]/20 px-4 py-2.5 text-sm font-semibold"
                    style={{
                      backgroundColor: "var(--fs-chip-bg, rgba(254,243,199,0.85))",
                      color: "var(--fs-muted-ink, #6b4423)",
                    }}
                  >
                    <Clock className="size-4 shrink-0" style={{ color: "var(--fs-accent, #b45309)" }} />
                    <span>{contact.supportHours}</span>
                  </div>
                </div>
              )}
            </section>

            <div className={cn("h-full", !isMobile && !isTablet && "lg:col-span-7")}>
              <ContactForm
                title={contact.formTitle}
                subtitle={contact.formSubtitle}
                submitLabel={contact.submitLabel}
              />
            </div>
          </div>
        </div>
      );
  }
}
