import { DsSection } from "@/components/showcase/components/ds-section";
import { DsShowcase } from "@/components/showcase/components/ds-showcase";
import { Button } from "@/components/ui/button";

export function ButtonPage() {
  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">Button</h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          Token-driven action primitive built on the Tier-2{" "}
          <code className="type-xs">--btn-*</code> and{" "}
          <code className="type-xs">--danger-*</code> semantic tokens. Defaults to{" "}
          <code className="type-xs">type=&quot;button&quot;</code>, supports loading
          states, and keeps a WCAG 2.4.7 <code className="type-xs">focus-visible</code>{" "}
          ring on every variant.
        </p>
      </div>

      <DsSection title="Variants" description="Emphasis levels covering primary, secondary, destructive, and quiet actions.">
        <DsShowcase title="Primary" description="Monochrome high-emphasis action using --btn-primary-*.">
          <Button variant="default">Default</Button>
          <Button variant="default" loading>Saving…</Button>
          <Button variant="default" disabled>Disabled</Button>
        </DsShowcase>

        <DsShowcase title="Primary States" description="Hover and active shifts across --btn-primary-hover and --btn-primary-active.">
          <Button variant="default">Resting</Button>
          <Button variant="default" className="bg-btn-primary-hover">
            Hover
          </Button>
          <Button variant="default" className="bg-btn-primary-active scale-[0.98]">
            Active
          </Button>
        </DsShowcase>

        <DsShowcase title="Secondary" description="Bordered neutral surface using --btn-secondary-*.">
          <Button variant="secondary">Secondary</Button>
          <Button variant="secondary" disabled>Disabled</Button>
        </DsShowcase>

        <DsShowcase title="Tertiary" description="Quiet equal-weight action matching the default IconButton.">
          <Button variant="tertiary">Tertiary</Button>
          <Button variant="tertiary" disabled>Disabled</Button>
        </DsShowcase>

        <DsShowcase title="Outline" description="Transparent background with default border.">
          <Button variant="outline">Outline</Button>
          <Button variant="outline" disabled>Disabled</Button>
        </DsShowcase>

        <DsShowcase title="Ghost" description="Low-emphasis action using --btn-ghost-*.">
          <Button variant="ghost">Ghost</Button>
          <Button variant="ghost" disabled>Disabled</Button>
        </DsShowcase>

        <DsShowcase title="Destructive" description="Irreversible or dangerous action using --danger-solid and WCAG --danger-foreground.">
          <Button variant="destructive">Delete</Button>
          <Button variant="destructive" loading>Deleting…</Button>
          <Button variant="destructive" disabled>Disabled</Button>
        </DsShowcase>

        <DsShowcase title="Link" description="Inline text-link appearance with underline on hover.">
          <Button variant="link">Learn more</Button>
          <Button variant="link" disabled>Disabled</Button>
        </DsShowcase>

        <DsShowcase title="Launcher" description="Desktop launcher icon button. Column layout with label below.">
          <Button variant="launcher" size="unset" className="h-24 w-24 px-1.5 py-2">
            <div className="size-10 rounded-lg bg-accent/30" />
            <span className="text-[11px] font-medium">App</span>
          </Button>
        </DsShowcase>
      </DsSection>

      <DsSection title="Sizes" description="Density presets for compact toolbars through prominent CTAs.">
        <DsShowcase>
          <Button size="sm">Small</Button>
          <Button size="default">Default</Button>
          <Button size="lg">Large</Button>
          <Button size="icon" aria-label="Favorite">
            <svg className="size-4" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <circle cx="8" cy="8" r="3" />
            </svg>
          </Button>
          <Button size="unset" className="text-sm text-accent">Unset</Button>
        </DsShowcase>
      </DsSection>

      <DsSection title="Tokens">
        <div className="overflow-x-auto rounded-window border border-subtle">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-subtle bg-gray-a2">
                <th className="px-4 py-2.5 font-medium text-primary">Variant</th>
                <th className="px-4 py-2.5 font-medium text-primary">Background</th>
                <th className="px-4 py-2.5 font-medium text-primary">Border</th>
                <th className="px-4 py-2.5 font-medium text-primary">Text</th>
              </tr>
            </thead>
            <tbody className="text-secondary">
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 text-xs text-primary">default</td>
                <td className="px-4 py-2 type-xs">var(--btn-primary-bg)</td>
                <td className="px-4 py-2 type-xs">transparent</td>
                <td className="px-4 py-2 type-xs">var(--btn-primary-text)</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 text-xs text-primary">secondary</td>
                <td className="px-4 py-2 type-xs">var(--btn-secondary-bg)</td>
                <td className="px-4 py-2 type-xs">var(--btn-secondary-border)</td>
                <td className="px-4 py-2 type-xs">var(--btn-secondary-text)</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 text-xs text-primary">tertiary</td>
                <td className="px-4 py-2 type-xs">var(--gray-a2)</td>
                <td className="px-4 py-2 type-xs">var(--border-subtle)</td>
                <td className="px-4 py-2 type-xs">var(--text-primary)</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 text-xs text-primary">outline</td>
                <td className="px-4 py-2 type-xs">transparent</td>
                <td className="px-4 py-2 type-xs">var(--border-default)</td>
                <td className="px-4 py-2 type-xs">var(--text-primary)</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 text-xs text-primary">ghost</td>
                <td className="px-4 py-2 type-xs">var(--btn-ghost-bg)</td>
                <td className="px-4 py-2 type-xs">transparent</td>
                <td className="px-4 py-2 type-xs">var(--btn-ghost-text)</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 text-xs text-primary">destructive</td>
                <td className="px-4 py-2 type-xs">var(--danger-solid)</td>
                <td className="px-4 py-2 type-xs">transparent</td>
                <td className="px-4 py-2 type-xs">var(--danger-foreground)</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 text-xs text-primary">link</td>
                <td className="px-4 py-2 type-xs">transparent</td>
                <td className="px-4 py-2 type-xs">border-0</td>
                <td className="px-4 py-2 type-xs">var(--text-accent)</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 text-xs text-primary">launcher</td>
                <td className="px-4 py-2 type-xs">transparent (hover: var(--btn-ghost-hover))</td>
                <td className="px-4 py-2 type-xs">border-0</td>
                <td className="px-4 py-2 type-xs">var(--text-primary)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 text-xs text-primary">unset</td>
                <td className="px-4 py-2 type-xs">unopinionated</td>
                <td className="px-4 py-2 type-xs">unopinionated</td>
                <td className="px-4 py-2 type-xs">inherits</td>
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
                <th className="px-4 py-2.5 font-medium text-primary">Prop</th>
                <th className="px-4 py-2.5 font-medium text-primary">Type</th>
                <th className="px-4 py-2.5 font-medium text-primary">Default</th>
              </tr>
            </thead>
            <tbody className="text-secondary">
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 type-xs text-primary">variant</td>
                <td className="px-4 py-2 type-xs">
                  &quot;default&quot; | &quot;secondary&quot; | &quot;tertiary&quot; | &quot;outline&quot; | &quot;ghost&quot; | &quot;destructive&quot; | &quot;link&quot; | &quot;launcher&quot; | &quot;unset&quot;
                </td>
                <td className="px-4 py-2 type-xs">&quot;default&quot;</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 type-xs text-primary">size</td>
                <td className="px-4 py-2 type-xs">&quot;default&quot; | &quot;sm&quot; | &quot;lg&quot; | &quot;icon&quot; | &quot;unset&quot;</td>
                <td className="px-4 py-2 type-xs">&quot;default&quot;</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 type-xs text-primary">loading</td>
                <td className="px-4 py-2 type-xs">boolean</td>
                <td className="px-4 py-2 type-xs">false</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 type-xs text-primary">type</td>
                <td className="px-4 py-2 type-xs">&quot;button&quot; | &quot;submit&quot; | &quot;reset&quot;</td>
                <td className="px-4 py-2 type-xs">&quot;button&quot; (omitted on asChild)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 type-xs text-primary">asChild</td>
                <td className="px-4 py-2 type-xs">boolean</td>
                <td className="px-4 py-2 type-xs">false</td>
              </tr>
            </tbody>
          </table>
        </div>
      </DsSection>
    </div>
  );
}
