import type { Metadata } from "next";
import { NewsView } from "@/components/views/news-view";
import { getPublishedSiteConfig } from "@/lib/site-config-server";

export const metadata: Metadata = {
  title: "Tin tức | Flavour Street",
  description:
    "Tin tức nổi bật, nhật ký phát triển (devlog) và cập nhật mới nhất từ trò chơi Flavour Street.",
};

export default async function NewsPage() {
  const config = await getPublishedSiteConfig();
  return <NewsView config={config} />;
}
