import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  getShowcaseSectionStaticParams,
  resolveShowcasePageBySlug,
} from "@/components/showcase/showcase-pages";
import { renderShowcasePage } from "@/components/showcase/showcase-registry";

type FoundationRouteProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getShowcaseSectionStaticParams("foundations");
}

export async function generateMetadata({
  params,
}: FoundationRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const page = resolveShowcasePageBySlug(["foundations", slug]);

  if (!page) {
    return { title: "Not Found — RemOS UI" };
  }

  return {
    title: `${page.label} — RemOS UI`,
    description: page.description,
  };
}

export default async function FoundationRoutePage({
  params,
}: FoundationRouteProps) {
  const { slug } = await params;
  const page = resolveShowcasePageBySlug(["foundations", slug]);

  if (!page) {
    notFound();
  }

  const content = renderShowcasePage(page.id);
  if (!content) {
    notFound();
  }

  return content;
}
