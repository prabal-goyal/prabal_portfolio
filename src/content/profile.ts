// Every claim here is sourced from D:\CV\knowledge_base.md or the previous published portfolio.
// Keep it that way: no numbers or outcomes that are not confirmed there.

export interface ContactLinks {
  email: string;
  phone: string;
  github: string;
  linkedin: string;
  arcade: string;
}

export interface ExperienceEntry {
  label: string;
  period?: string;
  summary: string;
  points?: string[];
  stack?: string[];
}

export interface Role {
  title: string;
  company: string;
  period: string;
  entries: ExperienceEntry[];
}

export type ProjectIcon = 'terminal' | 'cpu' | 'package';

export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  name: string;
  tagline: string;
  icon: ProjectIcon;
  description: string;
  highlights?: string[];
  stack: string[];
  links: ProjectLink[];
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export interface Education {
  degree: string;
  school: string;
  period: string;
  detail: string;
}

export const name = 'Prabal Goyal';
export const roleLine = 'Software Engineer — ';
export const tagline = 'AI Applications & Full-Stack Systems';

export const contact: ContactLinks = {
  email: 'prabal30goyal@gmail.com',
  phone: '+91 9602697598',
  github: 'https://github.com/prabal-goyal',
  linkedin: 'https://linkedin.com/in/prabal-goyal',
  arcade: 'https://pac-folio-ivory.vercel.app',
};

export const about = {
  intro:
    'Software engineer at VoxturrLabs, a software agency, since February 2024. I build client products end to end: gathering requirements directly with ONGC officers, shipping the frontend of their approval platform (about 10,000 applications so far), and building a school website and CMS solo, frontend and backend.',
  focusLead: 'Outside client work I build AI systems that are checked, not trusted. Focused on ',
  focusHighlight: 'evaluable, observable systems',
  focusTail:
    ' — grounding accuracy, failure-mode coverage, and human approval where a model can be wrong.',
};

export const roles: Role[] = [
  {
    title: 'Software Development Engineer',
    company: 'VoxturrLabs',
    period: 'Sep 2024 — Present',
    entries: [
      {
        label: 'ONGC · Duty-exemption approval platform',
        period: 'Nov 2025 — 2026',
        summary:
          'Built the frontend from scratch, project setup through delivery, for a 4-stage approval workflow (CHA → Operator → EC → IA) that has processed about 10,000 applications in 10 months. Worked directly with ONGC officers and agents through on-site demos, calls and email, and ended as the only frontend engineer on the project.',
        points: [
          'Cut load times on ONGC production data with field-level GraphQL queries: application list from about 10 s to under 2 s, application preview from 6–7 s to under 1 s.',
          'Built the screens for, and helped design, a query loop: officers flag one field, the agent corrects just that field, and the application continues instead of being rejected and refilled from scratch.',
          'Schema-driven RBAC covering 6 roles across 20+ routes, UI components and actions.',
          'Invoice auto-fill: mapped a teammate’s OCR API output (header fields plus line-item tables) into the application form, with the agent reviewing every value before submitting. Invoices with around 100 line items now fill in seconds.',
        ],
        stack: ['Next.js', 'Apollo Client', 'GraphQL', 'React Hook Form', 'shadcn/ui', 'Tailwind'],
      },
      {
        label: 'RecoveryCo · Patient recovery platform',
        period: '2026 — Present',
        summary:
          'Multi-tenant platform for post-discharge home recovery: patients are monitored at home, and an alert engine sorts vitals and symptoms into green, amber and red for care teams. I build the Next.js staff dashboard.',
        points: [
          'Staff dashboard with 25+ screens, live WebSocket alerts, and English and Hindi.',
          'Ran a Playwright performance audit with two live sessions at once (care coordinator and doctor) to test real-time communication between roles, then fixed what it found: sign-in gap from 2.6 s to 0 ms, backend calls per filter click from 53–59 to 0–3.',
          'Break features into user stories and drive a multi-agent Claude Code workflow (development, QA and review agents) to build and test them.',
        ],
        stack: ['Next.js', 'React', 'TanStack Query', 'GraphQL', 'WebSocket', 'Playwright'],
      },
      {
        label: 'TSRS · School website and CMS',
        period: '2026',
        summary:
          'Built the school’s public website and a custom admin CMS on my own, frontend and backend. Staff publish content to the site’s dynamic sections without developers.',
        points: [
          'Background jobs with BullMQ and Redis: scheduled publishing, and malware scanning of PDFs uploaded through the careers form, outside the request path.',
          'Gathered requirements directly with the school’s admin staff, trained them on the CMS, and wrote their PDF user guide.',
        ],
        stack: ['Next.js', 'Tailwind', 'Node.js', 'Express', 'PostgreSQL', 'BullMQ', 'Redis'],
      },
      {
        label: 'Earlier client work',
        period: 'Sep 2024 — Nov 2025',
        summary:
          'Built the full vendor dashboard frontend for rwble.in, an e-commerce marketplace (product listings, orders, receipts and payouts), then the frontend of a property management dashboard for Wave Infratech (assigning units to owners, CAM and electricity billing, receipts).',
        stack: ['Next.js', 'React', 'TypeScript'],
      },
      {
        label: 'AI-assisted engineering',
        summary:
          'Set up a design-to-code workflow with Figma and Playwright MCP servers in Cursor: a page that took about a day is now built and tested in about 2 hours. Wrote Cursor agent rules (component structure, naming, API patterns) as guardrails on agent-written code.',
      },
    ],
  },
  {
    title: 'Software Engineer Intern',
    company: 'VoxturrLabs',
    period: 'Feb 2024 — Aug 2024',
    entries: [
      {
        label: 'Almonds · Knowledge center and blog',
        summary:
          'Built a knowledge center and blog platform with reusable React components, cutting duplicate code by about 30%. Server-side API integration for secure data fetching; reCAPTCHA v3 and Next.js revalidation for spam control.',
      },
    ],
  },
];

export const projects: Project[] = [
  {
    name: 'DocFlow',
    tagline: 'AI Invoice Intake & Approval API',
    icon: 'cpu',
    description:
      'Upload an invoice and an LLM extracts its fields with structured outputs. Each value is checked against the document before people approve it in stages, with signed webhooks and an audit log. An MCP server lets AI agents work through the same authenticated API, so role checks and the audit log apply to them too. Deployed on AWS with Terraform and GitHub Actions OIDC.',
    highlights: [
      'Held-out eval on synthetic invoices: 100% field accuracy and every planted error caught, at about $0.0007 and 10 s p50 per invoice. The cheapest model matched ones 7–16× pricier.',
      '768 tests, including the MCP server.',
    ],
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'Celery', 'Redis', 'OpenAI', 'Docker', 'AWS', 'Terraform', 'MCP'],
    links: [
      { label: 'Source', href: 'https://github.com/prabal-goyal/docflow' },
      { label: 'API docs', href: 'https://35-154-192-199.sslip.io/docs' },
    ],
  },
  {
    name: 'AgentMesh',
    tagline: 'Visual Multi-Agent Workflow Builder',
    icon: 'terminal',
    description:
      'Visual canvas for building and executing multi-agent AI workflows. A natural-language planner generates a node graph — Research, Writer, Critic and Router agents — that is validated and executed via topological sort with SSE streaming per token. Conditional branching prunes entire downstream branches at runtime; Research nodes call Tavily mid-stream before resuming generation.',
    stack: ['React', 'TypeScript', 'OpenAI', 'Tavily', 'Zustand', 'React Flow', 'Express', 'PostgreSQL', 'SSE'],
    links: [
      { label: 'Source', href: 'https://github.com/prabal-goyal/AgentMesh' },
      { label: 'Live', href: 'https://agent-mesh-frontend-six.vercel.app' },
    ],
  },
  {
    name: 'RAG Q&A',
    tagline: 'PDF Retrieval System',
    icon: 'cpu',
    description:
      'Ingestion pipeline: PDF parsing, 512-token chunking with 64-token overlap, OpenAI embeddings and pgvector storage. Hybrid vector and full-text search with Postgres row-level security, streaming source-cited answers. Feedback logging and retrieved chunks stored toward a repeatable eval harness for grounding accuracy.',
    stack: ['Next.js', 'OpenAI', 'pgvector', 'Supabase'],
    links: [
      { label: 'Source', href: 'https://github.com/prabal-goyal/scaffold' },
      { label: 'Live', href: 'https://scaffold-red.vercel.app' },
    ],
  },
  {
    name: 'Rogue Agent',
    tagline: 'AI Job Research Agent',
    icon: 'terminal',
    description:
      'Multi-step agentic tool-calling loop with Tavily web search and structured web content extraction. Produces schema-validated output — cover letter, company summary and interview questions. Server-side PDF parsing injects resume context for personalization. Streaming endpoints separate research from generation.',
    stack: ['Next.js', 'TypeScript', 'OpenAI', 'Vercel AI SDK', 'Tavily'],
    links: [
      { label: 'Source', href: 'https://github.com/prabal-goyal/RogueAgent' },
      { label: 'Live', href: 'https://rogue-agent-chi.vercel.app' },
    ],
  },
  {
    name: 'auto-server-client',
    tagline: 'Universal API Client',
    icon: 'package',
    description:
      'Open-source npm package providing a universal HTTP client for the Next.js App Router. Detects server vs. client environment and routes browser requests through a server-side proxy to keep auth tokens in HTTP-only cookies. Declarative route-level auth guards and end-to-end generic type safety.',
    stack: ['TypeScript', 'Next.js', 'React', 'npm'],
    links: [
      { label: 'Source', href: 'https://github.com/prabal-goyal/next-server-client' },
      { label: 'npm', href: 'https://www.npmjs.com/package/auto-server-client' },
    ],
  },
];

export const skillGroups: SkillGroup[] = [
  {
    label: 'AI / LLM',
    items: ['OpenAI API', 'Structured outputs', 'Vercel AI SDK', 'RAG', 'pgvector', 'Tool-calling agents', 'MCP', 'Evals', 'Claude Code', 'Cursor'],
  },
  {
    label: 'Frontend',
    items: ['React', 'Next.js', 'TypeScript', 'Tailwind', 'shadcn/ui', 'TanStack Query', 'React Hook Form', 'Zustand'],
  },
  {
    label: 'Backend / Data',
    items: ['Node.js', 'Express', 'Python', 'FastAPI', 'PostgreSQL', 'GraphQL', 'Apollo Client', 'REST', 'Celery', 'BullMQ', 'Redis'],
  },
  {
    label: 'Infra / Tooling',
    items: ['Docker', 'AWS', 'Terraform', 'GitHub Actions', 'Playwright', 'Vitest', 'Vercel', 'Figma'],
  },
];

export const education: Education = {
  degree: 'B.Tech, Electronics & Communication',
  school: 'Birla Institute of Technology, Mesra (Jaipur campus)',
  period: '2020 — 2024',
  detail: 'CGPA 8.15',
};
