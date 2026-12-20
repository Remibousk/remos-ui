import { DsSection } from "@/components/showcase/components/ds-section";
import { DsShowcase } from "@/components/showcase/components/ds-showcase";
import { Spinner } from "@/components/ui/spinner";

export function SpinnerPage() {
  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Spinner
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          An animated loading indicator wrapping{" "}
          <code className="rounded bg-gray-a3 px-1.5 py-0.5 type-xs text-accent">
            lucide-react
          </code>{" "}
          with four size presets, automatic{" "}
          <code className="rounded bg-gray-a3 px-1.5 py-0.5 type-xs text-accent">
            prefers-reduced-motion
          </code>{" "}
          support, and accessible status semantics.
        </p>
      </div>

      <DsSection
        title="Sizes"
        description="Four square presets covering inline buttons through full-panel loading states."
      >
        <DsShowcase title="Scale">
          <div className="flex items-center gap-6 text-primary">
            <div className="flex flex-col items-center gap-2">
              <Spinner size="xs" aria-label="Extra small loading" />
              <span className="type-xs text-secondary">xs (12px)</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Spinner size="sm" aria-label="Small loading" />
              <span className="type-xs text-secondary">sm (14px)</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Spinner size="md" aria-label="Medium loading" />
              <span className="type-xs text-secondary">md (16px)</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Spinner size="lg" aria-label="Large loading" />
              <span className="type-xs text-secondary">lg (24px)</span>
            </div>
          </div>
        </DsShowcase>

        <DsShowcase
          title="Decorative usage"
          description="Pass aria-hidden when paired with visible status text so screen readers do not announce loading twice."
        >
          <span className="inline-flex items-center gap-2 text-sm text-secondary">
            <Spinner size="sm" aria-hidden="true" />
            Saving changes…
          </span>
        </DsShowcase>
      </DsSection>

      <DsSection title="Props">
        <div className="overflow-x-auto rounded-window border border-subtle">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-subtle bg-gray-a2">
                <th className="px-4 py-2.5 font-medium text-primary">Prop</th>
                <th className="px-4 py-2.5 font-medium text-primary">Type</th>
                <th className="px-4 py-2.5 font-medium text-primary">Default</th>
              </tr>
            </thead>
            <tbody className="text-secondary">
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 type-xs text-primary">size</td>
                <td className="px-4 py-2 type-xs">
                  &quot;xs&quot; | &quot;sm&quot; | &quot;md&quot; | &quot;lg&quot;
                </td>
                <td className="px-4 py-2 type-xs">&quot;md&quot;</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 type-xs text-primary">role</td>
                <td className="px-4 py-2 type-xs">AriaRole</td>
                <td className="px-4 py-2 type-xs">&quot;status&quot; (omitted when aria-hidden)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 type-xs text-primary">aria-label</td>
                <td className="px-4 py-2 type-xs">string</td>
                <td className="px-4 py-2 type-xs">&quot;Loading&quot; (omitted when aria-hidden)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </DsSection>
    </div>
  );
}
