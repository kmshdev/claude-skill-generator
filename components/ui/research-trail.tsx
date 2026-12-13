"use client";

import {
  Binoculars,
  CaretDown,
  CaretUp,
  CheckCircle,
  MagnifyingGlass,
  type Icon,
} from "@phosphor-icons/react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { IconButton } from "@/components/ui/action-button";
import { RollingNumber } from "@/components/ui/rolling-number";
import { StatusPill } from "@/components/ui/status-pill";
import { Panel, Shell, ShellHeader } from "@/components/ui/surface";
import { Tooltip } from "@/components/ui/tooltip-hint";
import { EASE_OUT, enter, exit } from "@/lib/motion-tokens";
import { cn } from "@/lib/utils";

export type ResearchPageStatus = "reading" | "used" | "skipped";

export type ResearchPage = {
  id: string;
  /** "nrel.gov". Its first letter is the monogram. */
  domain: string;
  title: string;
  url?: string;
  status: ResearchPageStatus;
  /** Facts taken from a used page: "+3 facts". */
  facts?: number;
  /** Why a page was skipped, shown on hover or focus. */
  reason?: string;
};

export type ResearchQuery = {
  id: string;
  query: string;
  /** `"searching"` shimmers the query until results come back. */
  status: "searching" | "done";
  pages: ResearchPage[];
};

export type ResearchTrailLabels = {
  done: string;
  researching: string;
  collapseLabel: string;
  queries: string;
  pages: string;
  cited: string;
  trailLabel: string;
  searching: string;
  reading: string;
  used: string;
  skipped: string;
  researchedPages: (count: number) => string;
  citedCount: (count: number) => string;
  pageCount: (count: number) => string;
  usedOfTotal: (used: number, total: number) => string;
  facts: (count: number) => string;
  pagesForQuery: (query: string) => string;
  doneAnnouncement: (pages: number, cited: number) => string;
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const defaultLabels: ResearchTrailLabels = {
  done: "Done",
  researching: "Researching",
  collapseLabel: "Collapse research trail",
  queries: "Queries",
  pages: "Pages",
  cited: "Cited",
  trailLabel: "Research trail",
  searching: "Searching…",
  reading: "Reading",
  used: "Used",
  skipped: "Skipped",
  researchedPages: (n) => `Researched ${plural(n, "page")}`,
  citedCount: (n) => `cited ${n}`,
  pageCount: (n) => plural(n, "page"),
  usedOfTotal: (used, total) => `${used} of ${total} used`,
  facts: (n) => `+${plural(n, "fact")}`,
  pagesForQuery: (q) => `Pages for "${q}"`,
  doneAnnouncement: (pages, cited) =>
    `Research done: ${plural(pages, "page")} read, ${cited} cited.`,
};

export type ResearchTrailProps = {
  queries: ResearchQuery[];
  /** `"done"` shows the collapse control and, with `autoCollapse`, folds the trail. */
  status?: "running" | "done";
  /** Controlled: the trail folded into a single chip. */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Folds the trail into its chip when `status` turns `"done"`. */
  autoCollapse?: boolean;
  /** Called when a page title is clicked. Pages with a `url` link to it otherwise. */
  onPageClick?: (page: ResearchPage) => void;
  icon?: Icon;
  title?: React.ReactNode;
  /** The research question, under the title. */
  subtitle?: React.ReactNode;
  /** Override UI strings for localization. */
  labels?: Partial<ResearchTrailLabels>;
  className?: string;
};

const monogram = (domain: string) =>
  domain
    .replace(/^www\./, "")
    .charAt(0)
    .toUpperCase();

/**
 * The live trail of a deep-research run: every search query on a timeline,
 * with the pages it opened underneath as they're read, used or skipped. When
 * the run is done it folds into one chip that can open again.
 */
export function ResearchTrail({
  queries,
  status = "running",
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  autoCollapse = true,
  onPageClick,
  icon = Binoculars,
  title = "Deep research",
  subtitle,
  labels: labelOverrides,
  className,
}: ResearchTrailProps) {
  const labels = { ...defaultLabels, ...labelOverrides };
  const [innerCollapsed, setInnerCollapsed] = useState(defaultCollapsed);
  const collapsed = collapsedProp ?? innerCollapsed;
  const setCollapsed = (next: boolean) => {
    if (collapsedProp === undefined) setInnerCollapsed(next);
    onCollapsedChange?.(next);
  };

  // Fold once when the run finishes.
  const [prevStatus, setPrevStatus] = useState(status);
  if (prevStatus !== status) {
    setPrevStatus(status);
    if (status === "done" && autoCollapse) {
      if (collapsedProp === undefined) setInnerCollapsed(true);
      onCollapsedChange?.(true);
    }
  }

  // Queries the reader opened or closed by hand; the rest follow the run.
  const [openOverride, setOpenOverride] = useState<Record<string, boolean>>({});
  const lastId = queries[queries.length - 1]?.id;
  const isOpen = (q: ResearchQuery) =>
    openOverride[q.id] ?? (q.id === lastId && status === "running") ?? false;

  const pages = queries.flatMap((q) => q.pages);
  const cited = pages.filter((p) => p.status === "used");
  const done = status === "done";

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("@container w-full max-w-xl", className)}>
        <AnimatePresence mode="wait" initial={false}>
          {collapsed ? (
            <motion.button
              key="chip"
              type="button"
              onClick={() => setCollapsed(false)}
              aria-expanded={false}
              initial={{ opacity: 0, y: 6 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.22, ease: EASE_OUT },
              }}
              exit={{ opacity: 0, y: 4, transition: exit }}
              className="group inline-flex h-10 max-w-full items-center gap-2.5 rounded-full bg-surface ps-1.5 pe-3.5 text-[0.8125rem] transition-[background-color,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] select-none hover:bg-surface-raised active:scale-[0.98]"
            >
              <span aria-hidden="true" className="flex shrink-0 items-center gap-0.5">
                {cited.slice(0, 4).map((p, n) => (
                  <Monogram
                    key={p.id}
                    domain={p.domain}
                    className={cn(
                      "size-7 rounded-full bg-brand/15 text-brand",
                      n >= 2 && "@max-sm:hidden",
                    )}
                  />
                ))}
              </span>
              <span className="min-w-0 truncate">
                {labels.researchedPages(pages.length)}
                <span className="text-muted-foreground"> · {labels.citedCount(cited.length)}</span>
              </span>
              <CaretDown
                weight="bold"
                aria-hidden="true"
                className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-y-px"
              />
            </motion.button>
          ) : (
            <motion.div
              key="trail"
              initial={{ opacity: 0, y: -4 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.22, ease: EASE_OUT },
              }}
              exit={{
                opacity: 0,
                y: -6,
                scale: 0.985,
                transition: { duration: 0.16, ease: EASE_OUT },
              }}
              className="origin-top-left rtl:origin-top-right"
            >
              <Shell>
                <ShellHeader
                  icon={icon}
                  title={title}
                  subtitle={subtitle}
                  aside={
                    <>
                      {done ? (
                        <StatusPill tone="positive" size="sm" icon={CheckCircle}>
                          {labels.done}
                        </StatusPill>
                      ) : (
                        <StatusPill tone="brand" size="sm">
                          <span
                            aria-hidden="true"
                            className="size-1.5 animate-pulse rounded-full bg-current motion-reduce:animate-none"
                          />
                          {labels.researching}
                        </StatusPill>
                      )}
                      {done && (
                        <IconButton
                          icon={CaretUp}
                          iconWeight="bold"
                          label={labels.collapseLabel}
                          onClick={() => setCollapsed(true)}
                          aria-expanded
                          className="-me-1.5"
                        />
                      )}
                    </>
                  }
                />

                <Panel className="p-4 @max-sm:p-3">
                  <dl className="mb-4 grid grid-cols-3 gap-1.5">
                    <Counter label={labels.queries} value={queries.length} />
                    <Counter label={labels.pages} value={pages.length} />
                    <Counter label={labels.cited} value={cited.length} brand />
                  </dl>

                  <ol aria-label={labels.trailLabel}>
                    <AnimatePresence initial={false}>
                      {queries.map((q, i) => (
                        <QueryStep
                          key={q.id}
                          query={q}
                          last={i === queries.length - 1}
                          open={isOpen(q)}
                          onToggle={() => setOpenOverride((o) => ({ ...o, [q.id]: !isOpen(q) }))}
                          onPageClick={onPageClick}
                          labels={labels}
                        />
                      ))}
                    </AnimatePresence>
                  </ol>
                </Panel>
              </Shell>
            </motion.div>
          )}
        </AnimatePresence>
        <p role="status" aria-live="polite" className="sr-only">
          {done ? labels.doneAnnouncement(pages.length, cited.length) : ""}
        </p>
      </div>
    </MotionConfig>
  );
}

function Counter({ label, value, brand }: { label: string; value: number; brand?: boolean }) {
  return (
    <div className="rounded-xl bg-foreground/[0.04] px-3 py-2.5">
      <dt className="font-mono text-[0.625rem] tracking-[0.08em] text-muted-foreground uppercase">
        {label}
      </dt>
      <dd
        className={cn(
          "mt-0.5 font-mono text-xl leading-tight font-medium tracking-tight",
          brand && value > 0 && "text-brand",
        )}
      >
        <RollingNumber value={value} />
      </dd>
    </div>
  );
}

function QueryStep({
  query: q,
  last,
  open,
  onToggle,
  onPageClick,
  labels,
}: {
  query: ResearchQuery;
  last: boolean;
  open: boolean;
  onToggle: () => void;
  onPageClick?: (page: ResearchPage) => void;
  labels: ResearchTrailLabels;
}) {
  const searching = q.status === "searching";
  const reading = q.pages.some((p) => p.status === "reading");
  const used = q.pages.filter((p) => p.status === "used");
  const live = searching || reading;
  const panelId = `rt-${q.id}`;

  return (
    <motion.li
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0, transition: enter }}
      className="relative ps-9"
    >
      {/* Rail and node. */}
      {!last && (
        <span
          aria-hidden="true"
          className="absolute start-[13.5px] top-8 bottom-1 w-px rounded-full bg-foreground/[0.09]"
        />
      )}
      <span
        aria-hidden="true"
        className={cn(
          "absolute start-0 top-1 flex size-7 items-center justify-center rounded-full transition-colors duration-200",
          live ? "bg-brand/15 text-brand" : "bg-foreground/[0.06] text-muted-foreground",
        )}
      >
        <MagnifyingGlass weight="bold" className="size-3.5" />
      </span>

      <button
        type="button"
        onClick={onToggle}
        disabled={!q.pages.length}
        aria-expanded={open}
        aria-controls={panelId}
        className="group flex min-h-9 w-full items-center gap-3 rounded-lg py-1.5 text-start outline-none disabled:cursor-default"
      >
        <span className="min-w-0 flex-1 text-[0.8125rem] font-medium group-focus-visible:underline">
          <Shimmer active={searching}>{q.query}</Shimmer>
        </span>
        <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
          {searching ? (
            <Shimmer active>{labels.searching}</Shimmer>
          ) : (
            <>
              <AnimatePresence initial={false}>
                {!open && (
                  <motion.span
                    key="stack"
                    aria-hidden="true"
                    initial={{ opacity: 0, x: 4 }}
                    animate={{ opacity: 1, x: 0, transition: enter }}
                    exit={{ opacity: 0, transition: exit }}
                    className="flex items-center gap-0.5 @max-sm:hidden"
                  >
                    {q.pages.map((p) => (
                      <Monogram
                        key={p.id}
                        domain={p.domain}
                        className={cn(
                          "size-[1.125rem] rounded-[5px] text-[0.5625rem]",
                          p.status === "used" ? "bg-brand/20 text-brand" : "opacity-60",
                        )}
                      />
                    ))}
                  </motion.span>
                )}
              </AnimatePresence>
              <span className="tabular-nums">
                {reading ? (
                  <Shimmer active>{labels.pageCount(q.pages.length)}</Shimmer>
                ) : (
                  labels.usedOfTotal(used.length, q.pages.length)
                )}
              </span>
              {q.pages.length > 0 && (
                <CaretDown
                  weight="bold"
                  aria-hidden="true"
                  className={cn(
                    "size-3 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
                    open && "rotate-180",
                  )}
                />
              )}
            </>
          )}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && q.pages.length > 0 && (
          <motion.div
            key="pages"
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{
              height: 0,
              opacity: 0,
              transition: { duration: 0.18, ease: EASE_OUT },
            }}
            transition={{ duration: 0.26, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <ul aria-label={labels.pagesForQuery(q.query)} className="pt-0.5 pb-2.5">
              <AnimatePresence initial={false}>
                {q.pages.map((p) => (
                  <PageRow key={p.id} page={p} onPageClick={onPageClick} labels={labels} />
                ))}
              </AnimatePresence>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
      {!open && <div className="h-1.5" aria-hidden="true" />}
    </motion.li>
  );
}

function PageRow({
  page: p,
  onPageClick,
  labels,
}: {
  page: ResearchPage;
  onPageClick?: (page: ResearchPage) => void;
  labels: ResearchTrailLabels;
}) {
  const reading = p.status === "reading";
  const skipped = p.status === "skipped";
  const titleNode = <Shimmer active={reading}>{p.title}</Shimmer>;
  const linkClass =
    "truncate rounded-sm outline-none hover:underline hover:decoration-foreground/30 hover:underline-offset-2 focus-visible:underline";

  return (
    <motion.li
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0, transition: enter }}
      className="flex min-h-8 items-center gap-2.5 py-1 text-[0.8125rem]"
    >
      <Monogram
        domain={p.domain}
        className={cn(
          "size-5 rounded-[6px] transition-opacity duration-200",
          skipped && "opacity-45",
        )}
      />
      <span
        className={cn(
          "flex min-w-0 flex-1 items-baseline gap-2.5 transition-opacity duration-200 @max-sm:flex-col @max-sm:gap-0",
          skipped && "opacity-45",
        )}
      >
        <span
          dir="ltr"
          className="w-32 shrink-0 truncate font-mono text-xs text-muted-foreground @max-sm:order-last @max-sm:w-full @max-sm:text-[0.6875rem] rtl:text-right"
        >
          {p.domain}
        </span>
        <span className="flex max-w-full min-w-0">
          {onPageClick ? (
            <button
              type="button"
              onClick={() => onPageClick(p)}
              className={cn(linkClass, "text-start")}
            >
              {titleNode}
            </button>
          ) : p.url ? (
            <a href={p.url} target="_blank" rel="noreferrer" className={linkClass}>
              {titleNode}
            </a>
          ) : (
            <span className="truncate">{titleNode}</span>
          )}
        </span>
      </span>
      <span className="flex w-[4.75rem] shrink-0 justify-end text-xs">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={p.status}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0, transition: enter }}
            exit={{ opacity: 0, y: -4, transition: exit }}
            className="flex items-center"
          >
            {p.status === "used" ? (
              <span className="flex items-center gap-1.5 whitespace-nowrap text-brand tabular-nums">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />
                {p.facts ? labels.facts(p.facts) : labels.used}
              </span>
            ) : skipped ? (
              p.reason ? (
                <Tooltip content={p.reason} side="top" align="end">
                  <button
                    type="button"
                    className="cursor-help rounded-sm text-muted-foreground/80 underline decoration-foreground/20 decoration-dotted underline-offset-2 outline-none focus-visible:text-foreground"
                  >
                    {labels.skipped}
                  </button>
                </Tooltip>
              ) : (
                <span className="text-muted-foreground/80">{labels.skipped}</span>
              )
            ) : (
              <span className="text-muted-foreground">
                <Shimmer active>{labels.reading}</Shimmer>
              </span>
            )}
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.li>
  );
}

function Monogram({ domain, className }: { domain: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center bg-foreground/[0.08] text-[0.625rem] font-semibold text-foreground/80",
        className,
      )}
    >
      {monogram(domain)}
    </span>
  );
}

/** Text with a light sweeping across it while `active`. Static under reduced motion. */
function Shimmer({ active, children }: { active: boolean; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  if (!active || reduce) {
    return <span className={cn(active && "text-muted-foreground")}>{children}</span>;
  }
  return (
    <motion.span
      className="bg-clip-text text-transparent"
      style={{
        backgroundImage:
          "linear-gradient(90deg, var(--muted-foreground) 0%, var(--muted-foreground) 35%, var(--foreground) 50%, var(--muted-foreground) 65%, var(--muted-foreground) 100%)",
        backgroundSize: "250% 100%",
      }}
      initial={{ backgroundPosition: "100% 0%" }}
      animate={{ backgroundPosition: "0% 0%" }}
      transition={{ duration: 1.4, ease: "linear", repeat: Infinity }}
    >
      {children}
    </motion.span>
  );
}
