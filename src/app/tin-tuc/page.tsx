import type { Metadata } from "next";
import { CornerBushes } from "@/components/corner-bushes";
import { Header } from "@/components/header";
import { NewsFeed } from "@/components/news-feed";

export const metadata: Metadata = {
  title: "Tin tức | Flavour Street",
  description:
    "Cập nhật tin tức, nhật ký phát triển (Devlog) và các sự kiện mới nhất của Flavour Street.",
};

export default function NewsPage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-linear-to-b from-[#0e4990] via-[#1c5ca1] to-[#68a7cd]">
      <Header />
      <NewsFeed />
      <CornerBushes />
    </div>
  );
}
