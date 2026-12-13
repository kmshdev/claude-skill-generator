"use client";

import { ArrowRight, List, X } from "@phosphor-icons/react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Button, IconButton } from "@/components/ui/action-button";
import { Tag } from "@/components/ui/status-pill";
import { EASE_OUT } from "@/lib/motion-tokens";
import { cn } from "@/lib/utils";
import { Wordmark } from "./kiln-parts";
import {
  Container,
  defaultKilnLabels,
  Faq,
  FeatureBento,
  FinalCta,
  Footer,
  HowItWorks,
  InstallCommand,
  StatsBand,
  type KilnFeature,
  type KilnLandingLabels,
} from "./kiln-sections";

export type { KilnFeature, KilnLandingLabels } from "./kiln-sections";

export type KilnLandingProps = {
  /** The live product shot under the hero, e.g. a CodingAgent session. */
  product: React.ReactNode;
  /** Bento tiles, each with a live component. */
  features: KilnFeature[];
  /** Every Start free / trial button; `plan` is set from the pricing cards. */
  onStart?: (plan?: string) => void;
  onSignIn?: () => void;
  onDocs?: () => void;
  /** Override UI strings for localization. */
  labels?: Partial<KilnLandingLabels>;
  className?: string;
};

const SPEC: [key: string, value: string, comment?: string][] = [
  ["name", '"stripe-api-skill"', "generated folder name"],
  ["agent", '"firecrawl/v2"', "multi-page doc crawl"],
  ["manifest", '"SKILL.md"', "YAML frontmatter + guide"],
  ["refs", '"references/*.md"', "grouped endpoint modules"],
  ["key_mode", '"BYOK / env"', "localStorage in production"],
  ["export", '"zip archive"', "drop into ~/.claude/skills"],
];

/**
 * A landing page for a coding agent. Lays out against its own width with
 * container queries and scrolls inside its own box, so it works full screen or
 * embedded in a frame. The nav sticks to the top of that scroll area.
 */
export function KilnLanding({
  product,
  features,
  onStart,
  onSignIn,
  onDocs,
  labels: labelOverrides,
  className,
}: KilnLandingProps) {
  const labels: KilnLandingLabels = { ...defaultKilnLabels, ...labelOverrides };
  const nav = [
    { id: "product", label: labels.navProduct },
    { id: "how", label: labels.navHow },
    { id: "pricing", label: labels.navPricing },
    { id: "faq", label: labels.navFaq },
  ];

  const scroller = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const onScroll = () => setScrolled(el.scrollTop > 8);
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const handlePrimaryCta = () => {
    if (onStart) {
      onStart();
      return;
    }
    go("product");
  };
  // Anchor links scroll this box only, never the page around it.
  const go = (id: string) => {
    setMenu(false);
    const el = scroller.current;
    const target = el?.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
    if (!el || !target) return;
    const top =
      target.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop - 56;
    el.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "@container relative h-full w-full overflow-hidden bg-background text-foreground",
          className,
        )}
      >
        <div ref={scroller} className="relative h-full overflow-y-auto overscroll-contain">
          {/* Nav */}
          <header
            className={cn(
              "sticky top-0 z-20 transition-[background-color] duration-200 ease-ui-out",
              scrolled || menu ? "bg-background/85 backdrop-blur-md" : "bg-transparent",
            )}
          >
            <Container className="flex h-14 items-center gap-6">
              <a
                href="#"
                aria-label={labels.homeAria}
                onClick={(e) => {
                  e.preventDefault();
                  scroller.current?.scrollTo({
                    top: 0,
                    behavior: reduce ? "auto" : "smooth",
                  });
                }}
              >
                <Wordmark />
              </a>
              <nav aria-label={labels.navAria} className="hidden @3xl:block">
                <ul className="flex items-center gap-1">
                  {nav.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          go(item.id);
                        }}
                        className="rounded-full px-3 py-1.5 text-[0.8125rem] text-muted-foreground transition-colors duration-150 hover:text-foreground"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                  <li>
                    <a
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        onDocs?.();
                      }}
                      className="rounded-full px-3 py-1.5 text-[0.8125rem] text-muted-foreground transition-colors duration-150 hover:text-foreground"
                    >
                      {labels.navDocs}
                    </a>
                  </li>
                </ul>
              </nav>
              <div className="ms-auto flex items-center gap-1.5">
                <Button variant="quiet" onClick={onSignIn} className="hidden @md:inline-flex">
                  {labels.signIn}
                </Button>
                <Button variant="primary" onClick={handlePrimaryCta}>
                  {labels.startFree}
                </Button>
                <IconButton
                  icon={menu ? X : List}
                  iconWeight="bold"
                  label={menu ? labels.closeMenu : labels.openMenu}
                  aria-expanded={menu}
                  aria-controls="kiln-menu"
                  onClick={() => setMenu((m) => !m)}
                  className="@3xl:hidden"
                />
              </div>
            </Container>
            <AnimatePresence>
              {menu && (
                <motion.nav
                  id="kiln-menu"
                  aria-label={labels.navAria}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{
                    opacity: 0,
                    y: -6,
                    transition: { duration: 0.14, ease: EASE_OUT },
                  }}
                  transition={{ duration: 0.22, ease: EASE_OUT }}
                  className="absolute inset-x-0 top-full bg-background/95 pb-4 backdrop-blur-md @3xl:hidden"
                >
                  <Container>
                    <ul className="flex flex-col gap-0.5 rounded-2xl bg-surface p-1.5">
                      {[...nav, { id: "docs", label: labels.navDocs }].map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => (item.id === "docs" ? onDocs?.() : go(item.id))}
                            className="flex h-11 w-full items-center justify-between rounded-xl px-3.5 text-[0.9375rem] font-medium transition-[background-color,scale] duration-150 ease-ui-out hover:bg-foreground/[0.05] active:scale-[0.99]"
                          >
                            {item.label}
                            <ArrowRight
                              weight="bold"
                              className="size-3.5 text-muted-foreground rtl:rotate-180"
                              aria-hidden="true"
                            />
                          </button>
                        </li>
                      ))}
                      <li className="mt-1 flex gap-1.5 p-1">
                        <Button variant="secondary" size="md" className="flex-1" onClick={onSignIn}>
                          {labels.signIn}
                        </Button>
                        <Button
                          variant="primary"
                          size="md"
                          className="flex-1"
                          onClick={handlePrimaryCta}
                        >
                          {labels.startFree}
                        </Button>
                      </li>
                    </ul>
                  </Container>
                </motion.nav>
              )}
            </AnimatePresence>
          </header>

          <div>
            {/* Hero */}
            <section className="relative -mt-14 overflow-hidden pt-14">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 [background-image:radial-gradient(var(--color-foreground)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_0%,black,transparent)] [background-size:22px_22px] opacity-[0.08]"
              />
              <Container className="relative grid gap-10 pt-12 pb-12 @3xl:pt-20 @5xl:grid-cols-[1.15fr_1fr] @5xl:items-end @5xl:gap-14">
                <HeroCopy onStart={handlePrimaryCta} onDocs={onDocs} labels={labels} />
                <SpecSheet labels={labels} />
              </Container>
              <Container id-anchor="product" className="relative pb-4">
                <div id="product">
                  <HeroProduct liveLabel={labels.live}>{product}</HeroProduct>
                </div>
              </Container>
            </section>

            <FeatureBento features={features} labels={labels} />
            <HowItWorks labels={labels} />
            <StatsBand labels={labels} />
            <Faq labels={labels} />
            <FinalCta onStart={handlePrimaryCta} onDocs={onDocs} labels={labels} />
          </div>
          <Footer labels={labels} />
        </div>
      </div>
    </MotionConfig>
  );
}

function rise(reduce: boolean | null, delay: number) {
  return {
    initial: { opacity: 0, y: reduce ? 0 : 12 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: reduce ? 0 : 0.55,
      delay: reduce ? 0 : delay,
      ease: EASE_OUT,
    },
  };
}

function HeroCopy({
  onStart,
  onDocs,
  labels,
}: {
  onStart: () => void;
  onDocs?: () => void;
  labels: KilnLandingLabels;
}) {
  const reduce = useReducedMotion();
  return (
    <div className="flex min-w-0 flex-col items-start gap-6">
      <motion.a
        {...rise(reduce, 0)}
        href="#"
        onClick={(e) => e.preventDefault()}
        className="group inline-flex min-h-7 max-w-full items-center gap-2 rounded-full bg-foreground/[0.05] ps-1 pe-3 font-mono text-[0.75rem] text-muted-foreground transition-colors duration-150 hover:text-foreground"
      >
        <span dir="ltr" className="shrink-0 rounded-full bg-brand/15 px-2 py-0.5 text-brand">
          Skills
        </span>
        <span className="min-w-0 truncate">{labels.badgeText}</span>
        <ArrowRight
          weight="bold"
          className="size-3 shrink-0 transition-transform duration-150 ease-ui-out group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
          aria-hidden="true"
        />
      </motion.a>
      <motion.h1
        {...rise(reduce, 0.05)}
        className="text-[2.75rem] leading-[0.98] font-semibold tracking-[-0.045em] text-balance @md:text-[3.5rem] @5xl:text-[4.5rem]"
      >
        {labels.headlineTop}
        <br />
        <span className="text-muted-foreground">{labels.headlineAccent}</span> {labels.headlineEnd}
      </motion.h1>
      <motion.p
        {...rise(reduce, 0.1)}
        className="max-w-[34rem] text-base leading-relaxed text-pretty text-muted-foreground @md:text-[1.0625rem]"
      >
        {labels.heroBody}
      </motion.p>
      <motion.div {...rise(reduce, 0.15)} className="flex flex-wrap items-center gap-2">
        <Button variant="primary" size="md" onClick={onStart} className="px-5">
          {labels.startFree}
        </Button>
        <Button variant="secondary" size="md" onClick={onDocs}>
          {labels.readDocs}
        </Button>
      </motion.div>
      <motion.div {...rise(reduce, 0.2)} className="flex w-full flex-col gap-2">
        <InstallCommand
          className="max-w-full self-start"
          copiedLabel={labels.copied}
          copyLabel={labels.copyInstall}
        />
        <p className="font-mono text-[0.6875rem] text-muted-foreground">{labels.heroNote}</p>
      </motion.div>
    </div>
  );
}

/** A kiln.toml excerpt: what a run is configured to do, in one glance. */
function SpecSheet({ labels }: { labels: KilnLandingLabels }) {
  const reduce = useReducedMotion();
  return (
    <motion.figure
      {...rise(reduce, 0.2)}
      className="hidden min-w-0 rounded-[1.375rem] bg-surface p-1.5 @2xl:block"
    >
      <figcaption className="flex items-center justify-between px-3 pt-1.5 pb-2.5">
        <span dir="ltr" className="font-mono text-[0.75rem] text-muted-foreground">
          SKILL.md
        </span>
        <Tag>{labels.specTag}</Tag>
      </figcaption>
      <pre
        dir="ltr"
        className="overflow-x-auto rounded-2xl bg-surface-inset p-4 font-mono text-[0.75rem] leading-[1.85]"
      >
        <span className="text-muted-foreground">---</span>
        {"\n"}
        {SPEC.map(([key, value, comment]) => (
          <span key={key} className="block whitespace-pre">
            <span className="text-foreground">{key.padEnd(10)}</span>
            <span className="text-muted-foreground">: </span>
            <span className="text-brand">{value}</span>
            {comment && <span className="text-muted-foreground/60">{`  # ${comment}`}</span>}
          </span>
        ))}
      </pre>
    </motion.figure>
  );
}

/** The live product shot: a session window that plays on its own. */
function HeroProduct({ children, liveLabel }: { children: React.ReactNode; liveLabel: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduce ? 0 : 0.7,
        delay: reduce ? 0 : 0.25,
        ease: EASE_OUT,
      }}
      className="rounded-[1.5rem] bg-surface p-1.5"
    >
      <div className="flex h-9 items-center gap-3 px-3" aria-hidden="true">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
        </span>
        <span
          dir="ltr"
          className="min-w-0 flex-1 truncate font-mono text-[0.6875rem] text-muted-foreground"
        >
          claude-skill-generator · firecrawl/v2 · studio
        </span>
        <span className="flex items-center gap-1.5 font-mono text-[0.6875rem] text-brand">
          <span className="relative flex size-1.5">
            <span className="absolute inset-0 animate-ping rounded-full bg-brand opacity-60 motion-reduce:hidden" />
            <span className="size-1.5 rounded-full bg-brand" />
          </span>
          {liveLabel}
        </span>
      </div>
      <div className="overflow-visible rounded-[1.125rem]">{children}</div>
    </motion.div>
  );
}
