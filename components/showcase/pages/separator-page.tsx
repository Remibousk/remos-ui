import { DsSection } from "@/components/showcase/components/ds-section";
import { DsShowcase } from "@/components/showcase/components/ds-showcase";
import { Separator } from "@/components/ui/separator";

export function SeparatorPage() {
  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Separator
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          Radix Separator styled with{" "}
          <code className="type-xs">--border-subtle</code> for horizontal and
          vertical visual or semantic divisions across toolbars, sidebars, and
          menus.
        </p>
      </div>

      <DsSection title="Orientations">
        <DsShowcase title="Horizontal & Vertical">
          <div className="w-full max-w-md space-y-3">
            <div>
              <div className="text-sm font-medium text-primary">RemOS Design System</div>
              <p className="type-xs text-secondary">
                Two-tier OKLCH tokens paired with Radix UI primitives.
              </p>
            </div>
            <Separator />
            <div className="flex h-5 items-center gap-3 text-xs text-secondary">
              <span>Tokens</span>
              <Separator orientation="vertical" />
              <span>Primitives</span>
              <Separator orientation="vertical" />
              <span>Theme Engine</span>
            </div>
          </div>
        </DsShowcase>
      </DsSection>
    </div>
  );
}
