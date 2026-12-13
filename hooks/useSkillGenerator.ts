"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { toast } from "@/components/ui/toast-stack";
import type { AgentStatusStep } from "@/components/ui/agent-status";
import type { ResearchQuery } from "@/components/ui/research-trail";
import { GENERATION_PIPELINE_STAGES } from "@/lib/skill-generator-data";
import type { SkillGenerationResponse, SkillGenerationResult } from "@/types/skills";

const STORAGE_KEY = "firecrawl_api_key";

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
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SkillGenerationResult | null>(null);

  const [hasApiKey, setHasApiKey] = useState(false);
  const [maskedKey, setMaskedKey] = useState("");
  const [newApiKey, setNewApiKey] = useState("");
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);

  const [startedAt, setStartedAt] = useState<number>(Date.now());
  const [stageIndex, setStageIndex] = useState(0);
  const [finishedSteps, setFinishedSteps] = useState<AgentStatusStep[]>([]);
  const [runStatus, setRunStatus] = useState<"working" | "done" | "stopped" | "error">("working");

  const abortRef = useRef<AbortController | null>(null);
  const stageTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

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

  const clearStageTimers = useCallback(() => {
    for (const timer of stageTimersRef.current) {
      clearTimeout(timer);
    }
    stageTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearStageTimers();
      abortRef.current?.abort();
    };
  }, [clearStageTimers]);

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

  const handleStop = useCallback(() => {
    clearStageTimers();
    abortRef.current?.abort();
    abortRef.current = null;
    setIsGenerating(false);
    setRunStatus("stopped");
    toast("Skill generation stopped");
  }, [clearStageTimers]);

  const startStageProgression = useCallback(
    (startMs: number) => {
      clearStageTimers();
      setStageIndex(0);
      setFinishedSteps([]);
      setRunStatus("working");
      setStartedAt(startMs);

      const delays = [3500, 12000, 28000];
      delays.forEach((delay, idx) => {
        const timer = setTimeout(() => {
          const completedStage = GENERATION_PIPELINE_STAGES[idx];
          setFinishedSteps((prev) => [
            ...prev,
            {
              id: completedStage.id,
              label: completedStage.label,
              durationMs: delay,
            },
          ]);
          setStageIndex(idx + 1);
        }, delay);
        stageTimersRef.current.push(timer);
      });
    },
    [clearStageTimers],
  );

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

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsGenerating(true);
      setError(null);
      setResult(null);
      const startMs = Date.now();
      startStageProgression(startMs);

      try {
        const response = await fetch("/api/generate-skills", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: targetUrl, apiKey }),
          signal: controller.signal,
        });

        const data: SkillGenerationResponse = await response.json();

        if (!response.ok || !data.success || !data.data) {
          throw new Error(data.error || "Failed to generate skill");
        }

        if (!data.data.hasDocumentation) {
          clearStageTimers();
          setRunStatus("error");
          setError(
            data.data.message || "No API or technical documentation was detected at this URL.",
          );
          return;
        }

        clearStageTimers();
        const totalMs = Date.now() - startMs;
        setFinishedSteps(
          GENERATION_PIPELINE_STAGES.map((s, idx) => ({
            id: s.id,
            label: s.label,
            durationMs: Math.round(totalMs / (GENERATION_PIPELINE_STAGES.length - idx + 1)),
          })),
        );
        setRunStatus("done");
        setResult(data.data);
        toast.success(`Generated ${data.data.serviceName || "Claude"} skill package`);
      } catch (err) {
        clearStageTimers();
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setRunStatus("error");
        const message = err instanceof Error ? err.message : "An unexpected error occurred";
        setError(message);
        toast.error("Skill generation failed", { description: message });
      } finally {
        setIsGenerating(false);
        abortRef.current = null;
      }
    },
    [url, isProductionMode, hasApiKey, startStageProgression, clearStageTimers],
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

  const researchQueries: ResearchQuery[] = useMemo(() => {
    if (!isGenerating && !result) return [];
    const domain = safeHostname(result?.sourceUrl || url);
    const activeUrl = result?.sourceUrl || url;
    const refsCount = result?.files?.references.length ?? 0;
    const endpointsCount = result?.endpoints?.length ?? 0;

    return [
      {
        id: "discover",
        query: `Discover & parse ${domain}`,
        status: result ? "done" : stageIndex >= 1 ? "done" : "searching",
        pages: [
          {
            id: "entry",
            domain,
            title: result?.serviceName
              ? `${result.serviceName} Documentation`
              : activeUrl || "Target Documentation",
            url: activeUrl || undefined,
            status: result ? "used" : stageIndex >= 1 ? "used" : "reading",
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
            : stageIndex >= 2
              ? [
                  {
                    id: "extract-refs",
                    domain,
                    title: "Extracting endpoint schemas & auth reference files",
                    status: "reading" as const,
                  },
                ]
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
  }, [isGenerating, result, url, stageIndex]);

  const currentStage =
    GENERATION_PIPELINE_STAGES[Math.min(stageIndex, GENERATION_PIPELINE_STAGES.length - 1)];

  return {
    isProductionMode,
    url,
    setUrl,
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
