import { db } from "./db";
import { pages } from "@shared/schema";
import { sql } from "drizzle-orm";

export const seedData = [
  {
    slug: "home",
    name: "Home",
    path: "/",
    description: "Hero, badges, Coming Soon banner, CTAs",
    content: {
      title: "Operational Intelligence for AI Agents",
      subtitle: "Managing-Intelligence",
      description: "Agents don't need more intelligence—they need operations. Define skills, enforce authority, measure outcomes, and improve safely with version control.",
      badges: ["Skills", "KPIs", "Drift", "Oversight", "Versioning"],
      ctas: ["Learn the Framework", "Get Early Access", "Contact Us"],
      sections: [
        { name: "Hero", heading: "Operational Intelligence for AI Agents" },
        { name: "Preview Cards", cards: [
          { title: "Define Skills", description: "Not just prompts—enforceable Skill Contracts with clear inputs, outputs, and boundaries." },
          { title: "Measure Everything", description: "KPIs, acceptance tests, and rubrics to know if your agent is actually performing." },
          { title: "Improve Safely", description: "Drift detection, versioned upgrades, and regression checks—never break what works." }
        ]},
        { name: "Newsletter" }
      ]
    }
  },
  {
    slug: "problem",
    name: "Problem",
    path: "/problem",
    description: "The 4 core problems with AI agents",
    content: {
      title: "Why AI Agents Fail",
      subtitle: "The Challenge",
      description: "Intelligence isn't the bottleneck. Operations is. Here's what's actually breaking your AI agents.",
      problems: [
        { title: "Scattered Documentation", description: "SOPs live in Google Docs, prompts in Notion, examples in Slack threads. No single source of truth for what an agent should know or do." },
        { title: "Brittle Prompts", description: "One small change breaks everything. No way to test before deploying. \"It worked yesterday\" becomes your daily mantra." },
        { title: "Unclear Authority", description: "When should the agent act vs. escalate? What's it allowed to do? These rules live in people's heads, not in code." },
        { title: "No Measurement Loop", description: "Is the agent improving? Getting worse? Drifting from what it should do? Without metrics, you're flying blind." }
      ],
      ctas: ["See the Solution"]
    }
  },
  {
    slug: "operating-model",
    name: "Operating Model",
    path: "/operating-model",
    description: "The 5-layer framework",
    content: {
      title: "The 5-Layer Operating Model",
      subtitle: "The Framework",
      description: "A systematic approach to agent operations. Each layer builds on the previous, creating a complete system for managing AI agents.",
      layers: [
        { title: "Knowledge", subtitle: "The Foundation", description: "Approved SOPs, playbooks, and examples. Everything the agent needs to know—versioned and validated.", items: ["Standard Operating Procedures", "Approved Playbooks", "Validated Examples", "Context Packs"] },
        { title: "Skills", subtitle: "Enforceable Contracts", description: "Not just prompts—Skill Contracts with defined inputs, outputs, quality criteria, and test cases.", items: ["Skill Contract Definitions", "Input/Output Schemas", "Quality Criteria", "Automated Test Cases"] },
        { title: "Authority", subtitle: "Guardrails & Boundaries", description: "What the agent is allowed to do, when it must stop, and when to escalate to humans.", items: ["Action Permissions", "Stop Conditions", "Escalation Rules", "Human-in-the-Loop Triggers"] },
        { title: "Measurement", subtitle: "Know What's Working", description: "KPIs, acceptance tests, and rubrics. Objective measurement of agent performance.", items: ["Key Performance Indicators", "Acceptance Test Suites", "Evaluation Rubrics", "Quality Scorecards"] },
        { title: "Improvement", subtitle: "Safe Evolution", description: "Drift detection, versioned upgrades, and regression checks. Improve without breaking.", items: ["Drift Detection", "Version Control", "Regression Testing", "Safe Rollbacks"] }
      ],
      ctas: ["See How It Works"]
    }
  },
  {
    slug: "how-it-works",
    name: "How It Works",
    path: "/how-it-works",
    description: "The 5-step improvement loop",
    content: {
      title: "The 5-Step Improvement Loop",
      subtitle: "The Process",
      description: "A continuous cycle that takes your agents from unpredictable to reliable. Each iteration makes them better.",
      steps: [
        { number: 1, title: "Define a Skill", subtitle: "Skill Contract", description: "Create an enforceable Skill Contract that specifies exactly what the agent should do, including inputs, outputs, quality criteria, and edge cases.", details: ["Define clear input schemas", "Specify expected outputs", "Set quality thresholds", "Document edge cases"] },
        { number: 2, title: "Attach Knowledge", subtitle: "Context Pack", description: "Bundle approved SOPs, examples, and reference materials into a Context Pack. This is everything the agent needs to execute the skill correctly.", details: ["Curate approved SOPs", "Add reference examples", "Include decision trees", "Version your knowledge"] },
        { number: 3, title: "Run the Job", subtitle: "Execute with Guardrails", description: "The agent executes the skill using the attached knowledge, operating within defined authority boundaries. Automatic escalation when needed.", details: ["Execute within permissions", "Apply stop conditions", "Trigger escalations", "Log all actions"] },
        { number: 4, title: "Measure Outcomes", subtitle: "KPIs + Tests", description: "Evaluate results against KPIs and run acceptance tests. Use rubrics to score quality. Know exactly how well the agent performed.", details: ["Track KPI metrics", "Run acceptance tests", "Score with rubrics", "Generate reports"] },
        { number: 5, title: "Improve Safely", subtitle: "Version + Regression", description: "Detect drift, make versioned changes, and run regression tests. Improve the agent without breaking what already works.", details: ["Detect performance drift", "Create new versions", "Run regression tests", "Safe rollbacks"] }
      ],
      ctas: ["See Use Cases"]
    }
  },
  {
    slug: "use-cases",
    name: "Use Cases",
    path: "/use-cases",
    description: "6+ real-world applications",
    content: {
      title: "Use Cases That Work",
      subtitle: "Real Applications",
      description: "From operations to engineering, here's how teams are using the Agent Operations System to get real results.",
      useCases: [
        { title: "SOP-Following Ops Assistant", description: "An agent that follows your standard operating procedures exactly. No improvisation, no guessing—just reliable execution of documented processes.", benefits: ["Consistent task execution", "Audit trail for compliance", "Easy to update procedures"] },
        { title: "Content Publishing with Approvals", description: "Draft content, route it for human approval, publish when signed off. The agent handles the workflow; humans make the final call.", benefits: ["Streamlined review process", "Human-in-the-loop checkpoints", "Version-controlled content"] },
        { title: "Customer Support with Policy Checks", description: "Handle customer inquiries while enforcing policy limits. The agent knows when to offer a refund vs. when to escalate to a manager.", benefits: ["Policy-compliant responses", "Automatic escalation rules", "Consistent customer experience"] },
        { title: "Sales Sequences with Guardrails", description: "Run personalized outreach sequences while staying within brand guidelines. Stop when a prospect says no; escalate hot leads immediately.", benefits: ["Brand-safe messaging", "Smart stop conditions", "Lead prioritization"] },
        { title: "Engineering Automation with Test Gates", description: "Automate code reviews, deployments, or documentation. Every action gated by tests; nothing ships without passing quality checks.", benefits: ["Automated quality gates", "Regression testing built-in", "Safe deployments"] },
        { title: "Compliance Workflows with Audit Logs", description: "Process documents, check for compliance issues, generate reports. Full audit trail for every decision the agent makes.", benefits: ["Complete audit trails", "Regulatory compliance", "Traceable decisions"] }
      ],
      ctas: ["Get Early Access"]
    }
  },
  {
    slug: "learn",
    name: "Learn",
    path: "/learn",
    description: "4+ mini lessons on core concepts",
    content: {
      title: "Learn the Framework",
      subtitle: "Knowledge Base",
      description: "Core concepts you need to understand before building with the Agent Operations System. Educational content delivered to your inbox.",
      lessons: [
        { title: "SOP vs Skill", description: "A Standard Operating Procedure tells you what to do. A Skill Contract makes it enforceable. Learn the difference and why it matters for reliable AI agents.", readTime: "5 min read", keyPoints: ["SOPs are documentation; Skills are contracts", "Skills include test cases and quality criteria", "Enforceable means measurable and versioned"] },
        { title: "What Drift Means", description: "Drift is when your agent slowly stops doing what it should. It's subtle, dangerous, and happens to every AI system. Here's how to detect and prevent it.", readTime: "7 min read", keyPoints: ["Drift happens without obvious errors", "Without measurement, you won't notice it", "Regular regression tests catch drift early"] },
        { title: "KPIs for Agents", description: "You can't improve what you don't measure. Learn which KPIs actually matter for AI agents and how to track them without drowning in data.", readTime: "6 min read", keyPoints: ["Task completion rate vs quality score", "Escalation frequency as a health metric", "Time-to-resolution for efficiency"] },
        { title: "Human Oversight", description: "AI doesn't replace humans—it changes what they do. Learn how to design effective human-in-the-loop patterns that add value without adding bottlenecks.", readTime: "8 min read", keyPoints: ["When to require human approval", "Designing effective escalation triggers", "Balancing automation with control"] }
      ],
      ctas: ["View Use Cases"]
    }
  },
  {
    slug: "about",
    name: "About",
    path: "/about",
    description: "Philosophy, principles, Replit mention",
    content: {
      title: "About Managing-Intelligence",
      subtitle: "Our Philosophy",
      description: "We believe AI agents fail not because of intelligence, but because of operations. We're here to fix that.",
      coreInsight: "Manufacturing had a quality revolution in the 1980s. Software had DevOps in the 2000s. Now it's time for AI agents to get their operations discipline.",
      principles: [
        { title: "Lean/Six Sigma for Agents", description: "The same principles that revolutionized manufacturing apply to AI agents. Reduce waste, minimize variation, and continuously improve." },
        { title: "Measurable Improvements", description: "Every change is measurable. Every improvement is quantified. No more \"it seems to work better\"—you'll know for sure." },
        { title: "Versioned & Auditable", description: "Full version control for agent behavior. Complete audit trails. Roll back any change. Never lose work." },
        { title: "Model-Agnostic", description: "Works with any LLM—GPT-4, Claude, Llama, or whatever comes next. The operations layer is independent of the intelligence layer." }
      ],
      values: [
        "Agents don't need more intelligence; they need operations",
        "If you can't measure it, you can't improve it",
        "Humans in the loop, not out of it",
        "Fail safely, improve continuously"
      ],
      ctas: ["Get Early Access"],
      replitMention: "Built and Hosted on Replit"
    }
  },
  {
    slug: "contact",
    name: "Contact",
    path: "/contact",
    description: "Contact form with guided prompts",
    content: {
      title: "Contact Us",
      subtitle: "Get in Touch",
      description: "Interested in early access? Tell us about your use case and we'll prioritize your invite.",
      formFields: ["name", "email", "company", "workflow", "kpis", "failureMode", "message"],
      guidedPrompts: {
        workflow: "1 workflow you want to automate",
        kpis: "3 KPIs to measure success",
        failureMode: "Biggest failure mode with AI agents"
      },
      ctas: ["Request Early Access"]
    }
  },
  {
    slug: "docs",
    name: "Docs/QA",
    path: "/docs",
    description: "Sitemap, design tokens, QA",
    content: {
      title: "Docs & QA",
      subtitle: "Documentation",
      description: "Site structure, design tokens, integrations, and quality assurance checklist.",
      sitemap: [
        { path: "/", name: "Home", description: "Hero, badges, Coming Soon banner, CTAs" },
        { path: "/problem", name: "Problem", description: "The 4 core problems with AI agents" },
        { path: "/operating-model", name: "Operating Model", description: "The 5-layer framework" },
        { path: "/how-it-works", name: "How It Works", description: "The 5-step improvement loop" },
        { path: "/use-cases", name: "Use Cases", description: "6+ real-world applications" },
        { path: "/learn", name: "Learn", description: "4+ mini lessons on core concepts" },
        { path: "/about", name: "About", description: "Philosophy, principles, Replit mention" },
        { path: "/contact", name: "Contact", description: "Contact form with guided prompts" },
        { path: "/docs", name: "Docs/QA", description: "This page - sitemap, tokens, QA" }
      ],
      designTokens: [
        { name: "Primary", value: "hsl(262, 83%, 58%)", description: "Purple - main brand color" },
        { name: "Secondary", value: "hsl(180, 70%, 45%)", description: "Cyan - accent color" },
        { name: "Accent", value: "hsl(330, 85%, 60%)", description: "Pink - highlight color" },
        { name: "Gradient", value: "purple → pink → orange", description: "Main gradient" }
      ],
      brevoIntegration: {
        tags: ["newsletter", "starter-kit", "framework-interest", "product-waitlist", "contact-form"],
        customFields: ["WORKFLOW", "KPIS", "FAILURE_MODE", "SOURCE", "FIRSTNAME", "LASTNAME", "COMPANY", "MESSAGE"]
      },
      qaChecklist: [
        "All 9 pages present and navigable",
        "Final copy included (no lorem ipsum)",
        "Required terms: Skills, KPIs, Drift, Oversight, Versioning, SOP, Skill Contract, Context Pack, Human-in-the-Loop",
        "6+ use cases with descriptions",
        "4+ learn cards with key points",
        "Coming Soon banner visible on Home",
        "Mobile responsive design",
        "Proper heading hierarchy",
        "All buttons and links labeled",
        "Readable contrast (WCAG AA)",
        "No paid/copyrighted assets",
        "Newsletter capture UI present",
        "Starter Kit CTA repeated sitewide",
        "Contact form includes workflow/KPI/failure prompts",
        "Built on Replit mention in About page",
        "Brevo-ready form payloads with tags",
        "Analytics hooks for page views and CTA clicks",
        "Early-access/waitlist messaging"
      ]
    }
  }
];

export async function ensureSeedData() {
  const existing = await db.select({ slug: pages.slug }).from(pages);
  if (existing.length > 0) {
    console.log(`Database already has ${existing.length} pages, skipping seed.`);
    return;
  }

  console.log("No pages found in database, seeding default content...");
  for (const page of seedData) {
    await db
      .insert(pages)
      .values(page)
      .onConflictDoUpdate({
        target: pages.slug,
        set: {
          name: sql`excluded.name`,
          path: sql`excluded.path`,
          description: sql`excluded.description`,
          content: sql`excluded.content`,
          updatedAt: sql`now()`,
        },
      });
  }
  console.log(`Seeded ${seedData.length} pages successfully.`);
}

async function seed() {
  console.log("Starting seed (force mode)...");

  for (const page of seedData) {
    console.log(`Upserting page: ${page.slug} (${page.name})`);
    await db
      .insert(pages)
      .values(page)
      .onConflictDoUpdate({
        target: pages.slug,
        set: {
          name: sql`excluded.name`,
          path: sql`excluded.path`,
          description: sql`excluded.description`,
          content: sql`excluded.content`,
          updatedAt: sql`now()`,
        },
      });
  }

  console.log(`Seeded ${seedData.length} pages successfully.`);
  process.exit(0);
}

const isDirectRun = process.argv[1]?.includes("seed");
if (isDirectRun) {
  seed().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
}
