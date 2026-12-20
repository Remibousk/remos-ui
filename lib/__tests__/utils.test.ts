import { describe, expect, it } from "vitest";

import { cn } from "@/lib/utils";

describe("cn()", () => {
  it("merges window radius utilities with standard radius utilities", () => {
    expect(cn("rounded-window", "rounded-none")).toBe("rounded-none");
    expect(cn("rounded-none", "rounded-window-lg")).toBe("rounded-window-lg");
    expect(cn("rounded-t-window", "rounded-t-sm")).toBe("rounded-t-sm");
  });

  it("treats text-2xs as font-size without dropping text color utilities", () => {
    expect(cn("text-sm", "text-2xs")).toBe("text-2xs");
    expect(cn("text-primary", "text-2xs")).toBe("text-primary text-2xs");
    expect(cn("text-2xs", "text-secondary")).toBe("text-2xs text-secondary");
  });

  it("resolves type-* conflicts cleanly while allowing font-weight overrides", () => {
    expect(cn("type-sm", "type-xs")).toBe("type-xs");
    expect(cn("text-base font-bold", "type-sm")).toBe("type-sm");
    expect(cn("type-sm", "font-medium")).toBe("type-sm font-medium");
  });

  it("collapses conflicting elevation utilities", () => {
    expect(cn("elevation-1", "elevation-4")).toBe("elevation-4");
  });
});
