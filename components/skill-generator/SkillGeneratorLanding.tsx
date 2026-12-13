"use client";

import { useMemo } from "react";
import { CodeBlock } from "@/components/ui/code-block";
import { KilnLanding, type KilnFeature } from "@/components/ui/kiln-landing";
import { ResearchTrail } from "@/components/ui/research-trail";
import { StatGrid } from "@/components/ui/stat-grid";
import { StatusPill, Tag } from "@/components/ui/status-pill";
import { Inset } from "@/components/ui/surface";
import { SkillWorkbench } from "./SkillWorkbench";

export interface SkillGeneratorLandingProps {
  readonly className?: string;
}

const SAMPLE_SKILL_SNIPPET = `---
name: firecrawl-api
description: Scrape, crawl, and run agent extraction jobs via Firecrawl v2.
---

# Firecrawl API

## Authentication
Pass your key as \`Authorization: Bearer fc-...\`.`;

export function SkillGeneratorLanding({ className }: SkillGeneratorLandingProps) {
  const features: KilnFeature[] = useMemo(
    () => [
      {
        id: "research-trail",
        tag: "ResearchTrail",
        title: "See what the agent reads while it compiles",
        caption:
          "Live crawl stages, discovered pages, and extracted endpoint counts stream through TUFFUI's ResearchTrail instead of a blind spinner.",
        span: 4,
        preview: (
          <ResearchTrail
            title="Documentation Extraction"
            subtitle="https://docs.firecrawl.dev/api-reference"
            status="done"
            defaultCollapsed={false}
            autoCollapse={false}
            queries={[
              {
                id: "q1",
                query: "Discover endpoints & schemas",
                status: "done",
                pages: [
                  {
                    id: "p1",
                    domain: "firecrawl.dev",
                    title: "POST /v2/scrape — Single page extraction",
                    status: "used",
                    facts: 6,
                  },
                  {
                    id: "p2",
                    domain: "firecrawl.dev",
                    title: "POST /v2/agent — Autonomous doc synthesis",
                    status: "used",
                    facts: 9,
                  },
                ],
              },
            ]}
          />
        ),
      },
      {
        id: "endpoint-metrics",
        tag: "StatGrid + StatusPill",
        title: "Structured skill telemetry",
        caption: "Rolling counters and method pills summarize every compiled bundle.",
        span: 2,
        preview: (
          <div className="flex flex-col gap-3">
            <StatGrid
              data={[
                { id: "ep", label: "Endpoints", value: "14", hint: "Typed schemas" },
                { id: "rf", label: "References", value: "4", hint: "Markdown modules" },
              ]}
            />
            <div className="flex flex-wrap gap-1.5">
              <StatusPill size="sm" tone="positive">
                GET
              </StatusPill>
              <StatusPill size="sm" tone="brand">
                POST
              </StatusPill>
              <StatusPill size="sm" tone="warning">
                PUT
              </StatusPill>
              <StatusPill size="sm" tone="negative">
                DELETE
              </StatusPill>
            </div>
          </div>
        ),
      },
      {
        id: "code-viewer",
        tag: "CodeBlock + ArtifactPanel",
        title: "Inspect full untruncated SKILL.md and reference files",
        caption:
          "Switch across every generated file with line numbers, wrap toggle, and one-click copy.",
        span: 3,
        preview: (
          <CodeBlock
            bare
            showLineNumbers
            data={{
              filename: "firecrawl-api/SKILL.md",
              language: "text",
              code: SAMPLE_SKILL_SNIPPET,
            }}
          />
        ),
      },
      {
        id: "bundle-export",
        tag: "Surface + Disclosure",
        title: "Drop-in Claude Code directory layout",
        caption: "Downloads a ready-to-unzip folder structure with clean references/ grouping.",
        span: 3,
        preview: (
          <Inset className="flex h-full flex-col justify-between gap-3 p-4 font-mono text-xs">
            <div className="space-y-1 text-foreground">
              <div>firecrawl-api/</div>
              <div className="pl-3">
                ├─ <span className="text-brand">SKILL.md</span>
              </div>
              <div className="pl-3">└─ references/</div>
              <div className="pl-7 text-muted-foreground">├─ authentication.md</div>
              <div className="pl-7 text-muted-foreground">├─ endpoints.md</div>
              <div className="pl-7 text-muted-foreground">└─ examples.md</div>
            </div>
            <div className="flex items-center justify-between pt-2">
              <Tag>~/.claude/skills/</Tag>
              <StatusPill size="sm" tone="positive">
                ZIP ready
              </StatusPill>
            </div>
          </Inset>
        ),
      },
    ],
    [],
  );

  return (
    <div className={cnSafe(className)}>
      <KilnLanding
        product={<SkillWorkbench />}
        features={features}
        onSignIn={() =>
          window.open(
            "https://github.com/firecrawl/claude-skill-generator",
            "_blank",
            "noopener,noreferrer",
          )
        }
        onDocs={() =>
          window.open("https://code.claude.com/docs/en/skills", "_blank", "noopener,noreferrer")
        }
      />
    </div>
  );
}

function cnSafe(className?: string) {
  return className ? `h-dvh ${className}` : "h-dvh";
}
