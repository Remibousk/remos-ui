import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  getShowcaseSectionStaticParams,
  resolveShowcasePageBySlug,
} from "@/components/showcase/showcase-pages";
import { renderShowcasePage } from "@/components/showcase/showcase-registry";

type ComponentRouteProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getShowcaseSectionStaticParams("components");
}

export async function generateMetadata({
  params,
}: ComponentRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const page = resolveShowcasePageBySlug(["components", slug]);

  if (!page) {
    return { title: "Not Found — RemOS UI" };
  }

  return {
    title: `${page.label} — RemOS UI`,
    description: page.description,
  };
}

export default async function ComponentRoutePage({
  params,
}: ComponentRouteProps) {
  const { slug } = await params;
  const page = resolveShowcasePageBySlug(["components", slug]);

  if (!page) {
    notFound();
  }

  const content = renderShowcasePage(page.id);
  if (!content) {
    notFound();
  }

  return content;
}
