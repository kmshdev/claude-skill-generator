"use client";

import { ArrowSquareOut, CheckCircle, Key } from "@phosphor-icons/react";
import { Button } from "@/components/ui/action-button";
import { StatusPill, Tag } from "@/components/ui/status-pill";
import { Inset } from "@/components/ui/surface";
import { TextField } from "@/components/ui/text-field";

export interface ApiKeyPanelProps {
  readonly hasApiKey: boolean;
  readonly maskedKey: string;
  readonly newApiKey: string;
  readonly showApiKeyInput: boolean;
  readonly onNewApiKeyChange: (value: string) => void;
  readonly onShowApiKeyInput: (open: boolean) => void;
  readonly onSaveApiKey: () => void;
}

export function ApiKeyPanel({
  hasApiKey,
  maskedKey,
  newApiKey,
  showApiKeyInput,
  onNewApiKeyChange,
  onShowApiKeyInput,
  onSaveApiKey,
}: ApiKeyPanelProps) {
  return (
    <Inset className="p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Key weight="fill" className="size-4 text-brand" aria-hidden="true" />
          <span className="text-[0.8125rem] font-medium text-foreground">Firecrawl API Key</span>
          {hasApiKey && !showApiKeyInput && (
            <StatusPill tone="positive" size="sm" icon={CheckCircle}>
              Saved
            </StatusPill>
          )}
        </div>

        <a
          href="https://www.firecrawl.dev/app/api-keys"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
        >
          Get API key
          <ArrowSquareOut weight="bold" className="size-3" aria-hidden="true" />
        </a>
      </div>

      {hasApiKey && !showApiKeyInput ? (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Tag>{maskedKey}</Tag>
            <span className="text-xs text-muted-foreground">Stored locally in browser storage</span>
          </div>
          <Button variant="quiet" size="sm" onClick={() => onShowApiKeyInput(true)}>
            Change key
          </Button>
        </div>
      ) : (
        <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <TextField
              type="password"
              value={newApiKey}
              onChange={(e) => onNewApiKeyChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onSaveApiKey();
                }
              }}
              placeholder="fc-api-..."
              aria-label="Firecrawl API Key"
              description="Sent only with your skill generation request; never stored server-side."
            />
          </div>
          <div className="flex items-center gap-1.5 pb-0.5">
            <Button variant="secondary" size="md" onClick={onSaveApiKey}>
              Save Key
            </Button>
            {hasApiKey && (
              <Button
                variant="quiet"
                size="md"
                onClick={() => {
                  onShowApiKeyInput(false);
                  onNewApiKeyChange("");
                }}
              >
                Cancel
              </Button>
            )}
          </div>
        </div>
      )}
    </Inset>
  );
}
