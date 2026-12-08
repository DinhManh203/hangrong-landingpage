import type { Metadata } from "next";
import { ContactView } from "@/components/views/contact-view";
import { getPublishedSiteConfig } from "@/lib/site-config-server";

export const metadata: Metadata = {
  title: "Liên hệ | Flavour Street",
  description: "Liên hệ với đội ngũ Flavour Street qua form hoặc các kênh cộng đồng.",
};

export default async function ContactPage() {
  const config = await getPublishedSiteConfig();
  return <ContactView config={config} />;
}
