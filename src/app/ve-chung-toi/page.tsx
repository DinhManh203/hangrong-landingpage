import type { Metadata } from "next";
import { AboutView } from "@/components/views/about-view";
import { getPublishedSiteConfig } from "@/lib/site-config-server";

export const metadata: Metadata = {
  title: "Về chúng tôi | Flavour Street",
  description:
    "Khám phá câu chuyện, sứ mệnh, sản phẩm và đội ngũ phát triển đứng sau trò chơi Flavour Street.",
};

export default async function AboutPage() {
  const config = await getPublishedSiteConfig();
  return <AboutView config={config} />;
}
