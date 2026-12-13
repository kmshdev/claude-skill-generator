"use client";

import { Globe, Sparkle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/action-button";
import { PromptSuggestions, type PromptSuggestion } from "@/components/ui/prompt-suggestions";
import { TextField } from "@/components/ui/text-field";
import { SUGGESTED_DOC_SOURCES } from "@/lib/skill-generator-data";

export interface GeneratorInputBarProps {
  readonly url: string;
  readonly isGenerating: boolean;
  readonly onUrlChange: (value: string) => void;
  readonly onSubmit: (overrideUrl?: string) => void;
}

const SUGGESTION_ITEMS: PromptSuggestion[] = SUGGESTED_DOC_SOURCES.map((source) => ({
  id: source.id,
  icon: Globe,
  title: source.title,
  hint: source.hint,
  prompt: source.url,
}));

export function GeneratorInputBar({
  url,
  isGenerating,
  onUrlChange,
  onSubmit,
}: GeneratorInputBarProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <TextField
            type="url"
            label="Documentation URL"
            value={url}
            onChange={(e) => onUrlChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !isGenerating) {
                e.preventDefault();
                onSubmit();
              }
            }}
            placeholder="https://docs.example.com/api"
            disabled={isGenerating}
            description="Paste any API reference or developer documentation URL to compile a Claude Code skill."
          />
        </div>
        <Button
          variant="primary"
          size="md"
          icon={Sparkle}
          loading={isGenerating}
          disabled={isGenerating}
          onClick={() => onSubmit()}
          className="shrink-0 sm:mb-5"
        >
          {isGenerating ? "Generating..." : "Generate Skill"}
        </Button>
      </div>

      <PromptSuggestions
        variant="chips"
        heading="Try a documentation source"
        data={SUGGESTION_ITEMS}
        disabled={isGenerating}
        onSelect={(_, prompt) => {
          if (isGenerating) return;
          onUrlChange(prompt);
          onSubmit(prompt);
        }}
      />
    </div>
  );
}
