"use client";

import { Paintbrush } from "lucide-react";
import { useState } from "react";
import type { CssTemplate } from "@/components/dashboard/constants";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type CssTemplateDialogProps = {
  title: string;
  description: string;
  templates: CssTemplate[];
  onSelect: (template: CssTemplate) => void;
  disabled?: boolean;
};

export function CssTemplateDialog({
  title,
  description,
  templates,
  onSelect,
  disabled = false,
}: CssTemplateDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm" disabled={disabled}>
          <Paintbrush className="size-3.5" />
          Templates
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[80vh] max-w-xl overflow-hidden p-0">
        <DialogHeader className="border-b border-border px-5 py-4">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="max-h-[60vh] space-y-2 overflow-y-auto p-4">
          {templates.map((template) => (
            <button
              key={template.id}
              type="button"
              onClick={() => {
                onSelect(template);
                setOpen(false);
              }}
              className="w-full rounded-xl border border-border bg-surface p-3 text-left transition hover:border-border-strong hover:bg-background"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {template.name}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {template.description}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {template.palette.map((color) => (
                    <span
                      key={`${template.id}-${color}`}
                      className="size-4 rounded-full border border-black/15"
                      style={{ backgroundColor: color }}
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
