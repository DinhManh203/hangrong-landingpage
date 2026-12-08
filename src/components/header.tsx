"use client";

import { type MouseEvent, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { CartoonDownloadIcon, CartoonMenuIcon } from "@/components/cartoon-icons";
import { SmartImage } from "@/components/media-asset";
import { Button, buttonVariants } from "@/components/ui/button";
import { DEFAULT_SITE_CONFIG } from "@/lib/default-site-config";
import type { Breakpoint } from "@/lib/builder-schema";
import type { HeaderConfig } from "@/lib/site-config-schema";
import { cn } from "@/lib/utils";

const GLASS_CONTROL_CLASS =
  "group rounded-full border border-white/80 bg-[#082d5c]/55 text-white shadow-[0_1px_4px_rgba(0,0,0,0.25)] transition-all hover:-translate-y-0.5 hover:bg-white/20 hover:text-[var(--fs-accent,#fde68a)] active:translate-y-0 dark:hover:bg-white/20";

export interface HeaderProps {
  config?: HeaderConfig;
  activePathOverride?: string;
  forcedBreakpoint?: Breakpoint;
  onPreviewNavigate?: (href: string) => void;
}

export function Header({
  config = DEFAULT_SITE_CONFIG.header,
  activePathOverride,
  forcedBreakpoint,
  onPreviewNavigate,
}: HeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const visibleLinks = config.navLinks.filter((item) => item.visible);
  const currentPath = activePathOverride ?? pathname;
  const activeHref =
    visibleLinks.find((item) => !item.href.includes("#") && item.href === currentPath)?.href ?? null;
  const highlightedHref = hoveredHref ?? activeHref;
  const isForcedMobile = forcedBreakpoint === "mobile";
  const isForcedDesktopOrTablet = forcedBreakpoint === "desktop" || forcedBreakpoint === "tablet";

  function handleNavClick(event: MouseEvent<HTMLAnchorElement>, href: string, closeMobile = false) {
    if (closeMobile) setMobileOpen(false);
    if (!onPreviewNavigate) return;
    if (href.startsWith("/")) {
      event.preventDefault();
      onPreviewNavigate(href);
    }
  }

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    }
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  return (
    <header className="relative z-50 w-full">
      <div
        className={cn(
          "mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-4 sm:px-8",
          !isForcedMobile && "lg:grid lg:grid-cols-[1fr_auto_1fr]"
        )}
      >
        <div className="flex items-center">
          <Link
            href="/"
            aria-label={config.logoAlt}
            onClick={(e) => handleNavClick(e, "/")}
            className="inline-flex items-center transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98]"
          >
            <SmartImage
              src={config.logoSrc}
              alt={config.logoAlt}
              width={324}
              height={160}
              loading="eager"
              className="aspect-[324/160] h-14 w-auto select-none object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)] sm:h-16"
            />
          </Link>
        </div>

        <MotionConfig reducedMotion="user">
          <nav
            aria-label="Main navigation"
            onMouseLeave={() => setHoveredHref(null)}
            className={cn(
              "items-center justify-center gap-1 lg:gap-2 xl:gap-4",
              isForcedMobile ? "hidden" : isForcedDesktopOrTablet ? "flex" : "hidden md:flex"
            )}
          >
            {visibleLinks.map((item) => {
              const isHighlighted = highlightedHref === item.href;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  onMouseEnter={() => setHoveredHref(item.href)}
                  onFocus={() => setHoveredHref(item.href)}
                  onBlur={() => setHoveredHref(null)}
                  style={isHighlighted ? { color: "var(--fs-accent, #fde68a)" } : undefined}
                  className={cn(
                    "relative rounded-full px-2.5 py-1.5 text-xl font-semibold whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)] transition-all duration-200 focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:outline-none lg:px-4",
                    isHighlighted
                      ? "-translate-y-0.5 text-[var(--fs-accent,#fde68a)]"
                      : "text-white/95 hover:text-[var(--fs-accent,#fde68a)]"
                  )}
                >
                  {isHighlighted && (
                    <motion.span
                      layoutId="header-nav-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-full border border-white/45 bg-white/18 shadow-[0_2px_10px_rgba(0,0,0,0.2)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </MotionConfig>

        <div className="flex items-center justify-end gap-2.5">
          <Link
            href={config.downloadHref}
            onClick={(e) => handleNavClick(e, config.downloadHref)}
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "h-11 gap-2 px-5 text-base font-bold tracking-[0.02em] whitespace-nowrap sm:px-6 sm:text-lg",
              GLASS_CONTROL_CLASS
            )}
          >
            <CartoonDownloadIcon className="size-5" />
            <span>{config.downloadLabel}</span>
          </Link>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={mobileOpen}
            className={cn(
              "size-11 cursor-pointer",
              isForcedMobile ? "inline-flex" : isForcedDesktopOrTablet ? "hidden" : "md:hidden",
              GLASS_CONTROL_CLASS
            )}
          >
            <CartoonMenuIcon open={mobileOpen} className="size-5" />
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
            className={cn(
              "mx-5 mt-1 rounded-2xl border border-white/25 bg-[#0f293c]/95 p-3 shadow-xl",
              !isForcedMobile && "md:hidden"
            )}
          >
            <div className="flex flex-col gap-1">
              {visibleLinks.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href, true)}
                  className={cn(
                    "rounded-lg px-3 py-2 text-lg font-semibold transition-colors hover:bg-white/15 hover:text-[var(--fs-accent,#fde68a)]",
                    activeHref === item.href ? "bg-white/15 text-[var(--fs-accent,#fde68a)]" : "text-white/95"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
