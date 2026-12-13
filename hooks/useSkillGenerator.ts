"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { toast } from "@/components/ui/toast-stack";
import type { AgentStatusStep } from "@/components/ui/agent-status";
import type { ResearchQuery } from "@/components/ui/research-trail";
import type {
  SkillGenerationResponse,
  SkillGenerationResult,
  SkillGenerationStreamEvent,
} from "@/types/skills";

const STORAGE_KEY = "firecrawl_api_key";

export interface CurrentStageInfo {
  id: string;
  label: string;
  detail: string;
}

const INITIAL_STAGE: CurrentStageInfo = {
  id: "submit",
  label: "Starting Firecrawl v2 Agent",
  detail: "Submitting documentation crawl and skill extraction job",
};

export function maskApiKey(key: string): string {
  if (key.length > 10) {
    return `${key.slice(0, 6)}...${key.slice(-4)}`;
  }
  return "••••••••••";
}

function safeHostname(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname || "docs";
  } catch {
    return "docs";
  }
}

export function useSkillGenerator() {
  const isProductionMode = process.env.NEXT_PUBLIC_APP_MODE === "PRODUCTION";

  const [url, setUrl] = useState("");
  const [activeUrl, setActiveUrl] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SkillGenerationResult | null>(null);

  const [hasApiKey, setHasApiKey] = useState(false);
  const [maskedKey, setMaskedKey] = useState("");
  const [newApiKey, setNewApiKey] = useState("");
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);

  const [startedAt, setStartedAt] = useState<number>(() => Date.now());
  const [currentStage, setCurrentStage] = useState<CurrentStageInfo>(INITIAL_STAGE);
  const [finishedSteps, setFinishedSteps] = useState<AgentStatusStep[]>([]);
  const [runStatus, setRunStatus] = useState<"working" | "done" | "stopped" | "error">("working");

  const abortRef = useRef<AbortController | null>(null);
  const jobIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isProductionMode) return;
    const savedKey = localStorage.getItem(STORAGE_KEY);
    if (savedKey) {
      setHasApiKey(true);
      setMaskedKey(maskApiKey(savedKey));
    } else {
      setShowApiKeyInput(true);
    }
  }, [isProductionMode]);

  useEffect(() => {
    return () => {
      const activeController = abortRef.current;
      abortRef.current = null;
      activeController?.abort();
    };
  }, []);

  const handleSaveApiKey = useCallback(() => {
    const trimmed = newApiKey.trim();
    if (!trimmed) {
      setError("Please enter a valid Firecrawl API key");
      return;
    }
    localStorage.setItem(STORAGE_KEY, trimmed);
    setHasApiKey(true);
    setMaskedKey(maskApiKey(trimmed));
    setNewApiKey("");
    setShowApiKeyInput(false);
    setError(null);
    toast.success("Firecrawl API key saved locally");
  }, [newApiKey]);

  const cancelUpstreamJob = useCallback(
    (jobId: string | null) => {
      if (!jobId) return;
      const apiKey = isProductionMode ? localStorage.getItem(STORAGE_KEY) : undefined;
      void fetch("/api/generate-skills", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId, apiKey }),
      }).catch(() => {
        // Request abort listener on POST also attempts cancellation.
      });
    },
    [isProductionMode],
  );

  const handleStop = useCallback(() => {
    const activeController = abortRef.current;
    const activeJobId = jobIdRef.current;
    abortRef.current = null;
    jobIdRef.current = null;
    activeController?.abort();
    cancelUpstreamJob(activeJobId);
    setIsGenerating(false);
    setRunStatus("stopped");
    toast("Cancelled skill generation and requested agent stop");
  }, [cancelUpstreamJob]);

  const handleGenerate = useCallback(
    async (overrideUrl?: string) => {
      const targetUrl = (overrideUrl ?? url).trim();
      if (overrideUrl !== undefined) {
        setUrl(overrideUrl);
      }

      if (!targetUrl) {
        setError("Please enter a documentation URL");
        return;
      }

      if (isProductionMode && !hasApiKey) {
        setError("Please add your Firecrawl API key first");
        setShowApiKeyInput(true);
        return;
      }

      try {
        new URL(targetUrl);
      } catch {
        setError("Please enter a valid URL (including https://)");
        return;
      }

      const apiKey = isProductionMode ? localStorage.getItem(STORAGE_KEY) : undefined;
      if (isProductionMode && !apiKey) {
        setError("Please add your Firecrawl API key first");
        setShowApiKeyInput(true);
        return;
      }

      const previousController = abortRef.current;
      const previousJobId = jobIdRef.current;
      const controller = new AbortController();
      abortRef.current = controller;
      jobIdRef.current = null;
      previousController?.abort();
      cancelUpstreamJob(previousJobId);

      const isCurrentRun = () => abortRef.current === controller && !controller.signal.aborted;

      const startMs = Date.now();
      setActiveUrl(targetUrl);
      setIsGenerating(true);
      setError(null);
      setResult(null);
      setStartedAt(startMs);
      setFinishedSteps([]);
      setCurrentStage(INITIAL_STAGE);
      setRunStatus("working");

      const applyCompletedPayload = (data: SkillGenerationResponse, elapsedMs: number) => {
        if (!isCurrentRun()) return;

        if (!data.success || !data.data) {
          throw new Error(data.error || "Failed to generate skill");
        }

        if (!data.data.hasDocumentation) {
          setRunStatus("error");
          setError(
            data.data.message || "No API or technical documentation was detected at this URL.",
          );
          return;
        }

        setFinishedSteps((prev) => {
          const completedStep: AgentStatusStep = {
            id: "agent-completed",
            label: "Crawled docs & compiled skill package",
            durationMs: elapsedMs,
          };
          return prev.some((step) => step.id === completedStep.id)
            ? prev
            : [...prev, completedStep];
        });
        setRunStatus("done");
        setResult(data.data);
        toast.success(`Generated ${data.data.serviceName || "Claude"} skill package`);
      };

      try {
        const response = await fetch("/api/generate-skills", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/x-ndjson, application/json",
          },
          body: JSON.stringify({ url: targetUrl, apiKey }),
          signal: controller.signal,
        });

        if (!isCurrentRun()) return;

        const contentType = response.headers.get("content-type") ?? "";
        if (!contentType.includes("application/x-ndjson") || !response.body) {
          const data: SkillGenerationResponse = await response.json();
          if (!isCurrentRun()) return;
          if (!response.ok || !data.success || !data.data) {
            throw new Error(data.error || "Failed to generate skill");
          }
          applyCompletedPayload(data, Date.now() - startMs);
          return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let sawTerminalEvent = false;

        const processLine = (line: string) => {
          const trimmed = line.trim();
          if (!trimmed || !isCurrentRun()) return;

          const event = JSON.parse(trimmed) as SkillGenerationStreamEvent;

          if (event.type === "started") {
            jobIdRef.current = event.jobId;
            setFinishedSteps((prev) =>
              prev.some((step) => step.id === "job-started")
                ? prev
                : [
                    ...prev,
                    {
                      id: "job-started",
                      label: "Started Firecrawl v2 Agent job",
                      durationMs: event.elapsedMs,
                    },
                  ],
            );
            setCurrentStage({
              id: "processing",
              label: "Running Firecrawl v2 Agent",
              detail: "Awaiting first status poll from Firecrawl",
            });
          } else if (event.type === "progress") {
            setCurrentStage({
              id: "processing",
              label: "Running Firecrawl v2 Agent",
              detail: `Status: ${event.status} · poll #${event.attempt}`,
            });
          } else if (event.type === "error") {
            sawTerminalEvent = true;
            throw new Error(event.error || "Failed to generate skill");
          } else if (event.type === "result") {
            sawTerminalEvent = true;
            applyCompletedPayload(event.payload, event.elapsedMs);
          }
        };

        while (true) {
          const { value, done } = await reader.read();
          if (!isCurrentRun()) {
            void reader.cancel().catch(() => {});
            return;
          }
          if (value) {
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() ?? "";
            for (const line of lines) {
              processLine(line);
            }
          }
          if (done) break;
        }

        if (buffer.trim() && isCurrentRun()) {
          processLine(buffer);
        }

        if (!sawTerminalEvent && isCurrentRun()) {
          throw new Error("Connection closed before generation completed");
        }
      } catch (err) {
        if (!isCurrentRun()) return;
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setRunStatus("error");
        const message = err instanceof Error ? err.message : "An unexpected error occurred";
        setError(message);
        toast.error("Skill generation failed", { description: message });
      } finally {
        if (abortRef.current === controller) {
          setIsGenerating(false);
          abortRef.current = null;
          jobIdRef.current = null;
        }
      }
    },
    [url, isProductionMode, hasApiKey, cancelUpstreamJob],
  );

  const handleDownload = useCallback(async () => {
    if (!result?.files) return;

    const zip = new JSZip();
    const folderName = result.skillFolderName || "generated-skill";
    const skillFolder = zip.folder(folderName);
    if (!skillFolder) return;

    skillFolder.file("SKILL.md", result.files.skillMd);
    const refsFolder = skillFolder.folder("references");
    if (refsFolder) {
      for (const ref of result.files.references) {
        refsFolder.file(ref.name, ref.content);
      }
    }

    const blob = await zip.generateAsync({ type: "blob" });
    saveAs(blob, `${folderName}.zip`);
    toast.success(`Downloaded ${folderName}.zip`);
  }, [result]);

  const displayUrl = result?.sourceUrl || activeUrl || url;

  const researchQueries: ResearchQuery[] = useMemo(() => {
    if (!isGenerating && !result) return [];
    const domain = safeHostname(displayUrl);
    const refsCount = result?.files?.references.length ?? 0;
    const endpointsCount = result?.endpoints?.length ?? 0;

    return [
      {
        id: "discover",
        query: `Crawl & extract ${domain}`,
        status: result ? "done" : "searching",
        pages: [
          {
            id: "entry",
            domain,
            title: result?.serviceName
              ? `${result.serviceName} Documentation`
              : displayUrl || "Target Documentation",
            url: displayUrl || undefined,
            status: result ? "used" : "reading",
            facts: result ? endpointsCount || 1 : undefined,
          },
          ...(result
            ? (result.files?.references.slice(0, 4).map((ref, index) => ({
                id: `ref-${index}`,
                domain,
                title: `references/${ref.name}`,
                status: "used" as const,
                facts: Math.max(1, Math.round(ref.content.length / 450)),
              })) ?? [])
            : []),
        ],
      },
      ...(result
        ? [
            {
              id: "compile",
              query: `Compile ${result.skillFolderName || "skill"} (${refsCount + 1} files)`,
              status: "done" as const,
              pages: [
                {
                  id: "skill-md",
                  domain: "claude.ai",
                  title: `${result.skillFolderName || "skill"}/SKILL.md`,
                  status: "used" as const,
                  facts: endpointsCount || undefined,
                },
              ],
            },
          ]
        : []),
    ];
  }, [isGenerating, result, displayUrl]);

  return {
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
  };
}
