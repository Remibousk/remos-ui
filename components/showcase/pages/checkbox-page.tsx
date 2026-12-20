"use client";

import { useState } from "react";

import { DsSection } from "@/components/showcase/components/ds-section";
import { DsShowcase } from "@/components/showcase/components/ds-showcase";
import { Checkbox, type CheckboxCheckedState } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export function CheckboxPage() {
  const [selectAll, setSelectAll] = useState<CheckboxCheckedState>("indeterminate");
  const [tasks, setTasks] = useState([
    { id: "t1", label: "Audit token contrast", done: true },
    { id: "t2", label: "Wire Radix checkbox", done: false },
    { id: "t3", label: "Ship Tier 1 primitives", done: false },
  ]);

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">Checkbox</h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          Radix-based binary and tri-state checkbox supporting both standard{" "}
          <code className="type-xs">square</code> selection and{" "}
          <code className="type-xs">circle</code> task-completion styling backed
          by <code className="type-xs">--success-solid</code>.
        </p>
      </div>

      <DsSection
        title="Variants"
        description="Square accent selection vs. circular task completion."
      >
        <DsShowcase title="Square (Default)">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2.5">
              <Checkbox id="cb-unchecked" />
              <Label htmlFor="cb-unchecked">Unchecked</Label>
            </div>
            <div className="flex items-center gap-2.5">
              <Checkbox id="cb-checked" defaultChecked />
              <Label htmlFor="cb-checked">Checked</Label>
            </div>
            <div className="flex items-center gap-2.5">
              <Checkbox
                id="cb-indeterminate"
                checked={selectAll}
                onCheckedChange={(next) =>
                  setSelectAll(next === true ? true : false)
                }
              />
              <Label htmlFor="cb-indeterminate">Indeterminate</Label>
            </div>
            <div className="flex items-center gap-2.5">
              <Checkbox id="cb-disabled" disabled defaultChecked />
              <Label htmlFor="cb-disabled" disabled>
                Disabled
              </Label>
            </div>
          </div>
        </DsShowcase>

        <DsShowcase
          title="Circle (Task Completion)"
          description="Uses --success-solid when checked for checklist and milestone items."
        >
          <div className="flex w-full max-w-sm flex-col gap-3">
            {tasks.map((task) => (
              <div key={task.id} className="flex items-center gap-3">
                <Checkbox
                  id={task.id}
                  variant="circle"
                  checked={task.done}
                  onCheckedChange={(checked) =>
                    setTasks((prev) =>
                      prev.map((item) =>
                        item.id === task.id
                          ? { ...item, done: checked === true }
                          : item,
                      ),
                    )
                  }
                />
                <Label
                  htmlFor={task.id}
                  className={task.done ? "text-secondary line-through" : undefined}
                >
                  {task.label}
                </Label>
              </div>
            ))}
          </div>
        </DsShowcase>
      </DsSection>

      <DsSection title="Sizes">
        <DsShowcase>
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2">
              <Checkbox id="cb-sm" size="sm" defaultChecked />
              <Label htmlFor="cb-sm">Small (16px)</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="cb-md" size="md" defaultChecked />
              <Label htmlFor="cb-md">Medium (20px)</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="cb-circle-sm" variant="circle" size="sm" defaultChecked />
              <Label htmlFor="cb-circle-sm">Circle sm</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="cb-circle-md" variant="circle" size="md" defaultChecked />
              <Label htmlFor="cb-circle-md">Circle md</Label>
            </div>
          </div>
        </DsShowcase>
      </DsSection>
    </div>
  );
}
