---
name: TUFFUI Skill Studio
colors:
  background: "#fafafa"
  foreground: "#18181b"
  surface: "#ededef"
  surface-inset: "#ffffff"
  surface-raised: "#e4e4e7"
  brand: "#0071e3"
  brand-foreground: "#ffffff"
  positive: "#248a3d"
  negative: "#d70015"
  warning: "#c93400"
  muted-foreground: "#71717a"
  border: "#e4e4e7"
typography:
  display-lg:
    fontFamily: SuisseIntl
    fontSize: 72px
    fontWeight: "600"
    lineHeight: 70px
    letterSpacing: -0.045em
  headline-md:
    fontFamily: SuisseIntl
    fontSize: 28px
    fontWeight: "600"
    lineHeight: 34px
    letterSpacing: -0.02em
  body-base:
    fontFamily: SuisseIntl
    fontSize: 16px
    fontWeight: "400"
    lineHeight: 26px
    letterSpacing: "0"
  mono-meta:
    fontFamily: Geist Mono
    fontSize: 12px
    fontWeight: "400"
    lineHeight: 20px
    letterSpacing: "0"
rounded:
  sm: 0.375rem
  DEFAULT: 0.625rem
  md: 0.75rem
  lg: 1rem
  xl: 1.375rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
---

# Design System: TUFFUI Skill Studio (Claude Skill Generator)

## 1. Visual Theme & Atmosphere

A crisp, engineering-grade, borderless-depth interface built on TUFFUI's neutral studio aesthetic. Instead of noisy hairline boxes, glowing orange gradients, or decorative marketing grids, visual hierarchy comes from stepped neutral surface luminance: outer `Shell` containers sit on soft studio gray, `Panel` workspaces lift to clean white inset planes, and `Inset` code/data cells recede subtly beneath them.

The atmosphere is calm, high-agency, and focused on AI developer workflows — resembling an architecture studio paired with a precision terminal. Light mode leads with soft alabaster and zinc tones while `.dark` mode transitions seamlessly to deep charcoal surfaces (`#222224` / `#1c1c1e`) with elevated graphite controls.

## 2. Color Palette & Roles

### Primary Foundation

- **Studio Alabaster** (`#fafafa` / `oklch(0.985 0 0)`) — Primary page canvas (`--background`)
- **Soft Pebble Surface** (`#ededef` / `oklch(0.948 0.002 286)`) — Outer `Shell` frames and spec cards (`--surface`)
- **Crisp Paper Inset** (`#ffffff` / `oklch(1 0 0)`) — Active `Panel` containers, inputs, and code/table viewports (`--surface-inset`)
- **Elevated Pewter** (`#e4e4e7` / `oklch(0.912 0.003 286)`) — Raised segmented pills, tooltips, and hover controls (`--surface-raised`)

### Accent & Interactive

- **Cobalt Signal** (`#0071e3` light / `#0a84ff` dark) — Singular primary accent (`--brand`) for live run indicators, active progress fills, and code highlights (saturation controlled, never neon)
- **Tactile Silver Gradient** (`linear-gradient(0deg, #fff 0%, #e6e6e6 100%)`) — Primary `ActionButton` fill with subtle edge hairline (`--button`)

### Typography & Text Hierarchy

- **Graphite Ink** (`#18181b` / `oklch(0.141 0.005 285.823)`) — Primary headings and body copy (`--foreground`)
- **Muted Slate** (`#71717a` / `oklch(0.552 0.016 285.938)`) — Secondary descriptions, field hints, and inactive navigation (`--muted-foreground`)

### Functional States

- **Emerald Verified** (`#248a3d` light / `#30d158` dark) — Completed skills, saved BYOK API keys, GET endpoint badges (`--positive`)
- **Crimson Alert** (`#d70015` light / `#ff453a` dark) — Validation failures, API errors, empty/error boundaries (`--negative`)
- **Amber Caution** (`#c93400` light / `#ff9f0a` dark) — Rate-limit / credit warnings and PUT method indicators (`--warning`)

## 3. Typography Rules

- **Display & Headings:** `SuisseIntl` (`--font-suisse`) with tight tracking (`-0.045em` on hero display, `-0.02em` on section titles) and semibold weight (`600`) for clear hierarchy without oversized visual noise.
- **Body Copy:** `SuisseIntl` at `15px`–`17px` (`1.6` line-height), balanced line length (`max-w-[34rem]`).
- **Monospace & Telemetry:** `Geist Mono` (`--font-geist-mono`) with `tabular-nums` for `SKILL.md` manifests, endpoint paths, elapsed timers, file trees, and `RollingNumber` metrics.
- **Banned:** `Inter`, generic serif fonts in software UI, pure `#000000` black, and oversized gradient display text.

## 4. Component Stylings

- **Surface Layers (`Shell` / `Panel` / `Inset` / `ShellHeader`):** Nested borderless rounding (`1.375rem` outer shell with `6px` padding → `1rem` inset panel → `0.75rem` nested cells) instead of heavy 1px card outlines.
- **Buttons (`ActionButton`):** Tactile silver gradient primary CTA (one per primary action area), subtle secondary/quiet pills, `32px` (`sm`) and `36px` (`md`) heights, `active:scale-[0.98]` press feedback, built-in `loading` spinner swap.
- **Inputs (`TextField`):** Borderless inset fields with explicit `<label>`, `aria-describedby` helper text, and inline error state wiring.
- **Live Agent Progress (`AgentStatus` + `ResearchTrail`):** Elapsed timer, rotating execution stage label, Abort/Stop control, and collapsible crawl/extraction trail that folds into a summary chip on completion.
- **Inspectors (`TabPanels` + `DataTable` + `CodeBlock` + `ArtifactPanel`):** Sliding pill tabs with item counts, searchable/sortable endpoints table with CSV copy, syntax-aware `CodeBlock` with line numbers & copy/wrap/collapse, and `ArtifactPanel` for switching between rendered preview and raw `SKILL.md` / `references/*` source.

## 5. Layout Principles

- **Asymmetric Hero Split:** Desktop hero pairs left-aligned value proposition and CTAs (`1.15fr`) against a right-aligned live `SKILL.md` manifest `SpecSheet` (`1fr`) over a subtle radial dot-matrix backdrop, followed immediately by the interactive `HeroProduct` workbench frame.
- **Container-Query Responsive (`@container`):** Components adapt to their own container width (`@md:`, `@2xl:`, `@3xl:`, `@5xl:`), collapsing cleanly to single-column stacks on mobile without horizontal overflow.
- **4px/8px Rhythm:** Standard Tailwind v4 spacing scale (`p-1.5` outer frames, `p-4`/`p-6` panel interiors, `gap-4`/`gap-6` section rhythm).

## 6. Motion & Interaction

- **Engine:** `motion/react` wrapped in `<MotionConfig reducedMotion="user">` with TUFFUI's `EASE_OUT` (`[0.23, 1, 0.32, 1]`) and `spring` (`duration: 0.3, bounce: 0`) tokens.
- **Hardware-Accelerated Only:** Entrance reveals and interactive transitions animate `transform` and `opacity` only; numeric KPIs animate digits via `RollingNumber`.
- **Anti-Patterns:** No emojis, no neon glow shadows, no `h-screen` Safari traps (`min-h-dvh`), no fabricated telemetry or fake SaaS pricing tiers, no truncated single-file previews.
