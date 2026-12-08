import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageBuilderView } from "@/components/builder/page-builder-view";
import { getPublishedSiteConfig } from "@/lib/site-config-server";

async function CustomSlugContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const normalized = `/${slug.toLowerCase()}`;
  const config = await getPublishedSiteConfig();
  const page = config.pages.find((p) => p.slug === normalized && p.published);

  if (!page) {
    notFound();
  }

  return <PageBuilderView config={config} page={page} />;
}

export default function CustomPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0e4990]" />}>
      <CustomSlugContent params={params} />
    </Suspense>
  );
}
