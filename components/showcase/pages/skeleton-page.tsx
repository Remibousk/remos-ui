import { DsSection } from "@/components/showcase/components/ds-section";
import { DsShowcase } from "@/components/showcase/components/ds-showcase";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";

export function SkeletonPage() {
  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Skeleton
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          Composable loading placeholders backed by{" "}
          <code className="type-xs">--gray-a4</code> with subtle pulse animation
          that automatically disables under{" "}
          <code className="type-xs">prefers-reduced-motion</code> and hides from
          assistive technology via <code className="type-xs">aria-hidden=&quot;true&quot;</code>.
        </p>
      </div>

      <DsSection title="Primitives" description="Rect, circle, and multi-line text blocks.">
        <DsShowcase title="Shapes">
          <div className="flex w-full max-w-md items-center gap-4">
            <Skeleton variant="circle" className="size-12 shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton variant="text" className="w-2/5" />
              <Skeleton variant="text" className="w-4/5" />
            </div>
          </div>
        </DsShowcase>

        <DsShowcase title="Card & Text Composition">
          <div className="w-full max-w-md space-y-4 rounded-window border border-subtle bg-surface p-4">
            <Skeleton variant="rect" className="h-28 w-full" />
            <SkeletonText lines={3} />
          </div>
        </DsShowcase>
      </DsSection>
    </div>
  );
}
