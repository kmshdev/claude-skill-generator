"use client";

import { Sparkle } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export interface WordmarkProps {
  readonly className?: string;
}

export function Wordmark({ className }: WordmarkProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground",
        className,
      )}
    >
      <span className="flex size-6 items-center justify-center rounded-lg bg-brand/15 text-brand">
        <Sparkle weight="fill" className="size-3.5" aria-hidden="true" />
      </span>
      <span>Skill Studio</span>
    </span>
  );
}
