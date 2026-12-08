"use client";

import { type FormEvent, useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Search,
  Tag,
  X,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CARTOON_CARD_STYLE, CARTOON_CTA_STYLE } from "@/components/theme-shell";
import type { Breakpoint } from "@/lib/builder-schema";
import { DEFAULT_SITE_CONFIG } from "@/lib/default-site-config";
import type {
  HeaderConfig,
  NewsArticle,
  NewsCategory,
  NewsConfig,
  NewsSectionId,
} from "@/lib/site-config-schema";
import { cn } from "@/lib/utils";

type FilterOption = "Tất cả" | NewsCategory;

const CATEGORIES: readonly FilterOption[] = ["Tất cả", "Thông báo", "Devlog", "Cập nhật"];

const GLASS_SURFACE_CLASS =
  "border border-white/28 bg-[#07264d]/78 text-white shadow-[0_18px_44px_rgba(4,18,40,0.28)]";

export interface NewsFeedProps {
  config?: NewsConfig;
  navLinks?: HeaderConfig["navLinks"];
  activeNavHref?: string;
  onlySection?: NewsSectionId;
  forcedBreakpoint?: Breakpoint;
  onPreviewNavigate?: (href: string) => void;
}

export function NewsFeed({
  config = DEFAULT_SITE_CONFIG.news,
  navLinks = DEFAULT_SITE_CONFIG.header.navLinks,
  activeNavHref = "/tin-tuc",
  onlySection,
  forcedBreakpoint,
  onPreviewNavigate,
}: NewsFeedProps) {
  const [activeCategory, setActiveCategory] = useState<FilterOption>("Tất cả");
  const [searchQuery, setSearchQuery] = useState("");
  const [extraLoaded, setExtraLoaded] = useState(0);
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

  const [email, setEmail] = useState("");
  const [newsletterError, setNewsletterError] = useState<string | null>(null);
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);

  const publishedArticles = config.articles.filter((article) => article.published);
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredArticles = publishedArticles.filter((article) => {
    const matchesCategory = activeCategory === "Tất cả" || article.category === activeCategory;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      article.title.toLowerCase().includes(normalizedQuery) ||
      article.summary.toLowerCase().includes(normalizedQuery) ||
      article.category.toLowerCase().includes(normalizedQuery)
    );
  });

  const visibleArticles = filteredArticles.slice(0, config.pageBatch + extraLoaded);
  const remainingCount = Math.max(0, filteredArticles.length - visibleArticles.length);
  const visibleSections = config.sections.filter((sec) => sec.visible);
  const visibleNavLinks = navLinks.filter((item) => item.visible);

  function handleSelectCategory(category: FilterOption) {
    setActiveCategory(category);
    setExtraLoaded(0);
  }

  function handleSearchChange(next: string) {
    setSearchQuery(next);
    setExtraLoaded(0);
  }

  function handleNewsletterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setNewsletterError("Vui lòng nhập địa chỉ email hợp lệ.");
      return;
    }
    setNewsletterError(null);
    // shortcut: client-only newsletter confirmation until backend subscription endpoint is wired
    setSubscribedEmail(cleaned);
    setEmail("");
  }

  useEffect(() => {
    if (!selectedArticle) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelectedArticle(null);
      }
    }
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [selectedArticle]);

  function renderSection(sectionId: NewsSectionId) {
    if (sectionId === "catalog") {
      return (
        <section
          key="catalog"
          aria-label="Danh sách bài viết mới nhất"
          className="pointer-events-auto space-y-6"
        >
          <div
            className={cn(
              "flex flex-col gap-4",
              forcedBreakpoint !== "mobile" && "md:flex-row md:items-end md:justify-between"
            )}
          >
            <div>
              <h2 className="text-xl font-bold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)] sm:text-2xl">
                {config.filterHeading}
              </h2>
              <div
                role="tablist"
                aria-label="Lọc bài viết theo chuyên mục"
                className="mt-2.5 flex flex-wrap gap-2"
              >
                {CATEGORIES.map((category) => {
                  const isActive = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectCategory(category)}
                      style={
                        isActive
                          ? {
                              backgroundColor: "var(--fs-accent, #fde68a)",
                              borderColor: "var(--fs-ink, #4a2511)",
                              color: "var(--fs-ink, #4a2511)",
                              boxShadow: "0 3px 0 var(--fs-ink, #4a2511)",
                            }
                          : undefined
                      }
                      className={cn(
                        "cursor-pointer rounded-full border px-4 py-1.5 text-sm font-bold transition-all sm:text-base",
                        !isActive &&
                          "border-white/50 bg-[#07264d]/72 text-white/95 hover:border-[var(--fs-accent,#fde68a)]/80 hover:bg-white/20 hover:text-[var(--fs-accent,#fde68a)]"
                      )}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="relative w-full md:w-64">
              <span className="sr-only">Tìm kiếm bài viết</span>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 z-10 size-4 -translate-y-1/2 text-white/80"
              />
              <input
                type="search"
                name="news-search"
                value={searchQuery}
                onChange={(event) => handleSearchChange(event.currentTarget.value)}
                placeholder={config.searchPlaceholder}
                className="h-10 w-full rounded-full border border-white/50 bg-[#07264d]/78 pr-4 pl-10 text-sm text-white placeholder:text-white/65 transition-colors focus:border-[var(--fs-accent,#fde68a)] focus:outline-none focus:ring-2 focus:ring-[var(--fs-accent,#fde68a)]/40 sm:text-base"
              />
            </label>
          </div>

          <div className="flex items-center justify-between pt-2">
            <h1 className="text-2xl font-bold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.3)] sm:text-3xl">
              {config.latestHeading}
            </h1>
            <span className="text-sm font-semibold text-white/85">
              {filteredArticles.length} bài viết
            </span>
          </div>

          {visibleArticles.length > 0 ? (
            <div
              className={cn(
                "grid gap-5",
                forcedBreakpoint === "mobile"
                  ? "grid-cols-1"
                  : forcedBreakpoint === "tablet"
                    ? "grid-cols-2"
                    : "md:grid-cols-2 lg:grid-cols-3"
              )}
            >
              {visibleArticles.map((article) => (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => setSelectedArticle(article)}
                  style={{
                    backgroundColor: "var(--fs-card-bg, #fff8eb)",
                    borderColor: "var(--fs-ink, #4a2511)",
                    color: "var(--fs-ink, #4a2511)",
                    borderRadius: "var(--fs-radius, 24px)",
                    boxShadow: "0 6px 0 var(--fs-ink, #4a2511)",
                  }}
                  className="group flex h-full cursor-pointer flex-col border-[3px] p-5 text-left transition-all hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[var(--fs-accent,#fde68a)] sm:p-6"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold tracking-[0.02em] uppercase">
                    <span
                      style={{
                        backgroundColor: "var(--fs-accent, #fde68a)",
                        color: "var(--fs-ink, #4a2511)",
                        borderColor: "var(--fs-ink, #4a2511)",
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5"
                    >
                      <Tag className="size-3 shrink-0" />
                      <span>{article.category}</span>
                    </span>
                    <span className="opacity-70">{article.date}</span>
                  </div>

                  <h3 className="mt-3.5 text-lg leading-snug font-bold transition-opacity group-hover:opacity-80">
                    {article.title}
                  </h3>

                  <p
                    className="mt-2 flex-1 text-sm leading-relaxed"
                    style={{ color: "var(--fs-muted-ink, #6b4423)" }}
                  >
                    {article.summary}
                  </p>

                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold">
                    <span>Xem bài viết</span>
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div
              style={{ borderRadius: "var(--fs-radius, 24px)" }}
              className={`p-8 text-center ${GLASS_SURFACE_CLASS}`}
            >
              <p className="text-lg font-bold text-white">
                Không tìm thấy bài viết phù hợp với bộ lọc hiện tại.
              </p>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setActiveCategory("Tất cả");
                  setSearchQuery("");
                  setExtraLoaded(0);
                }}
                className="mt-4 h-10 cursor-pointer rounded-full border border-white/80 bg-white/15 px-5 text-sm font-bold text-white hover:bg-white/25 hover:text-[var(--fs-accent,#fde68a)]"
              >
                Đặt lại bộ lọc
              </Button>
            </div>
          )}

          {filteredArticles.length > 0 && (
            <div className="pt-1">
              {remainingCount > 0 ? (
                <button
                  type="button"
                  onClick={() => setExtraLoaded((prev) => prev + config.loadStep)}
                  className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/75 bg-[#07264d]/78 px-6 text-base font-bold text-white shadow-[0_6px_18px_rgba(4,18,40,0.28)] transition-all hover:bg-white/20 hover:text-[var(--fs-accent,#fde68a)] active:translate-y-0.5"
                >
                  <span>
                    {config.loadMoreLabel} ({remainingCount} bài)
                  </span>
                  <ChevronDown className="size-4" />
                </button>
              ) : (
                <div className="flex h-11 w-full items-center justify-center rounded-full border border-white/30 bg-[#07264d]/65 px-6 text-sm font-semibold text-white/85">
                  Đã hiển thị toàn bộ {filteredArticles.length} bài viết
                </div>
              )}
            </div>
          )}
        </section>
      );
    }

    if (sectionId === "newsletter") {
      return (
        <section
          key="newsletter"
          aria-label="Đăng ký nhận tin và tham gia cộng đồng"
          style={CARTOON_CARD_STYLE}
          className="pointer-events-auto border-[3px] p-6 text-center sm:p-9"
        >
          {config.newsletterBadge && (
            <span
              style={{
                backgroundColor: "var(--fs-accent, #fde68a)",
                color: "var(--fs-ink, #4a2511)",
              }}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#4a2511]/25 px-3.5 py-1 text-xs font-bold uppercase"
            >
              {config.newsletterBadge}
            </span>
          )}
          <h2 className="mt-3 text-2xl font-bold sm:text-3xl">{config.newsletterTitle}</h2>
          <p
            className="mx-auto mt-2 max-w-xl text-sm leading-relaxed sm:text-base"
            style={{ color: "var(--fs-muted-ink, #6b4423)" }}
          >
            {config.newsletterSubtitle}
          </p>

          {subscribedEmail ? (
            <div
              role="status"
              style={{ backgroundColor: "var(--fs-accent, #fde68a)" }}
              className="mx-auto mt-5 flex max-w-md items-center justify-center gap-2.5 rounded-2xl border-2 border-[#4a2511]/25 px-4 py-3 text-sm font-bold"
            >
              <CheckCircle2 className="size-5 shrink-0" />
              <span>Đã đăng ký nhận tin cho {subscribedEmail}!</span>
            </div>
          ) : (
            <form
              onSubmit={handleNewsletterSubmit}
              noValidate
              className="mx-auto mt-5 flex max-w-lg flex-col gap-2.5 sm:flex-row"
            >
              <label className="flex-1">
                <span className="sr-only">Địa chỉ email nhận bản tin</span>
                <input
                  type="email"
                  name="newsletter-email"
                  value={email}
                  onChange={(event) => setEmail(event.currentTarget.value)}
                  placeholder="nhap-email-cua-ban@example.com"
                  className="h-12 w-full rounded-full border-2 border-[color:var(--fs-ink,#4a2511)]/35 bg-[var(--fs-inner-bg,#ffffff)] px-5 text-base text-[var(--fs-ink,#4a2511)] placeholder:text-[color:var(--fs-muted-ink,#9c7a5c)]/75 focus:border-[var(--fs-ink,#4a2511)] focus:outline-none focus:ring-3 focus:ring-[var(--fs-cta,#f59e0b)]/40"
                />
              </label>
              <button
                type="submit"
                style={CARTOON_CTA_STYLE}
                className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full border-[3px] px-6 text-base font-bold whitespace-nowrap transition-all hover:brightness-105 active:translate-y-0.5"
              >
                <Mail className="size-4 shrink-0" />
                <span>{config.newsletterButtonLabel}</span>
              </button>
            </form>
          )}

          {newsletterError && (
            <p
              role="alert"
              className="mx-auto mt-3 max-w-lg rounded-xl border-2 border-[#c2410c]/40 bg-[#ffedd5] px-3.5 py-2 text-sm font-semibold text-[#9a3412]"
            >
              {newsletterError}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm font-bold">
            {config.discordHref && (
              <a
                href={config.discordHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border-2 border-[color:var(--fs-ink,#4a2511)]/25 bg-[var(--fs-inner-bg,#ffffff)] px-4 py-2 transition-colors hover:border-[var(--fs-ink,#4a2511)]"
              >
                <MessageCircle className="size-4" />
                <span>Discord cộng đồng</span>
              </a>
            )}
            {config.facebookHref && (
              <a
                href={config.facebookHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border-2 border-[color:var(--fs-ink,#4a2511)]/25 bg-[var(--fs-inner-bg,#ffffff)] px-4 py-2 transition-colors hover:border-[var(--fs-ink,#4a2511)]"
              >
                <Globe className="size-4" />
                <span>Fanpage Facebook</span>
              </a>
            )}
            <Link
              href="/lien-he"
              onClick={(event) => {
                if (!onPreviewNavigate) return;
                event.preventDefault();
                onPreviewNavigate("/lien-he");
              }}
              className="inline-flex items-center gap-2 rounded-full border-2 border-[color:var(--fs-ink,#4a2511)]/25 bg-[var(--fs-inner-bg,#ffffff)] px-4 py-2 transition-colors hover:border-[var(--fs-ink,#4a2511)]"
            >
              <Mail className="size-4" />
              <span>Gửi góp ý trực tiếp</span>
            </Link>
          </div>
        </section>
      );
    }

    return (
      <footer
        key="footer"
        aria-label="Chân trang Flavour Street"
        style={{ borderRadius: "var(--fs-radius, 24px)" }}
        className={`pointer-events-auto p-6 sm:p-8 ${GLASS_SURFACE_CLASS}`}
      >
        <div
          className={cn(
            "flex flex-col gap-6",
            forcedBreakpoint !== "mobile" && "md:flex-row md:items-center md:justify-between"
          )}
        >
          <div>
            <div className="text-lg font-bold" style={{ color: "var(--fs-accent, #fde68a)" }}>
              {config.footerBrand}
            </div>
            <p className="text-xs text-white/80 sm:text-sm">{config.footerTagline}</p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
            {visibleNavLinks.map((item) => {
              const isCurrent = item.href === activeNavHref;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={(event) => {
                    if (!onPreviewNavigate || !item.href.startsWith("/")) return;
                    event.preventDefault();
                    onPreviewNavigate(item.href);
                  }}
                  style={isCurrent ? { color: "var(--fs-accent, #fde68a)" } : undefined}
                  className={cn(
                    "transition-colors hover:text-[var(--fs-accent,#fde68a)]",
                    !isCurrent && "text-white/90"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex flex-col gap-1 text-xs text-white/80 sm:text-sm md:items-end">
            {config.footerEmail && (
              <a
                href={`mailto:${config.footerEmail}`}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--fs-accent,#fde68a)]"
              >
                <Mail className="size-3.5 shrink-0" />
                <span>{config.footerEmail}</span>
              </a>
            )}
            {config.footerAddress && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 shrink-0" />
                <span>{config.footerAddress}</span>
              </span>
            )}
          </div>
        </div>

        {config.footerCopyright && (
          <div className="mt-5 border-t border-white/15 pt-4 text-center text-xs text-white/70">
            {config.footerCopyright}
          </div>
        )}
      </footer>
    );
  }

  const articleModal = selectedArticle ? (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={selectedArticle.title}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          setSelectedArticle(null);
        }
      }}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-[#061b36]/82 p-4"
    >
      <div
        style={CARTOON_CARD_STYLE}
        className="relative w-full max-w-2xl overflow-hidden border-[3px] p-6 sm:p-8"
      >
        <button
          type="button"
          onClick={() => setSelectedArticle(null)}
          aria-label="Đóng bài viết"
          className="absolute top-4 right-4 z-10 flex size-10 cursor-pointer items-center justify-center rounded-full border-2 border-[#4a2511] bg-white text-[#4a2511] shadow-[0_2px_0_#4a2511] transition-colors hover:bg-[var(--fs-accent,#fde68a)]"
        >
          <X className="size-5" />
        </button>

        <div className="flex flex-wrap items-center gap-2 pr-12 text-xs font-bold tracking-[0.02em] uppercase">
          <span
            style={{ backgroundColor: "var(--fs-accent, #fde68a)" }}
            className="rounded-full border border-[#4a2511]/40 px-2.5 py-0.5"
          >
            {selectedArticle.category}
          </span>
          <span className="opacity-70">•</span>
          <span className="opacity-70">{selectedArticle.date}</span>
        </div>

        <h3 className="mt-3 text-xl font-bold sm:text-2xl">{selectedArticle.title}</h3>
        <p
          className="mt-3 text-base leading-relaxed"
          style={{ color: "var(--fs-muted-ink, #6b4423)" }}
        >
          {selectedArticle.content}
        </p>
      </div>
    </div>
  ) : null;

  if (onlySection) {
    return (
      <>
        {renderSection(onlySection)}
        {articleModal}
      </>
    );
  }

  return (
    <>
      <main className="pointer-events-none relative z-30 mx-auto flex w-full max-w-5xl flex-1 flex-col gap-12 px-5 pt-4 pb-36 sm:gap-14 sm:px-8 sm:pt-6 sm:pb-44">
        {visibleSections.map((sec) => renderSection(sec.id))}
      </main>
      {articleModal}
    </>
  );
}
