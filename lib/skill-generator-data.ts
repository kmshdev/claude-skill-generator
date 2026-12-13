export interface SuggestedDocSource {
  id: string;
  title: string;
  hint: string;
  url: string;
}

export interface WorkflowStepItem {
  step: string;
  title: string;
  description: string;
  artifact: string;
}

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
}

export const SUGGESTED_DOC_SOURCES: SuggestedDocSource[] = [
  {
    id: "firecrawl",
    title: "Firecrawl API",
    hint: "Scrape, crawl & agent endpoints",
    url: "https://docs.firecrawl.dev/api-reference/introduction",
  },
  {
    id: "stripe",
    title: "Stripe API",
    hint: "Payments, webhooks & auth",
    url: "https://docs.stripe.com/api",
  },
  {
    id: "resend",
    title: "Resend Docs",
    hint: "Transactional email REST API",
    url: "https://resend.com/docs/api-reference/introduction",
  },
  {
    id: "anthropic",
    title: "Anthropic API",
    hint: "Messages, tools & streaming",
    url: "https://docs.anthropic.com/en/api/messages",
  },
];

export const GENERATION_PIPELINE_STAGES = [
  {
    id: "connect",
    label: "Connecting to Firecrawl v2 Agent",
    detail: "Initializing documentation discovery job",
  },
  {
    id: "crawl",
    label: "Crawling documentation pages",
    detail: "Reading navigation, guides, and API references",
  },
  {
    id: "extract",
    label: "Extracting endpoints & authentication",
    detail: "Parsing parameters, headers, request schemas, and cURL examples",
  },
  {
    id: "compile",
    label: "Compiling SKILL.md & reference modules",
    detail: "Formatting Claude Code skill metadata and markdown references",
  },
] as const;

export const WORKFLOW_STEPS: WorkflowStepItem[] = [
  {
    step: "01",
    title: "Point to any docs URL",
    description:
      "Paste a root documentation URL or API reference page. Firecrawl's v2 agent discovers linked guides, authentication specs, and endpoint schemas automatically.",
    artifact: "https://docs.example.com/api",
  },
  {
    step: "02",
    title: "Inspect live extraction & output",
    description:
      "Track the agent run in real time, search every discovered endpoint in a sortable table, and inspect full untruncated SKILL.md and references/*.md source files.",
    artifact: "SKILL.md + references/*.md",
  },
  {
    step: "03",
    title: "Export ready-to-use skill bundle",
    description:
      "Download the structured ZIP archive and drop the folder straight into ~/.claude/skills/ or your project's .claude/skills/ directory.",
    artifact: "unzip skill.zip -d ~/.claude/skills/",
  },
];

export const SKILL_FAQ_ITEMS: FaqEntry[] = [
  {
    id: "format",
    question: "What does the generated ZIP package contain?",
    answer:
      "Every download contains a named skill folder with a root SKILL.md manifest (YAML frontmatter, overview, authentication, and quick-start examples) alongside modular references/*.md files organized by capability.",
  },
  {
    id: "production-key",
    question: "How is my Firecrawl API key handled in production mode?",
    answer:
      "Your key is stored only in your browser's localStorage and sent directly with your generation request to /api/generate-skills. It is never persisted on the server.",
  },
  {
    id: "duration",
    question: "Why can generation take a couple of minutes on large doc sites?",
    answer:
      "The backend starts an asynchronous Firecrawl v2 Agent crawl and polls until documentation extraction completes, allowing deep multi-page coverage across large API references.",
  },
  {
    id: "install",
    question: "Where do I place the downloaded skill for Claude Code?",
    answer:
      "Unzip the archive into ~/.claude/skills/ for personal skills available across all repositories, or into .claude/skills/ inside a specific repository to share with your team.",
  },
];
