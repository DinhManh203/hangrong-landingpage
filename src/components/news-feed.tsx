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
import { cn } from "@/lib/utils";

type NewsCategory = "Thông báo" | "Devlog" | "Cập nhật";
type FilterOption = "Tất cả" | NewsCategory;

interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: NewsCategory;
  date: string;
}

const CATEGORIES: readonly FilterOption[] = ["Tất cả", "Thông báo", "Devlog", "Cập nhật"];

const NEWS_ARTICLES: readonly NewsArticle[] = [
  {
    id: "devlog-scooter-physics",
    title: "Devlog #04: Cảm giác lái xe máy giao hàng & hiệu ứng bánh xe",
    summary:
      "Cách tụi mình tinh chỉnh gia tốc mượt mà và vệt tia cam bật lên dưới bánh sau khi shipper tăng tốc.",
    content:
      "Để mỗi chuyến giao hàng tạo cảm giác lanh lợi mà vẫn dễ điều khiển bằng một tay, nhóm thiết kế đường cong tăng tốc riêng cho xe đẩy và thêm hiệu ứng tia cam đồng bộ theo vận tốc thực.",
    category: "Devlog",
    date: "05/12/2026",
  },
  {
    id: "update-menu-dishes",
    title: "Bổ sung 8 món ăn đường phố mới: Bánh mì chảo & Hủ tiếu gõ",
    summary:
      "Thêm nhiều combo topping phong phú đòi hỏi phản xạ ghép món nhanh tay hơn trong giờ tan tầm.",
    content:
      "Bản cập nhật nội dung tháng 12 mang đến loạt nguyên liệu tươi mới, tiếng xèo xèo khi áp chảo và hệ thống đánh giá độ hài lòng giúp khách quen quay lại nhiều hơn.",
    category: "Cập nhật",
    date: "01/12/2026",
  },
  {
    id: "announce-trailer-preview",
    title: "Hé lộ đoạn Trailer giới thiệu chính thức trên trang Tổng quan",
    summary:
      "Trải nghiệm nút Xem Trailer cùng trình phát video tùy chỉnh ngay giữa bầu trời Flavour Street.",
    content:
      "Từ hôm nay, bạn có thể nhấn nút Xem Trailer ngay tại trang chủ để thưởng thức video giới thiệu sau màn lượn vòng của chiếc máy bay giấy.",
    category: "Thông báo",
    date: "27/11/2026",
  },
  {
    id: "devlog-foliage-sway",
    title: "Devlog #03: Khi tán cây góc phố đung đưa theo con trỏ chuột",
    summary:
      "Chia sẻ kỹ thuật kết hợp sin đa tần để tạo hiệu ứng gió thổi tự nhiên trên bụi cây hoạt họa.",
    content:
      "Thay vì vòng lặp cứng nhắc, mỗi cụm bụi cây dùng hàm smoothstep kết hợp vận tốc con trỏ chuột để phản ứng êm ái mỗi khi bạn lướt qua góc màn hình.",
    category: "Devlog",
    date: "22/11/2026",
  },
  {
    id: "update-night-lighting",
    title: "Cân chỉnh ánh sáng khu phố chiều tà & biển hiệu gỗ nổi bật",
    summary:
      "Nâng độ tương phản cho quầy hàng rong và bảng chữ DFVN Boris dễ đọc trên cả điện thoại.",
    content:
      "Nhóm mỹ thuật đã rà soát toàn bộ sắc độ bầu trời, khung kính mờ và thẻ hoạt họa kem nâu để giữ chữ rõ nét ở mọi điều kiện ánh sáng màn hình.",
    category: "Cập nhật",
    date: "18/11/2026",
  },
  {
    id: "announce-community-test",
    title: "Mở đăng ký góp ý & thử nghiệm cùng cộng đồng indie Sài Gòn",
    summary:
      "Gửi ý tưởng món ăn quê hương bạn muốn xuất hiện trong khu phố qua trang Liên hệ.",
    content:
      "Mỗi góp ý về món đặc sản vùng miền hoặc nhiệm vụ giao hàng vui nhộn đều được tụi mình ghi nhận cho lộ trình phát triển quý tới.",
    category: "Thông báo",
    date: "12/11/2026",
  },
  {
    id: "update-sound-street",
    title: "Bản vá âm thanh vỉa hè: Thêm tiếng chuông xe và rao hàng",
    summary:
      "Tinh chỉnh âm lượng cân bằng hơn giữa tiếng bếp nấu, xe cộ và nhạc nền vui tươi.",
    content:
      "Bản vá nhỏ giúp các lớp hiệu ứng âm thanh tách bạch rõ ràng hơn khi nhiều đơn hàng đổ về cùng lúc.",
    category: "Cập nhật",
    date: "06/11/2026",
  },
  {
    id: "devlog-ui-cards",
    title: "Devlog #02: Thiết kế hệ thống thẻ hoạt họa viền nâu đặc trưng",
    summary:
      "Lý do tụi mình chọn bảng màu kem ấm #fff8eb kết hợp sắc vàng bơ #fde68a làm điểm nhấn.",
    content:
      "Ngôn ngữ thẻ bo tròn viền dày giúp giao diện vừa thân thiện như menu quán ăn, vừa nổi bật trên nền trời xanh chuyển sắc.",
    category: "Devlog",
    date: "29/10/2026",
  },
  {
    id: "announce-kickoff",
    title: "Nhật ký khởi động dự án Flavour Street — Hàng Rong Việt Nam",
    summary:
      "Cột mốc đầu tiên đánh dấu ngày đội ngũ chính thức bắt tay xây dựng khu phố ẩm thực.",
    content:
      "Từ vài bản vẽ nháp đầu tiên về chiếc xe máy giao đồ ăn, dự án giờ đã có website chính thức, bản dựng thử nghiệm và cộng đồng đồng hành.",
    category: "Thông báo",
    date: "15/10/2026",
  },
] as const;

const PAGE_BATCH = 6;
const LOAD_STEP = 3;

const GLASS_SURFACE_CLASS =
  "rounded-3xl border border-white/28 bg-[#07264d]/78 text-white shadow-[0_18px_44px_rgba(4,18,40,0.28)]";

const CARTOON_SURFACE_CLASS =
  "rounded-3xl border-[3px] border-[#4a2511] bg-[#fff8eb] text-[#4a2511] shadow-[0_8px_0_#4a2511]";

export function NewsFeed() {
  const [activeCategory, setActiveCategory] = useState<FilterOption>("Tất cả");
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_BATCH);
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

  const [email, setEmail] = useState("");
  const [newsletterError, setNewsletterError] = useState<string | null>(null);
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredArticles = NEWS_ARTICLES.filter((article) => {
    const matchesCategory = activeCategory === "Tất cả" || article.category === activeCategory;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      article.title.toLowerCase().includes(normalizedQuery) ||
      article.summary.toLowerCase().includes(normalizedQuery) ||
      article.category.toLowerCase().includes(normalizedQuery)
    );
  });

  const visibleArticles = filteredArticles.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredArticles.length - visibleArticles.length);

  function handleSelectCategory(category: FilterOption) {
    setActiveCategory(category);
    setVisibleCount(PAGE_BATCH);
  }

  function handleSearchChange(next: string) {
    setSearchQuery(next);
    setVisibleCount(PAGE_BATCH);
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

  return (
    <>
      <main className="pointer-events-none relative z-30 mx-auto flex w-full max-w-5xl flex-1 flex-col gap-12 px-5 pt-4 pb-36 sm:gap-14 sm:px-8 sm:pt-6 sm:pb-44">
        {/* Category Filter & Latest News Grid & Pagination / Load More */}
        <section aria-label="Danh sách bài viết mới nhất" className="pointer-events-auto space-y-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-xl font-bold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)] sm:text-2xl">
                Chuyên mục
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
                      className={cn(
                        "cursor-pointer rounded-full border px-4 py-1.5 text-sm font-bold transition-all sm:text-base",
                        isActive
                          ? "border-[#4a2511] bg-[#fde68a] text-[#4a2511] shadow-[0_3px_0_#4a2511]"
                          : "border-white/50 bg-[#07264d]/72 text-white/95 hover:border-[#fde68a]/80 hover:bg-white/20 hover:text-[#fde68a]"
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
                placeholder="Tìm tin tức..."
                className="h-10 w-full rounded-full border border-white/50 bg-[#07264d]/78 pr-4 pl-10 text-sm text-white placeholder:text-white/65 transition-colors focus:border-[#fde68a] focus:outline-none focus:ring-2 focus:ring-[#fde68a]/40 sm:text-base"
              />
            </label>
          </div>

          <div className="flex items-center justify-between pt-2">
            <h1 className="text-2xl font-bold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.3)] sm:text-3xl">
              Tin tức mới nhất
            </h1>
            <span className="text-sm font-semibold text-white/85">
              {filteredArticles.length} bài viết
            </span>
          </div>

          {visibleArticles.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {visibleArticles.map((article) => (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => setSelectedArticle(article)}
                  className="group flex h-full cursor-pointer flex-col rounded-3xl border-[3px] border-[#4a2511] bg-[#fff8eb] p-5 text-left text-[#4a2511] shadow-[0_6px_0_#4a2511] transition-all hover:-translate-y-1 hover:shadow-[0_10px_0_#4a2511] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#fde68a] sm:p-6"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold tracking-[0.02em] uppercase">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4a2511]/40 bg-[#fde68a] px-2.5 py-0.5 text-[#4a2511]">
                      <Tag className="size-3 shrink-0" />
                      <span>{article.category}</span>
                    </span>
                    <span className="text-[#8b6f56]">{article.date}</span>
                  </div>

                  <h3 className="mt-3.5 text-lg leading-snug font-bold text-[#4a2511] transition-colors group-hover:text-[#b45309]">
                    {article.title}
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#6b4423]">
                    {article.summary}
                  </p>

                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#4a2511] group-hover:text-[#b45309]">
                    <span>Xem bài viết</span>
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className={`p-8 text-center ${GLASS_SURFACE_CLASS}`}>
              <p className="text-lg font-bold text-white">
                Không tìm thấy bài viết phù hợp với bộ lọc hiện tại.
              </p>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setActiveCategory("Tất cả");
                  setSearchQuery("");
                  setVisibleCount(PAGE_BATCH);
                }}
                className="mt-4 h-10 cursor-pointer rounded-full border border-white/80 bg-white/15 px-5 text-sm font-bold text-white hover:bg-white/25 hover:text-[#fde68a]"
              >
                Đặt lại bộ lọc
              </Button>
            </div>
          )}

          {/* 5. Pagination / Load More */}
          {filteredArticles.length > 0 && (
            <div className="pt-1">
              {remainingCount > 0 ? (
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + LOAD_STEP)}
                  className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/75 bg-[#07264d]/78 px-6 text-base font-bold text-white shadow-[0_6px_18px_rgba(4,18,40,0.28)] transition-all hover:bg-white/20 hover:text-[#fde68a] active:translate-y-0.5"
                >
                  <span>Xem thêm tin tức ({remainingCount} bài)</span>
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

        {/* 6. Newsletter / Community */}
        <section
          aria-label="Đăng ký nhận tin và tham gia cộng đồng"
          className={`pointer-events-auto p-6 text-center sm:p-9 ${CARTOON_SURFACE_CLASS}`}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#4a2511]/25 bg-[#fef3c7] px-3.5 py-1 text-xs font-bold text-[#b45309] uppercase">
            Stay Updated
          </span>
          <h2 className="mt-3 text-2xl font-bold text-[#4a2511] sm:text-3xl">
            Nhận bản tin &amp; gia nhập cộng đồng Flavour Street
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#6b4423] sm:text-base">
            Đăng ký email để nhận thông báo bản cập nhật mới nhất hoặc kết nối cùng bạn chơi khác.
          </p>

          {subscribedEmail ? (
            <div
              role="status"
              className="mx-auto mt-5 flex max-w-md items-center justify-center gap-2.5 rounded-2xl border-2 border-[#4a2511]/25 bg-[#fde68a]/75 px-4 py-3 text-sm font-bold text-[#4a2511]"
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
                  className="h-12 w-full rounded-full border-2 border-[#4a2511]/35 bg-white px-5 text-base text-[#4a2511] placeholder:text-[#9c7a5c] focus:border-[#4a2511] focus:outline-none focus:ring-3 focus:ring-[#f59e0b]/40"
                />
              </label>
              <button
                type="submit"
                className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full border-[3px] border-[#4a2511] bg-[#f59e0b] px-6 text-base font-bold whitespace-nowrap text-[#4a2511] shadow-[0_4px_0_#4a2511] transition-all hover:bg-[#fbbf24] active:translate-y-0.5 active:shadow-[0_2px_0_#4a2511]"
              >
                <Mail className="size-4 shrink-0" />
                <span>Đăng ký</span>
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
            <a
              href="https://discord.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#4a2511]/25 bg-white px-4 py-2 text-[#4a2511] transition-colors hover:border-[#4a2511] hover:bg-[#fef3c7]"
            >
              <MessageCircle className="size-4" />
              <span>Discord cộng đồng</span>
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#4a2511]/25 bg-white px-4 py-2 text-[#4a2511] transition-colors hover:border-[#4a2511] hover:bg-[#fef3c7]"
            >
              <Globe className="size-4" />
              <span>Fanpage Facebook</span>
            </a>
            <Link
              href="/lien-he"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#4a2511]/25 bg-white px-4 py-2 text-[#4a2511] transition-colors hover:border-[#4a2511] hover:bg-[#fef3c7]"
            >
              <Mail className="size-4" />
              <span>Gửi góp ý trực tiếp</span>
            </Link>
          </div>
        </section>

        {/* 7. Footer */}
        <footer
          aria-label="Chân trang Flavour Street"
          className={`pointer-events-auto p-6 sm:p-8 ${GLASS_SURFACE_CLASS}`}
        >
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-lg font-bold text-[#fde68a]">Flavour Street</div>
              <p className="text-xs text-white/80 sm:text-sm">
                Phố Ẩm Thực Hàng Rong • Indie Game Studio
              </p>
            </div>

            <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
              <Link href="/" className="text-white/90 transition-colors hover:text-[#fde68a]">
                Tổng quan
              </Link>
              <Link href="/tin-tuc" className="text-[#fde68a]">
                Tin tức
              </Link>
              <Link
                href="/ve-chung-toi"
                className="text-white/90 transition-colors hover:text-[#fde68a]"
              >
                Về chúng tôi
              </Link>
              <Link
                href="/lien-he"
                className="text-white/90 transition-colors hover:text-[#fde68a]"
              >
                Liên hệ
              </Link>
            </nav>

            <div className="flex flex-col gap-1 text-xs text-white/80 sm:text-sm md:items-end">
              <a
                href="mailto:hello@flavourstreet.vn"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#fde68a]"
              >
                <Mail className="size-3.5 shrink-0" />
                <span>hello@flavourstreet.vn</span>
              </a>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 shrink-0" />
                <span>Quận 1, TP. Hồ Chí Minh</span>
              </span>
            </div>
          </div>

          <div className="mt-5 border-t border-white/15 pt-4 text-center text-xs text-white/70">
            © 2026 Flavour Street. Bảo lưu mọi quyền.
          </div>
        </footer>
      </main>

      {selectedArticle && (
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
          <div className={`relative w-full max-w-2xl overflow-hidden p-6 sm:p-8 ${CARTOON_SURFACE_CLASS}`}>
            <button
              type="button"
              onClick={() => setSelectedArticle(null)}
              aria-label="Đóng bài viết"
              className="absolute top-4 right-4 z-10 flex size-10 cursor-pointer items-center justify-center rounded-full border-2 border-[#4a2511] bg-white text-[#4a2511] shadow-[0_2px_0_#4a2511] transition-colors hover:bg-[#fde68a]"
            >
              <X className="size-5" />
            </button>

            <div className="flex flex-wrap items-center gap-2 pr-12 text-xs font-bold tracking-[0.02em] uppercase">
              <span className="rounded-full border border-[#4a2511]/40 bg-[#fde68a] px-2.5 py-0.5 text-[#4a2511]">
                {selectedArticle.category}
              </span>
              <span className="text-[#8b6f56]">•</span>
              <span className="text-[#8b6f56]">{selectedArticle.date}</span>
            </div>

            <h3 className="mt-3 text-xl font-bold text-[#4a2511] sm:text-2xl">
              {selectedArticle.title}
            </h3>
            <p className="mt-3 text-base leading-relaxed text-[#6b4423]">
              {selectedArticle.content}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
