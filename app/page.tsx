import type { Metadata } from "next";

import { IntroductionPage } from "@/components/showcase/pages/introduction";

export const metadata: Metadata = {
  title: "RemOS UI — Design System",
  description:
    "A portable two-tier design token system, runtime theme engine, and Tailwind v4 + Radix component primitives.",
};

export default function HomePage() {
  return <IntroductionPage />;
}
