import { HomeView } from "@/components/views/home-view";
import { getPublishedSiteConfig } from "@/lib/site-config-server";

export default async function Home() {
  const config = await getPublishedSiteConfig();
  return <HomeView config={config} />;
}
