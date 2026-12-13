"use client";

import { Sparkle } from "@phosphor-icons/react";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusPill, Tag } from "@/components/ui/status-pill";
import { Panel, Shell, ShellHeader } from "@/components/ui/surface";
import { useSkillGenerator } from "@/hooks/useSkillGenerator";
import { ApiKeyPanel } from "./ApiKeyPanel";
import { GenerationProgressPanel } from "./GenerationProgressPanel";
import { GeneratorInputBar } from "./GeneratorInputBar";
import { SkillResultView } from "./SkillResultView";

export interface SkillWorkbenchProps {
  readonly className?: string;
}

export function SkillWorkbench({ className }: SkillWorkbenchProps) {
  const {
    isProductionMode,
    url,
    setUrl,
    activeUrl,
    isGenerating,
    error,
    setError,
    result,
    hasApiKey,
    maskedKey,
    newApiKey,
    setNewApiKey,
    showApiKeyInput,
    setShowApiKeyInput,
    startedAt,
    currentStage,
    finishedSteps,
    runStatus,
    researchQueries,
    handleSaveApiKey,
    handleGenerate,
    handleStop,
    handleDownload,
  } = useSkillGenerator();

  return (
    <Shell className={className}>
      <ShellHeader
        icon={Sparkle}
        title="Claude Skill Generator"
        subtitle="Turn any docs URL into SKILL.md + references"
        aside={
          <div className="flex items-center gap-2">
            {isGenerating ? (
              <StatusPill tone="brand">Running</StatusPill>
            ) : result ? (
              <StatusPill tone="positive">Ready</StatusPill>
            ) : (
              <Tag>Firecrawl v2</Tag>
            )}
          </div>
        }
      />

      <div className="flex flex-col gap-3">
        <Panel className="flex flex-col gap-4 p-4">
          {isProductionMode && (
            <ApiKeyPanel
              hasApiKey={hasApiKey}
              maskedKey={maskedKey}
              newApiKey={newApiKey}
              showApiKeyInput={showApiKeyInput}
              onNewApiKeyChange={setNewApiKey}
              onShowApiKeyInput={setShowApiKeyInput}
              onSaveApiKey={handleSaveApiKey}
            />
          )}

          <GeneratorInputBar
            url={url}
            isGenerating={isGenerating}
            onUrlChange={setUrl}
            onSubmit={handleGenerate}
          />
        </Panel>

        {(isGenerating || (runStatus === "stopped" && !result && !error)) && (
          <GenerationProgressPanel
            label={currentStage.label}
            detail={activeUrl ? `${currentStage.detail} · ${activeUrl}` : currentStage.detail}
            startedAt={startedAt}
            steps={finishedSteps}
            status={runStatus}
            queries={researchQueries}
            isGenerating={isGenerating}
            onStop={handleStop}
          />
        )}

        {error && !isGenerating && (
          <Panel className="p-2">
            <EmptyState
              tone="error"
              title="Skill generation failed"
              description={error}
              action={{
                label: "Retry",
                onClick: () => {
                  setError(null);
                  void handleGenerate();
                },
              }}
              secondaryAction={{
                label: "Dismiss",
                onClick: () => setError(null),
              }}
            />
          </Panel>
        )}

        {result && result.hasDocumentation && !isGenerating && (
          <SkillResultView result={result} onDownload={() => void handleDownload()} />
        )}
      </div>
    </Shell>
  );
}
