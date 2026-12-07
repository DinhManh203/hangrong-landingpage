import type { Metadata } from "next";
import { Clock, Globe, Mail, MapPin, MessageCircle } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { CornerBushes } from "@/components/corner-bushes";
import { Header } from "@/components/header";

export const metadata: Metadata = {
  title: "Liên hệ | Flavour Street",
  description: "Liên hệ với đội ngũ Flavour Street qua form hoặc các kênh cộng đồng.",
};

const CONTACT_CHANNELS = [
  {
    label: "Email hỗ trợ",
    value: "hello@flavourstreet.vn",
    href: "mailto:hello@flavourstreet.vn",
    icon: Mail,
  },
  {
    label: "Discord cộng đồng",
    value: "discord.gg/flavourstreet",
    href: "https://discord.com",
    icon: MessageCircle,
  },
  {
    label: "Fanpage Facebook",
    value: "fb.com/flavourstreet",
    href: "https://facebook.com",
    icon: Globe,
  },
  {
    label: "Địa chỉ",
    value: "Quận 1, TP. Hồ Chí Minh",
    href: null,
    icon: MapPin,
  },
] as const;

export default function ContactPage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-linear-to-b from-[#0e4990] via-[#2770b4] to-[#8ac0dc]">
      <Header />

      <main className="pointer-events-none relative z-30 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-5 pt-3 pb-32 sm:px-8 sm:pt-4 sm:pb-36">
        <div className="pointer-events-auto w-full">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-3xl font-bold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.3)] sm:text-4xl">
              Liên hệ với chúng tôi
            </h1>
            <p className="mt-1.5 text-base text-white/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.28)] sm:text-lg">
              Gửi góp ý, báo lỗi hoặc đề xuất hợp tác cùng tụi mình ngay tại đây.
            </p>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <section
              aria-label="Thông tin liên hệ"
              className="flex h-full flex-col rounded-3xl border-[3px] border-[#4a2511] bg-[#fff8eb] p-6 text-[#4a2511] shadow-[0_6px_0_#4a2511] sm:p-7 lg:col-span-5"
            >
              <h2 className="text-2xl font-bold">Thông tin kết nối</h2>
              <p className="mt-1 text-base text-[#6b4423]">
                Đội ngũ luôn sẵn sàng lắng nghe phản hồi từ người chơi và đối tác.
              </p>

              <div className="mt-4 flex flex-col gap-2.5">
                {CONTACT_CHANNELS.map((item) => {
                  const Icon = item.icon;
                  const content = (
                    <div className="flex items-center gap-3.5 rounded-2xl border-2 border-[#4a2511]/20 bg-white/85 px-4 py-2.5 transition-colors hover:border-[#4a2511]/50 hover:bg-white">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-[#4a2511] bg-[#fde68a]">
                        <Icon className="size-[18px] text-[#4a2511]" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#8b6f56]">{item.label}</div>
                        <div className="truncate text-base font-bold text-[#4a2511]">
                          {item.value}
                        </div>
                      </div>
                    </div>
                  );

                  return item.href ? (
                    <a
                      key={item.label}
                      href={item.href}
                      target={item.href.startsWith("http") ? "_blank" : undefined}
                      rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    >
                      {content}
                    </a>
                  ) : (
                    <div key={item.label}>{content}</div>
                  );
                })}
              </div>

              <div className="mt-auto pt-4">
                <div className="flex items-center gap-2.5 rounded-2xl border-2 border-[#4a2511]/20 bg-[#fef3c7]/80 px-4 py-2.5 text-sm font-semibold text-[#6b4423]">
                  <Clock className="size-4 shrink-0 text-[#b45309]" />
                  <span>Hỗ trợ: Thứ 2 – Thứ 6 (09:00 – 18:00)</span>
                </div>
              </div>
            </section>

            <div className="h-full lg:col-span-7">
              <ContactForm />
            </div>
          </div>
        </div>
      </main>

      <CornerBushes />
    </div>
  );
}
