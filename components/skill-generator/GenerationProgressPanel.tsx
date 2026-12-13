"use client";

import {
  AgentStatus,
  type AgentStatusState,
  type AgentStatusStep,
} from "@/components/ui/agent-status";
import { Thinking } from "@/components/ui/loader";
import { ResearchTrail, type ResearchQuery } from "@/components/ui/research-trail";

export interface GenerationProgressPanelProps {
  readonly label: string;
  readonly detail: string;
  readonly startedAt: number;
  readonly steps: AgentStatusStep[];
  readonly status: AgentStatusState;
  readonly queries: ResearchQuery[];
  readonly isGenerating: boolean;
  readonly onStop: () => void;
}

export function GenerationProgressPanel({
  label,
  detail,
  startedAt,
  steps,
  status,
  queries,
  isGenerating,
  onStop,
}: GenerationProgressPanelProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <Thinking
          size="sm"
          label={isGenerating ? "Agent crawl in progress" : "Run finished"}
          words={
            isGenerating
              ? ["Submitting job", "Polling Firecrawl agent", "Awaiting skill bundle"]
              : []
          }
        />
      </div>

      <AgentStatus
        data={{
          label,
          detail,
          startedAt,
          steps,
          status,
        }}
        maxSteps={3}
        onStop={isGenerating ? onStop : undefined}
      />

      {queries.length > 0 && (
        <ResearchTrail
          title="Documentation Extraction"
          subtitle="Firecrawl v2 Agent discovery and schema synthesis"
          status={isGenerating ? "running" : "done"}
          autoCollapse={!isGenerating}
          queries={queries}
        />
      )}
    </div>
  );
}
