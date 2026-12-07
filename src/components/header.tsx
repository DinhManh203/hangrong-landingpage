"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  CartoonDownloadIcon,
  CartoonMenuIcon,
  CartoonSoundIcon,
} from "@/components/cartoon-icons";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Tổng quan", href: "/" },
  { label: "Tin tức", href: "/#tin-tuc" },
  { label: "Về chúng tôi", href: "/#ve-chung-toi" },
  { label: "Liên hệ", href: "/lien-he" },
] as const;

const GLASS_CONTROL_CLASS =
  "group rounded-full border border-white/80 bg-black/10 text-white shadow-[0_1px_4px_rgba(0,0,0,0.25)] backdrop-blur-[2px] transition-all hover:-translate-y-0.5 hover:bg-white/20 hover:text-[#fde68a] active:translate-y-0 dark:hover:bg-white/20";

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const activeHref = pathname === "/lien-he" ? "/lien-he" : pathname === "/" ? "/" : null;
  const highlightedHref = hoveredHref ?? activeHref;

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
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center">
          <Link
            href="/"
            aria-label="Flavour Street"
            className="inline-flex items-center transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98]"
          >
            <Image
              src="/logo-images/header_logo.png"
              alt="Flavour Street"
              width={324}
              height={160}
              loading="eager"
              className="h-14 w-auto select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)] sm:h-16"
            />
          </Link>
        </div>

        <MotionConfig reducedMotion="user">
          <nav
            aria-label="Main navigation"
            onMouseLeave={() => setHoveredHref(null)}
            className="hidden items-center justify-center gap-1 md:flex lg:gap-2 xl:gap-4"
          >
            {NAV_LINKS.map((item) => {
              const isHighlighted = highlightedHref === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onMouseEnter={() => setHoveredHref(item.href)}
                  onFocus={() => setHoveredHref(item.href)}
                  onBlur={() => setHoveredHref(null)}
                  className={cn(
                    "relative rounded-full px-2.5 py-1.5 text-xl font-semibold whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)] transition-all duration-200 focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:outline-none lg:px-4",
                    isHighlighted
                      ? "-translate-y-0.5 text-[#fde68a]"
                      : "text-white/95 hover:text-[#fde68a]"
                  )}
                >
                  {isHighlighted && (
                    <motion.span
                      layoutId="header-nav-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-full border border-white/45 bg-white/15 shadow-[0_2px_10px_rgba(0,0,0,0.2)] backdrop-blur-[2px]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </MotionConfig>

        <div className="flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMuted((prev) => !prev)}
            aria-label={muted ? "Bật âm thanh" : "Tắt âm thanh"}
            aria-pressed={!muted}
            className={cn("size-11 cursor-pointer", GLASS_CONTROL_CLASS)}
          >
            <CartoonSoundIcon muted={muted} className="size-5" />
          </Button>

          <Link
            href="/#tai-xuong"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "h-11 gap-2 px-5 text-base font-bold tracking-[0.02em] whitespace-nowrap sm:px-6 sm:text-lg",
              GLASS_CONTROL_CLASS
            )}
          >
            <CartoonDownloadIcon className="size-5" />
            <span>Tải xuống</span>
          </Link>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={mobileOpen}
            className={cn("size-11 cursor-pointer md:hidden", GLASS_CONTROL_CLASS)}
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
            className="mx-5 mt-1 rounded-2xl border border-white/25 bg-[#0f293c]/88 p-3 shadow-xl backdrop-blur-md md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2 text-lg font-semibold transition-colors hover:bg-white/15 hover:text-[#fde68a]",
                    activeHref === item.href ? "bg-white/15 text-[#fde68a]" : "text-white/95"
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
