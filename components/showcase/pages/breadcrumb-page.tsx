import { Home } from "lucide-react";

import { DsSection } from "@/components/showcase/components/ds-section";
import { DsShowcase } from "@/components/showcase/components/ds-showcase";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage as BreadcrumbPageUI,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export function BreadcrumbPage() {
  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Breadcrumb
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          Displays the path to the current resource using a semantic{" "}
          <code className="type-xs">&lt;nav aria-label=&quot;breadcrumb&quot;&gt;</code>{" "}
          hierarchy of links, separators, and optional ellipsis collapse.
        </p>
      </div>

      <DsSection
        title="Examples"
        description="A flexible breadcrumb component supporting semantic HTML elements and Radix Slot composition via asChild."
      >
        <DsShowcase
          title="Default Usage"
          description="Typical usage showing root, intermediary, and current path states."
        >
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <button type="button" aria-label="Go to Home">
                    <Home className="size-4" aria-hidden="true" />
                  </button>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <button type="button">Documents</button>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPageUI>Projects</BreadcrumbPageUI>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </DsShowcase>

        <DsShowcase
          title="With Ellipsis"
          description="Using BreadcrumbEllipsis to collapse long paths while keeping an accessible 'More' label for assistive tech."
        >
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <button type="button" aria-label="Go to Home">
                    <Home className="size-4" aria-hidden="true" />
                  </button>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbEllipsis />
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <button type="button">Documents</button>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPageUI>Projects</BreadcrumbPageUI>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </DsShowcase>
      </DsSection>

      <DsSection title="Tokens">
        <div className="overflow-x-auto rounded-window border border-subtle">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-subtle bg-gray-a2">
                <th className="px-4 py-2.5 font-medium text-primary">Component</th>
                <th className="px-4 py-2.5 font-medium text-primary">State</th>
                <th className="px-4 py-2.5 font-medium text-primary">Background</th>
                <th className="px-4 py-2.5 font-medium text-primary">Radius</th>
                <th className="px-4 py-2.5 font-medium text-primary">Text</th>
                <th className="px-4 py-2.5 font-medium text-primary">Ring</th>
              </tr>
            </thead>
            <tbody className="text-secondary">
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 text-xs text-primary" rowSpan={3}>
                  BreadcrumbLink
                </td>
                <td className="px-4 py-2 text-xs">Resting</td>
                <td className="px-4 py-2 type-xs">transparent</td>
                <td className="px-4 py-2 type-xs">var(--radius)</td>
                <td className="px-4 py-2 type-xs">text-secondary</td>
                <td className="px-4 py-2 type-xs">none</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 text-xs">Hover</td>
                <td className="px-4 py-2 type-xs">bg-gray-a3</td>
                <td className="px-4 py-2 type-xs">var(--radius)</td>
                <td className="px-4 py-2 type-xs">text-primary</td>
                <td className="px-4 py-2 type-xs">none</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 text-xs">Focus-visible</td>
                <td className="px-4 py-2 type-xs">—</td>
                <td className="px-4 py-2 type-xs">var(--radius)</td>
                <td className="px-4 py-2 type-xs">—</td>
                <td className="px-4 py-2 type-xs">ring-2 ring-focus</td>
              </tr>
              <tr>
                <td className="px-4 py-2 text-xs text-primary">
                  BreadcrumbPage
                </td>
                <td className="px-4 py-2 text-xs">Current</td>
                <td className="px-4 py-2 type-xs">transparent</td>
                <td className="px-4 py-2 type-xs">var(--radius)</td>
                <td className="px-4 py-2 type-xs">text-primary</td>
                <td className="px-4 py-2 type-xs">none</td>
              </tr>
            </tbody>
          </table>
        </div>
      </DsSection>

      <DsSection title="Props">
        <div className="overflow-x-auto rounded-window border border-subtle">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-subtle bg-gray-a2">
                <th className="px-4 py-2.5 font-medium text-primary">Component</th>
                <th className="px-4 py-2.5 font-medium text-primary">Prop</th>
                <th className="px-4 py-2.5 font-medium text-primary">Type</th>
                <th className="px-4 py-2.5 font-medium text-primary">Default</th>
              </tr>
            </thead>
            <tbody className="text-secondary">
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 type-xs text-primary">BreadcrumbLink</td>
                <td className="px-4 py-2 type-xs text-primary">asChild</td>
                <td className="px-4 py-2 type-xs">boolean</td>
                <td className="px-4 py-2 type-xs">false</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 type-xs text-primary">BreadcrumbSeparator</td>
                <td className="px-4 py-2 type-xs text-primary">children</td>
                <td className="px-4 py-2 type-xs">ReactNode</td>
                <td className="px-4 py-2 type-xs">&lt;ChevronRight /&gt;</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 type-xs text-primary">BreadcrumbPage</td>
                <td className="px-4 py-2 type-xs text-primary">aria-current</td>
                <td className="px-4 py-2 type-xs">&quot;page&quot;</td>
                <td className="px-4 py-2 type-xs">&quot;page&quot;</td>
              </tr>
              <tr>
                <td className="px-4 py-2 type-xs text-primary">BreadcrumbEllipsis</td>
                <td className="px-4 py-2 type-xs text-primary">...props</td>
                <td className="px-4 py-2 type-xs">ComponentProps&lt;&quot;span&quot;&gt;</td>
                <td className="px-4 py-2 type-xs">sr-only &quot;More&quot;</td>
              </tr>
            </tbody>
          </table>
        </div>
      </DsSection>
    </div>
  );
}
