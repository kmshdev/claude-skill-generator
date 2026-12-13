"use client";

import { CheckCircle, DownloadSimple, FileCode, FolderOpen } from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/action-button";
import { ArtifactPanel, type ArtifactVersion } from "@/components/ui/artifact-panel";
import { CodeBlock } from "@/components/ui/code-block";
import { DataTable, type DataColumn, type DataRow } from "@/components/ui/data-table";
import { Accordion } from "@/components/ui/disclosure";
import { StatGrid, type Stat } from "@/components/ui/stat-grid";
import { StatusPill, Tag } from "@/components/ui/status-pill";
import { Inset, Panel } from "@/components/ui/surface";
import { Tab, TabList, TabPanel, Tabs } from "@/components/ui/tab-panels";
import { toast } from "@/components/ui/toast-stack";
import { cn } from "@/lib/utils";
import type { SkillGenerationResult } from "@/types/skills";

export interface SkillResultViewProps {
  readonly result: SkillGenerationResult;
  readonly onDownload: () => void;
}

interface EndpointRow extends DataRow {
  id: string;
  method: string;
  name: string;
  path: string;
  description: string;
}

const METHOD_TONE: Record<string, "positive" | "brand" | "warning" | "negative" | "neutral"> = {
  GET: "positive",
  POST: "brand",
  PUT: "warning",
  PATCH: "warning",
  DELETE: "negative",
};

export function SkillResultView({ result, onDownload }: SkillResultViewProps) {
  const folderName = result.skillFolderName || "generated-skill";
  const endpoints = result.endpoints ?? [];
  const references = result.files?.references ?? [];
  const allFiles = useMemo(() => {
    const list = [
      {
        id: "SKILL.md",
        filename: `${folderName}/SKILL.md`,
        shortName: "SKILL.md",
        content: result.files?.skillMd || "",
      },
      ...references.map((ref) => ({
        id: `references/${ref.name}`,
        filename: `${folderName}/references/${ref.name}`,
        shortName: ref.name,
        content: ref.content,
      })),
    ];
    return list;
  }, [folderName, result.files?.skillMd, references]);

  const [selectedFileId, setSelectedFileId] = useState<string>("SKILL.md");

  const activeFile = allFiles.find((file) => file.id === selectedFileId) ?? allFiles[0];

  const stats: Stat[] = useMemo(() => {
    const items: Stat[] = [
      {
        id: "endpoints",
        label: "Extracted endpoints",
        value: String(endpoints.length),
        hint: "Indexed into references",
      },
      {
        id: "files",
        label: "Generated files",
        value: String(allFiles.length),
        hint: `SKILL.md + ${references.length} reference${references.length === 1 ? "" : "s"}`,
      },
    ];
    if (result.creditsUsed !== undefined) {
      items.push({
        id: "credits",
        label: "Firecrawl credits",
        value: String(result.creditsUsed),
        hint: "v2 Agent usage",
      });
    }
    return items;
  }, [endpoints.length, allFiles.length, references.length, result.creditsUsed]);

  const endpointRows: EndpointRow[] = useMemo(
    () =>
      endpoints.map((ep, idx) => ({
        id: `${ep.method}-${ep.path}-${idx}`,
        method: (ep.method || "GET").toUpperCase(),
        name: ep.name,
        path: ep.path,
        description: ep.description,
      })),
    [endpoints],
  );

  const endpointColumns: DataColumn<EndpointRow>[] = useMemo(
    () => [
      {
        key: "method",
        label: "Method",
        sortable: true,
        width: "96px",
        priority: 1,
        format: (value) => {
          const method = String(value || "GET").toUpperCase();
          return (
            <StatusPill size="sm" tone={METHOD_TONE[method] ?? "neutral"}>
              {method}
            </StatusPill>
          );
        },
      },
      {
        key: "name",
        label: "Endpoint",
        sortable: true,
        priority: 1,
        format: (value) => <span className="font-medium text-foreground">{String(value)}</span>,
      },
      {
        key: "path",
        label: "Path",
        sortable: true,
        priority: 2,
        format: (value) => <Tag>{String(value)}</Tag>,
      },
      {
        key: "description",
        label: "Summary",
        priority: 3,
        format: (value) => (
          <span className="line-clamp-2 text-xs text-muted-foreground">{String(value)}</span>
        ),
      },
    ],
    [],
  );

  const artifactVersions: ArtifactVersion[] = useMemo(
    () =>
      allFiles.map((file, idx) => ({
        id: file.id,
        label: file.shortName,
        createdAt: idx === 0 ? "Root manifest" : "Reference module",
        note: `${file.content.split("\n").length} lines · ${file.content.length} chars`,
        filename: file.shortName,
        source: file.content,
        preview: (
          <div className="flex flex-col gap-3 p-1">
            <CodeBlock
              bare
              data={{
                code: file.content,
                filename: file.filename,
                language: "text",
              }}
              collapseAfter={26}
              onCopy={() => toast.success(`Copied ${file.shortName}`)}
            />
          </div>
        ),
      })),
    [allFiles],
  );

  return (
    <div className="flex flex-col gap-4">
      <Panel className="p-4">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill tone="positive" icon={CheckCircle}>
                Generated Skill
              </StatusPill>
              <Tag>{folderName}/</Tag>
            </div>
            <h3 className="text-lg font-semibold tracking-tight text-foreground">
              {result.serviceName} Skill
            </h3>
            {result.serviceDescription && (
              <p className="text-sm leading-relaxed text-muted-foreground">
                {result.serviceDescription}
              </p>
            )}
          </div>

          <Button
            variant="primary"
            size="md"
            icon={DownloadSimple}
            iconWeight="bold"
            onClick={onDownload}
            className="shrink-0"
          >
            Download ZIP
          </Button>
        </div>

        <div className="mt-4">
          <StatGrid data={stats} className="max-w-none" />
        </div>
      </Panel>

      <Tabs defaultValue="overview" variant="pills">
        <TabList label="Skill Inspector">
          <Tab value="overview">Overview</Tab>
          <Tab value="endpoints" count={endpoints.length}>
            Endpoints
          </Tab>
          <Tab value="files" count={allFiles.length}>
            Files
          </Tab>
        </TabList>

        <TabPanel value="overview" className="pt-3">
          <div className="grid gap-3 @3xl:grid-cols-[0.9fr_1.1fr]">
            <Panel className="p-4">
              <div className="mb-3 flex items-center gap-2">
                <FolderOpen weight="fill" className="size-4 text-brand" aria-hidden="true" />
                <span className="text-[0.8125rem] font-semibold">Package Structure</span>
              </div>
              <Inset className="p-3.5 font-mono text-xs leading-6 text-foreground">
                <div>{folderName}/</div>
                <div className="pl-3">
                  ├─ <span className="text-brand">SKILL.md</span>
                </div>
                {references.length > 0 && (
                  <div className="pl-3">
                    └─ references/
                    {references.map((ref, idx) => (
                      <div key={ref.name} className="pl-4 text-muted-foreground">
                        {idx === references.length - 1 ? "└─ " : "├─ "}
                        {ref.name}
                      </div>
                    ))}
                  </div>
                )}
              </Inset>

              <div className="mt-4">
                <Accordion
                  type="single"
                  items={[
                    {
                      id: "install-cmd",
                      title: "Install into Claude Code",
                      icon: FileCode,
                      meta: "~/.claude/skills/",
                      content: (
                        <CodeBlock
                          bare
                          showLineNumbers={false}
                          data={{
                            language: "bash",
                            code: `unzip ${folderName}.zip -d ~/.claude/skills/`,
                          }}
                          onCopy={() => toast.success("Copied install command")}
                        />
                      ),
                    },
                  ]}
                />
              </div>
            </Panel>

            <CodeBlock
              data={{
                code: result.files?.skillMd || "",
                filename: `${folderName}/SKILL.md`,
                language: "text",
              }}
              collapseAfter={16}
              onCopy={() => toast.success("Copied SKILL.md")}
            />
          </div>
        </TabPanel>

        <TabPanel value="endpoints" lazy className="pt-3">
          <DataTable
            className="max-w-none"
            title="Discovered API Endpoints"
            subtitle={`${endpoints.length} endpoints extracted from ${result.sourceUrl}`}
            data={endpointRows}
            columns={endpointColumns}
            searchable
            labels={{ filter: "Filter endpoints by name, method, or path…" }}
            pageSize={8}
          />
        </TabPanel>

        <TabPanel value="files" lazy className="pt-3">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-1.5">
              {allFiles.map((file) => {
                const active = file.id === activeFile?.id;
                return (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => setSelectedFileId(file.id)}
                    className={cn(
                      "rounded-full px-3 py-1.5 font-mono text-xs transition-colors duration-150",
                      active
                        ? "bg-surface-raised font-medium text-foreground"
                        : "bg-foreground/[0.04] text-muted-foreground hover:bg-foreground/[0.08] hover:text-foreground",
                    )}
                  >
                    {file.id}
                  </button>
                );
              })}
            </div>

            {activeFile && (
              <ArtifactPanel
                className="max-w-none"
                data={{
                  title: `${result.serviceName} Skill Bundle`,
                  kind: "Claude Skill",
                  versions: artifactVersions,
                }}
                versionId={activeFile.id}
                onVersionChange={(version) => setSelectedFileId(version.id)}
                onCopy={() => toast.success(`Copied ${activeFile.shortName}`)}
                onDownload={() => onDownload()}
              />
            )}
          </div>
        </TabPanel>
      </Tabs>
    </div>
  );
}
