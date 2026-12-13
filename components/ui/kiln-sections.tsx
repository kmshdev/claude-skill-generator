"use client";

import { Check, Copy, Sparkle } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/action-button";
import { Accordion } from "@/components/ui/disclosure";
import { RollingNumber } from "@/components/ui/rolling-number";
import { StatusPill, Tag } from "@/components/ui/status-pill";
import { Inset, Panel, Shell } from "@/components/ui/surface";
import { SKILL_FAQ_ITEMS, WORKFLOW_STEPS } from "@/lib/skill-generator-data";
import { cn } from "@/lib/utils";
import { Wordmark } from "./kiln-parts";

export type KilnFeature = {
  id: string;
  tag: string;
  title: string;
  caption: string;
  preview: React.ReactNode;
  span: 2 | 3 | 4;
};

export type KilnLandingLabels = {
  homeAria: string;
  navAria: string;
  navProduct: string;
  navHow: string;
  navPricing: string;
  navFaq: string;
  navDocs: string;
  signIn: string;
  startFree: string;
  openMenu: string;
  closeMenu: string;
  badgeText: string;
  headlineTop: string;
  headlineAccent: string;
  headlineEnd: string;
  heroBody: string;
  readDocs: string;
  copied: string;
  copyInstall: string;
  heroNote: string;
  specTag: string;
  live: string;
};

export const defaultKilnLabels: KilnLandingLabels = {
  homeAria: "Claude Skill Generator home",
  navAria: "Primary navigation",
  navProduct: "Workbench",
  navHow: "How it works",
  navPricing: "Components",
  navFaq: "FAQ",
  navDocs: "Claude Skills Docs",
  signIn: "GitHub",
  startFree: "Generate Skill",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  badgeText: "Firecrawl v2 Agent -> Claude Code Skills",
  headlineTop: "Turn any docs URL",
  headlineAccent: "into ready-to-use",
  headlineEnd: "Claude skills.",
  heroBody:
    "Paste any API reference or developer documentation URL. Crawl endpoints, extract schemas and auth, inspect every generated file, and export a clean SKILL.md ZIP.",
  readDocs: "Claude Skills Guide",
  copied: "Copied",
  copyInstall: "Copy install path",
  heroNote: "Unzip directly into ~/.claude/skills/ or .claude/skills/ in any repository.",
  specTag: "Skill manifest",
  live: "Interactive",
};

export function Container({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-[74rem] px-4 @md:px-6", className)}>{children}</div>
  );
}

export function InstallCommand({
  className,
  copiedLabel,
  copyLabel,
}: {
  className?: string;
  copiedLabel: string;
  copyLabel: string;
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const cmd = "unzip my-api-skill.zip -d ~/.claude/skills/";

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const copy = async () => {
    if (!navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      return;
    }
    setCopied(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div
      className={cn(
        "inline-flex max-w-full min-w-0 items-center gap-2 rounded-full bg-surface p-1 ps-3.5 font-mono text-xs text-foreground",
        className,
      )}
    >
      <span className="min-w-0 flex-1 truncate">{cmd}</span>
      <Button
        variant="secondary"
        size="sm"
        icon={copied ? Check : Copy}
        iconWeight="bold"
        onClick={copy}
        aria-label={copied ? copiedLabel : copyLabel}
        className="shrink-0"
      >
        {copied ? copiedLabel : "Copy"}
      </Button>
    </div>
  );
}

export function LogoStrip({ labels: _labels }: { labels: KilnLandingLabels }) {
  return null;
}

const spanClasses: Record<2 | 3 | 4, string> = {
  2: "@4xl:col-span-2",
  3: "@4xl:col-span-3",
  4: "@4xl:col-span-4",
};

export function FeatureBento({ features }: { features: KilnFeature[]; labels: KilnLandingLabels }) {
  return (
    <section id="pricing" className="py-16 @3xl:py-24">
      <Container>
        <div className="mb-10 max-w-[38rem] space-y-3">
          <Tag>TUFFUI Architecture</Tag>
          <h2 className="text-2xl font-semibold tracking-[-0.03em] text-balance @md:text-3xl">
            Built for transparent agent runs, full-file inspection, and zero-friction export.
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground @md:text-base">
            Every stage of skill synthesis uses dedicated AI interface primitives instead of opaque
            spinners and truncated text previews.
          </p>
        </div>

        <div className="grid gap-4 @4xl:grid-cols-6">
          {features.map((feature) => (
            <Shell key={feature.id} className={cn("flex flex-col", spanClasses[feature.span])}>
              <div className="flex flex-col gap-1 px-3 pt-2.5 pb-3">
                <div className="flex items-center justify-between gap-2">
                  <Tag>{feature.tag}</Tag>
                </div>
                <h3 className="mt-1.5 text-base font-semibold tracking-tight text-foreground">
                  {feature.title}
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">{feature.caption}</p>
              </div>
              <Panel className="flex-1 overflow-hidden p-3">{feature.preview}</Panel>
            </Shell>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function HowItWorks({ labels: _labels }: { labels: KilnLandingLabels }) {
  return (
    <section id="how" className="py-16 @3xl:py-20">
      <Container>
        <div className="mb-10 max-w-[36rem] space-y-3">
          <Tag>Pipeline</Tag>
          <h2 className="text-2xl font-semibold tracking-[-0.03em] text-balance @md:text-3xl">
            From live docs URL to portable Claude Code skill in three steps.
          </h2>
        </div>

        <div className="grid gap-4 @3xl:grid-cols-3">
          {WORKFLOW_STEPS.map((item) => (
            <Shell key={item.step} className="flex flex-col">
              <Panel className="flex flex-1 flex-col justify-between gap-4 p-5">
                <div className="space-y-2.5">
                  <StatusPill tone="brand" size="sm">
                    Step {item.step}
                  </StatusPill>
                  <h3 className="text-base font-semibold tracking-tight text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
                <Inset className="px-3 py-2 font-mono text-xs text-muted-foreground">
                  {item.artifact}
                </Inset>
              </Panel>
            </Shell>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function StatsBand({ labels: _labels }: { labels: KilnLandingLabels }) {
  const specs = [
    {
      id: "poll-attempts",
      label: "Max agent poll checks",
      value: 200,
      suffix: "",
      hint: "3s server polling interval for deep docs",
    },
    {
      id: "zip-entries",
      label: "Core bundle targets",
      value: 2,
      suffix: "+",
      hint: "SKILL.md manifest + references/*.md",
    },
    {
      id: "server-keys",
      label: "Server-stored user keys",
      value: 0,
      suffix: "",
      hint: "BYOK keys stay in browser localStorage",
    },
  ];

  return (
    <section className="py-12">
      <Container>
        <Shell>
          <Panel className="grid gap-4 p-6 @2xl:grid-cols-3">
            {specs.map((item) => (
              <Inset key={item.id} className="flex flex-col gap-1 p-4">
                <span className="text-xs font-medium text-muted-foreground">{item.label}</span>
                <div className="flex items-baseline gap-0.5 font-mono text-3xl font-semibold tracking-tight text-foreground">
                  <RollingNumber value={item.value} />
                  {item.suffix && <span className="text-brand">{item.suffix}</span>}
                </div>
                <span className="text-xs text-muted-foreground">{item.hint}</span>
              </Inset>
            ))}
          </Panel>
        </Shell>
      </Container>
    </section>
  );
}

export function Pricing({
  onStart: _onStart,
  labels: _labels,
}: {
  onStart?: (plan?: string) => void;
  labels: KilnLandingLabels;
}) {
  return null;
}

export function Testimonials({ labels: _labels }: { labels: KilnLandingLabels }) {
  return null;
}

export function Faq({ labels: _labels }: { labels: KilnLandingLabels }) {
  return (
    <section id="faq" className="py-16 @3xl:py-20">
      <Container className="max-w-[54rem]">
        <div className="mb-8 space-y-2">
          <Tag>FAQ</Tag>
          <h2 className="text-2xl font-semibold tracking-[-0.03em] @md:text-3xl">
            How Claude Skill Generator works
          </h2>
        </div>

        <Accordion
          type="single"
          defaultValue={["format"]}
          items={SKILL_FAQ_ITEMS.map((item) => ({
            id: item.id,
            title: item.question,
            icon: Sparkle,
            content: <p className="text-sm leading-relaxed text-muted-foreground">{item.answer}</p>,
          }))}
        />
      </Container>
    </section>
  );
}

export function FinalCta({
  onStart,
  onDocs,
  labels,
}: {
  onStart: () => void;
  onDocs?: () => void;
  labels: KilnLandingLabels;
}) {
  return (
    <section className="py-14">
      <Container>
        <Shell>
          <Panel className="flex flex-col items-start justify-between gap-6 p-6 @2xl:flex-row @2xl:items-center @2xl:p-8">
            <div className="max-w-[34rem] space-y-2">
              <h2 className="text-xl font-semibold tracking-tight text-foreground @md:text-2xl">
                Ready to compile your first Claude Code skill?
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Jump back to the live workbench above, paste a documentation URL, and export a
                complete SKILL.md archive.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="primary" size="md" onClick={onStart}>
                {labels.startFree}
              </Button>
              <Button variant="secondary" size="md" onClick={onDocs}>
                {labels.readDocs}
              </Button>
            </div>
          </Panel>
        </Shell>
      </Container>
    </section>
  );
}

export function Footer({ labels: _labels }: { labels: KilnLandingLabels }) {
  return (
    <footer className="border-t border-border/60 py-8">
      <Container className="flex flex-col items-start justify-between gap-4 @md:flex-row @md:items-center">
        <div className="flex items-center gap-3">
          <Wordmark />
          <span className="text-xs text-muted-foreground">
            Powered by Firecrawl v2 Agent &amp; TUFFUI
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <a
            href="https://code.claude.com/docs/en/skills"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-foreground"
          >
            Claude Skills Docs
          </a>
          <a
            href="https://github.com/firecrawl/claude-skill-generator"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-foreground"
          >
            GitHub
          </a>
          <a
            href="https://tuffui.com"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-foreground"
          >
            TUFFUI
          </a>
        </div>
      </Container>
    </footer>
  );
}
