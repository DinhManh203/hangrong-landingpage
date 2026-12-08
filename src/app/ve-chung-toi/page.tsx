import type { Metadata } from "next";
import {
  ArrowDown,
  Bike,
  Code2,
  Compass,
  Flame,
  Gamepad2,
  Heart,
  MapPin,
  MessageCircle,
  Music,
  Palette,
  Play,
  Sparkles,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CornerBushes } from "@/components/corner-bushes";
import { Header } from "@/components/header";

export const metadata: Metadata = {
  title: "Về chúng tôi | Flavour Street",
  description:
    "Khám phá câu chuyện, sứ mệnh, sản phẩm và đội ngũ phát triển đứng sau trò chơi Flavour Street.",
};

const HERO_STATS = [
  { value: "2024", label: "Năm khởi đầu" },
  { value: "30+", label: "Món đường phố" },
  { value: "100%", label: "Indie Việt" },
] as const;

const MISSION_VALUES = [
  {
    title: "Bản sắc gần gũi",
    description:
      "Tái hiện trọn vẹn âm thanh rộn rã, bảng hiệu mộc mạc và hương vị vỉa hè thân quen.",
    icon: Flame,
  },
  {
    title: "Vui tay dễ chạm",
    description:
      "Nhịp độ nấu nướng và giao hàng mượt mà, dễ làm quen nhưng đầy thử thách lúc cao điểm.",
    icon: Sparkles,
  },
  {
    title: "Cùng cộng đồng lớn lên",
    description:
      "Mỗi phản hồi của người chơi đều là chất liệu giúp khu phố ngày càng sống động hơn.",
    icon: Heart,
  },
] as const;

const GAME_FEATURES = [
  { label: "Đứng bếp chế biến món", icon: UtensilsCrossed },
  { label: "Chạy xe giao hàng nhanh", icon: Bike },
  { label: "Mở rộng gánh hàng rong", icon: Store },
  { label: "Khám phá từng góc phố", icon: Compass },
] as const;

const TEAM_MEMBERS = [
  {
    name: "Minh Anh",
    role: "Game Designer",
    bio: "Xây dựng vòng lặp lối chơi và cân bằng thử thách từng màn.",
    initials: "MA",
    icon: Gamepad2,
  },
  {
    name: "Gia Huy",
    role: "Lead Artist",
    bio: "Thổi hồn nét vẽ tay cho món ăn, nhân vật và phố phường.",
    initials: "GH",
    icon: Palette,
  },
  {
    name: "Thảo Nguyên",
    role: "Gameplay Developer",
    bio: "Hoàn thiện chuyển động xe cộ và hiệu ứng mượt trên mọi máy.",
    initials: "TN",
    icon: Code2,
  },
  {
    name: "Đức Thịnh",
    role: "Sound & Story",
    bio: "Chăm chút tiếng rao, âm thanh đường phố và lời thoại dí dỏm.",
    initials: "ĐT",
    icon: Music,
  },
] as const;

const CARTOON_CARD_CLASS =
  "rounded-3xl border-[3px] border-[#4a2511] bg-[#fff8eb] text-[#4a2511] shadow-[0_8px_0_#4a2511]";

const GLASS_CARD_CLASS =
  "rounded-3xl border border-white/28 bg-[#07264d]/78 text-white shadow-[0_18px_44px_rgba(4,18,40,0.28)]";

export default function AboutPage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-linear-to-b from-[#0e4990] via-[#1c5ca1] to-[#68a7cd]">
      <Header />

      <main className="pointer-events-none relative z-30 mx-auto flex w-full max-w-5xl flex-1 flex-col gap-16 px-5 pt-8 pb-36 sm:gap-20 sm:px-8 sm:pt-12 sm:pb-44">
        {/* 1. Hero */}
        <section
          aria-label="Giới thiệu chung"
          className="pointer-events-auto flex flex-col items-center text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white/45 bg-white/14 px-4 py-1 text-sm font-bold tracking-[0.03em] text-[#fde68a]">
            <Sparkles className="size-4" />
            <span>Về Flavour Street</span>
          </span>

          <h1 className="mt-4 max-w-3xl text-4xl leading-tight font-bold text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.3)] sm:text-5xl">
            Mang cả góc phố ẩm thực Việt lên hành trình giao hàng vui nhộn
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.25)] sm:text-lg">
            Chúng mình tạo nên Flavour Street từ tình yêu với những gánh hàng rong đầu ngõ, mùi
            khói bếp quen thuộc và năng lượng rộn ràng của đường phố mỗi buổi chiều.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#games-showcase"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-white/85 bg-[#0a3061]/70 px-6 text-base font-bold text-white shadow-[0_4px_14px_rgba(0,0,0,0.22)] transition-all hover:-translate-y-0.5 hover:bg-white/28 hover:text-[#fde68a]"
            >
              <span>Khám phá game</span>
              <ArrowDown className="size-4" />
            </a>
            <a
              href="#contact-cta"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-white/50 bg-[#07264d]/65 px-6 text-base font-bold text-white/95 transition-all hover:-translate-y-0.5 hover:bg-white/20 hover:text-[#fde68a]"
            >
              <span>Kết nối đội ngũ</span>
            </a>
          </div>

          <div className="mt-9 grid w-full max-w-xl grid-cols-3 gap-3 sm:gap-4">
            {HERO_STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/25 bg-[#07264d]/72 px-3 py-3.5"
              >
                <div className="text-2xl font-bold text-[#fde68a] sm:text-3xl">{stat.value}</div>
                <div className="mt-0.5 text-xs text-white/85 sm:text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Our Story */}
        <section
          aria-label="Câu chuyện của chúng tôi"
          className={`pointer-events-auto grid items-center gap-7 p-6 sm:p-9 lg:grid-cols-12 ${GLASS_CARD_CLASS}`}
        >
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-[#fde68a]/55 bg-linear-to-b from-[#0e4990] via-[#2770b4] to-[#8ac0dc] p-6 shadow-inner lg:col-span-5">
            <Image
              src="/logo-images/header_logo.png"
              alt="Logo Flavour Street"
              width={324}
              height={160}
              loading="eager"
              className="h-20 w-[162px] select-none drop-shadow-[0_4px_8px_rgba(0,0,0,0.3)]"
            />
            <div className="mt-2 size-32 sm:size-36">
              <Image
                src="/gif/loading-rider-transparent.webp"
                alt="Nhân vật giao hàng Flavour Street"
                width={256}
                height={256}
                unoptimized
                className="size-full object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.28)]"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <span className="text-sm font-bold tracking-[0.04em] text-[#fde68a] uppercase">
              Our Story
            </span>
            <h2 className="mt-1.5 text-2xl font-bold text-white sm:text-3xl">
              Từ ý tưởng nhỏ bên xe đẩy vỉa hè
            </h2>
            <p className="mt-3 text-base leading-relaxed text-white/90">
              Dự án bắt đầu vào một buổi tối cuối năm tại Sài Gòn, khi cả nhóm tự hỏi: điều gì sẽ
              xảy ra nếu mọi khung cảnh quen thuộc từ tô hủ tiếu gõ đến anh shipper chạy ngược xuôi
              được đưa vào một tựa game hoạt họa đầy màu sắc?
            </p>
            <p className="mt-3 text-base leading-relaxed text-white/85">
              Sau nhiều tháng phác thảo tay và thử nghiệm cơ chế nấu ăn kết hợp chạy xe giao hàng,
              Flavour Street dần thành hình với mục tiêu mang lại trải nghiệm thư giãn nhưng luôn
              rộn rã tiếng cười.
            </p>
          </div>
        </section>

        {/* 3. Mission & Values */}
        <section aria-label="Sứ mệnh và giá trị" className="pointer-events-auto">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold tracking-[0.04em] text-[#fde68a] uppercase">
              Mission &amp; Values
            </span>
            <h2 className="mt-1.5 text-2xl font-bold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)] sm:text-3xl">
              Điều tụi mình luôn giữ trong từng sản phẩm
            </h2>
          </div>

          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {MISSION_VALUES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`flex flex-col p-6 transition-transform duration-200 hover:-translate-y-1 ${GLASS_CARD_CLASS}`}
                >
                  <div className="flex size-12 items-center justify-center rounded-2xl border-2 border-[#4a2511] bg-[#fde68a] text-[#4a2511] shadow-[0_3px_0_#4a2511]">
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
        </section>

        {/* 4. Games Showcase */}
        <section
          id="games-showcase"
          aria-label="Giới thiệu trò chơi"
          className={`pointer-events-auto scroll-mt-8 p-6 sm:p-9 ${CARTOON_CARD_CLASS}`}
        >
          <div className="grid items-center gap-7 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="flex flex-col items-center rounded-2xl border-[3px] border-[#4a2511] bg-linear-to-b from-[#0e4990] via-[#2770b4] to-[#8ac0dc] p-6 text-center text-white shadow-[0_4px_0_#4a2511]">
                <span className="rounded-full border border-[#fde68a]/70 bg-black/25 px-3 py-0.5 text-xs font-bold text-[#fde68a]">
                  Dự án chủ lực
                </span>
                <Image
                  src="/logo-images/header_logo.png"
                  alt="Flavour Street Showcase"
                  width={324}
                  height={160}
                  className="mt-3 h-24 w-[194px] select-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.35)]"
                />
                <p className="mt-2 text-sm text-white/90">Mô phỏng ẩm thực &amp; giao hàng indie</p>
                <Link
                  href="/"
                  className="mt-5 inline-flex h-10 items-center gap-2 rounded-full border border-white/85 bg-[#082d5c]/60 px-5 text-sm font-bold text-white transition-all hover:bg-white/25 hover:text-[#fde68a]"
                >
                  <Play className="size-4" />
                  <span>Xem Trailer trên Tổng quan</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <span className="text-sm font-bold tracking-[0.04em] text-[#b45309] uppercase">
                Games Showcase
              </span>
              <h2 className="mt-1 text-2xl font-bold text-[#4a2511] sm:text-3xl">
                Flavour Street — Phố Hàng Rong
              </h2>
              <p className="mt-2.5 text-base leading-relaxed text-[#6b4423]">
                Vào vai chủ quán nhỏ kiêm shipper lanh lợi: chuẩn bị nguyên liệu, canh lửa đúng lúc
                rồi phóng xe giao nóng đến từng thực khách đang chờ dọc khu phố.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {GAME_FEATURES.map((feat) => {
                  const Icon = feat.icon;
                  return (
                    <div
                      key={feat.label}
                      className="flex items-center gap-3 rounded-2xl border-2 border-[#4a2511]/20 bg-white/90 px-3.5 py-2.5"
                    >
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-[#4a2511] bg-[#fde68a]">
                        <Icon className="size-4 text-[#4a2511]" />
                      </div>
                      <span className="text-sm font-bold text-[#4a2511] sm:text-base">
                        {feat.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Team */}
        <section aria-label="Đội ngũ phát triển" className="pointer-events-auto">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold tracking-[0.04em] text-[#fde68a] uppercase">
              Team
            </span>
            <h2 className="mt-1.5 text-2xl font-bold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)] sm:text-3xl">
              Những thành viên đồng hành
            </h2>
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-white/85 sm:text-base">
              <MapPin className="size-4 text-[#fde68a]" />
              <span>Nhóm phát triển mẫu tại TP. Hồ Chí Minh</span>
            </p>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM_MEMBERS.map((member) => {
              const Icon = member.icon;
              return (
                <div
                  key={member.name}
                  className={`flex flex-col items-center p-5 text-center transition-transform duration-200 hover:-translate-y-1 ${GLASS_CARD_CLASS}`}
                >
                  <div className="relative flex size-16 items-center justify-center rounded-full border-[2.5px] border-[#4a2511] bg-[#fde68a] text-lg font-bold text-[#4a2511] shadow-[0_3px_0_#4a2511]">
                    <span>{member.initials}</span>
                    <span className="absolute -right-1 -bottom-1 flex size-7 items-center justify-center rounded-full border-2 border-[#4a2511] bg-white text-[#4a2511]">
                      <Icon className="size-3.5" />
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-white">{member.name}</h3>
                  <div className="text-xs font-bold tracking-[0.03em] text-[#fde68a] uppercase">
                    {member.role}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-white/85">{member.bio}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 6. Contact CTA */}
        <section
          id="contact-cta"
          aria-label="Kêu gọi liên hệ"
          className={`pointer-events-auto scroll-mt-8 px-6 py-8 text-center sm:px-10 sm:py-10 ${CARTOON_CARD_CLASS}`}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#4a2511]/25 bg-[#fef3c7] px-3.5 py-1 text-xs font-bold text-[#b45309] uppercase">
            Contact CTA
          </span>
          <h2 className="mt-3 text-2xl font-bold text-[#4a2511] sm:text-3xl">
            Cùng trò chuyện với đội ngũ Flavour Street
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-base leading-relaxed text-[#6b4423]">
            Bạn muốn góp ý tính năng mới, hợp tác phát triển hay chỉ đơn giản là gửi lời chào? Hãy
            ghé trang liên hệ của tụi mình nhé!
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/lien-he"
              className="inline-flex h-12 items-center gap-2 rounded-full border-[3px] border-[#4a2511] bg-[#f59e0b] px-7 text-base font-bold text-[#4a2511] shadow-[0_4px_0_#4a2511] transition-all hover:bg-[#fbbf24] active:translate-y-0.5 active:shadow-[0_2px_0_#4a2511] sm:text-lg"
            >
              <MessageCircle className="size-5 shrink-0" />
              <span>Liên hệ ngay</span>
            </Link>
            <Link
              href="/"
              className="inline-flex h-12 items-center gap-2 rounded-full border-[3px] border-[#4a2511] bg-white px-7 text-base font-bold text-[#4a2511] shadow-[0_4px_0_#4a2511] transition-all hover:bg-[#fef3c7] active:translate-y-0.5 active:shadow-[0_2px_0_#4a2511] sm:text-lg"
            >
              <Play className="size-4 shrink-0" />
              <span>Về Tổng quan</span>
            </Link>
          </div>
        </section>
      </main>

      <CornerBushes />
    </div>
  );
}
