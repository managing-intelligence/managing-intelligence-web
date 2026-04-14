# Managing-Intelligence MCP Connection Guide

## What This Does

The Managing-Intelligence MCP server lets AI agents manage your website in real-time:

- **Read and edit page content** — change headlines, descriptions, CTAs, and section text on the live site without redeploying
- **Manage contacts** — list, search, create, and update contacts in your Brevo email marketing account
- **Monitor site health** — check server status, configured integrations, and environment info
- **Voice configuration** — check Twilio/Retell voice setup and update SIP settings

---

## Connection Methods

There are two ways to connect to the MCP server:

### Option A: MCP Protocol (Recommended for AI Agents)

Use this when connecting an AI agent that supports the Model Context Protocol.

| Setting | Value |
|---------|-------|
| **Transport** | Streamable HTTP |
| **Endpoint** | `POST https://<your-app>.replit.app/mcp` |
| **Auth Header** | `Authorization: Bearer <MCP_API_KEY>` |
| **Content-Type** | `application/json` |

The MCP endpoint is mounted on the main server at `/mcp`. It exposes 12 tools that the AI agent can discover and call automatically.

### Option B: Direct REST API

Use this when connecting from any HTTP client (other servers, scripts, Postman, etc.).

| Setting | Value |
|---------|-------|
| **Base URL** | `https://<your-app>.replit.app` |
| **Auth Header** | `Authorization: Bearer <MCP_API_KEY>` |
| **Content-Type** | `application/json` |

All endpoints are under `/api/mcp/*` and require the Bearer token.

---

## Authentication

All MCP and `/api/mcp/*` endpoints require a Bearer token:

```
Authorization: Bearer <MCP_API_KEY>
```

The `MCP_API_KEY` is a shared secret set as an environment variable in the Managing-Intelligence project. The same key is used for both the MCP server and the REST API.

**Public endpoint (no auth required):**
- `GET /api/pages/:slug` — the frontend uses this to fetch page content. No auth needed.

---

## Available Tools (MCP Protocol)

When connecting via MCP, the server advertises these 12 tools:

### Content Tools

#### `list_pages`
Returns a list of all 9 website pages with their slug, path, name, and description.

**Input:**
```json
{
  "environment": "dev"
}
```

**Output:**
```json
{
  "environment": "dev",
  "pages": [
    { "slug": "home", "name": "Home", "path": "/", "description": "Hero, badges, Coming Soon banner, CTAs" },
    { "slug": "problem", "name": "Problem", "path": "/problem", "description": "The 4 core problems with AI agents" },
    { "slug": "operating-model", "name": "Operating Model", "path": "/operating-model", "description": "The 5-layer framework" },
    { "slug": "how-it-works", "name": "How It Works", "path": "/how-it-works", "description": "The 5-step improvement loop" },
    { "slug": "use-cases", "name": "Use Cases", "path": "/use-cases", "description": "6+ real-world applications" },
    { "slug": "learn", "name": "Learn", "path": "/learn", "description": "4+ mini lessons on core concepts" },
    { "slug": "about", "name": "About", "path": "/about", "description": "Philosophy, principles, Replit mention" },
    { "slug": "contact", "name": "Contact", "path": "/contact", "description": "Contact form with guided prompts" },
    { "slug": "docs", "name": "Docs/QA", "path": "/docs", "description": "Sitemap, design tokens, QA" }
  ]
}
```

#### `read_page`
Returns the full JSON content of a specific page.

**Input:**
```json
{
  "environment": "dev",
  "page_slug": "home"
}
```

**Output:** Full page content object (titles, descriptions, sections, CTAs, etc.)

#### `update_page_content`
Updates a specific section or field of a page. Changes are reflected on the live site immediately.

**Input:**
```json
{
  "environment": "dev",
  "page_slug": "home",
  "section": "description",
  "content": "Your new description text here"
}
```

**Note:** Setting `environment` to `"production"` blocks the update and returns a warning. Use `"dev"` for live edits.

### Contact Tools (Brevo)

#### `list_contacts`
Lists contacts from your Brevo account.

**Input:**
```json
{
  "limit": 50,
  "offset": 0
}
```

#### `search_contacts`
Searches for a contact by email address.

**Input:**
```json
{
  "email": "jane@example.com"
}
```

#### `create_contact`
Creates a new contact in Brevo with optional name, company, and tags.

**Input:**
```json
{
  "email": "jane@example.com",
  "firstName": "Jane",
  "lastName": "Smith",
  "company": "Acme Inc",
  "tags": ["newsletter", "framework-interest"]
}
```

**Available tags:** `newsletter`, `starter-kit`, `framework-interest`, `product-waitlist`, `contact-form`

#### `update_contact`
Updates an existing contact's attributes or tags.

**Input:**
```json
{
  "email": "jane@example.com",
  "attributes": {
    "COMPANY": "New Company Name",
    "WORKFLOW": "Customer support automation"
  }
}
```

**Available attribute fields:** `FIRSTNAME`, `LASTNAME`, `COMPANY`, `WORKFLOW`, `KPIS`, `FAILURE_MODE`, `MESSAGE`, `SOURCE`

### Config Tools

#### `get_site_health`
Returns server health status, uptime, and which integrations are configured.

**Input:**
```json
{
  "environment": "dev"
}
```

#### `get_config`
Returns current site configuration including integrations, page count, features, and environment.

**Input:**
```json
{
  "environment": "dev"
}
```

### Voice Tools

#### `get_voice_status`
Checks Twilio/Retell voice configuration (SIP URI, Twilio configured status).

**Input:** `{}` (no parameters)

#### `get_call_logs`
Returns information about where to find call logs.

**Input:**
```json
{
  "limit": 20
}
```

#### `update_sip_config`
Updates the Retell SIP URI for voice routing.

**Input:**
```json
{
  "environment": "dev",
  "sip_uri": "sip:new-uri@sip.retellai.com"
}
```

---

## REST API Reference

These are the direct HTTP endpoints (same functionality as MCP tools).

### Public Endpoints (No Auth)

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/pages/:slug` | Fetch page content by slug |

### Protected Endpoints (Require Bearer Token)

#### Content

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/mcp/pages` | List all pages |
| `GET` | `/api/mcp/pages/:slug` | Get page content |
| `POST` | `/api/mcp/pages/:slug` | Update page content |

#### Contacts (Brevo)

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/mcp/contacts` | List contacts (`?limit=50&offset=0`) |
| `GET` | `/api/mcp/contacts/search` | Search by email (`?email=...`) |
| `POST` | `/api/mcp/contacts` | Create contact |
| `PUT` | `/api/mcp/contacts` | Update contact |

#### Config & Health

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/mcp/health` | Server health check |
| `GET` | `/api/mcp/config` | Site configuration |

#### Voice

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/mcp/voice/sip` | Update SIP URI |
| `GET` | `/api/mcp/voice/logs` | Call log info |

---

## Content Update Examples

### Update a single field (section-level merge)

```bash
curl -X POST https://<your-app>.replit.app/api/mcp/pages/home \
  -H "Authorization: Bearer <MCP_API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
    "section": "description",
    "content": "New hero description text goes here."
  }'
```

This replaces only the `description` field in the home page content, leaving everything else untouched.

### Update multiple fields at once (content merge)

```bash
curl -X POST https://<your-app>.replit.app/api/mcp/pages/home \
  -H "Authorization: Bearer <MCP_API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
    "content": {
      "title": "New Page Title",
      "description": "New description text",
      "badges": ["Skills", "KPIs", "Drift", "Oversight", "Versioning", "New Badge"]
    }
  }'
```

This merges the provided fields into the existing content. Unmentioned fields are preserved.

### Read current content before editing

```bash
curl https://<your-app>.replit.app/api/mcp/pages/home \
  -H "Authorization: Bearer <MCP_API_KEY>"
```

---

## Page Content Structure

Each page stores its content as a JSON object. Here are the editable fields for each page:

### home
```json
{
  "title": "Operational Intelligence for AI Agents",
  "subtitle": "Managing-Intelligence",
  "description": "Agents don't need more intelligence...",
  "badges": ["Skills", "KPIs", "Drift", "Oversight", "Versioning"],
  "ctas": ["Learn the Framework", "Get Early Access", "Contact Us"],
  "sections": [
    { "name": "Hero", "heading": "..." },
    { "name": "Preview Cards", "cards": [
      { "title": "Define Skills", "description": "..." },
      { "title": "Measure Everything", "description": "..." },
      { "title": "Improve Safely", "description": "..." }
    ]},
    { "name": "Newsletter" }
  ]
}
```

### problem
```json
{
  "title": "Why AI Agents Fail",
  "subtitle": "The Challenge",
  "description": "Intelligence isn't the bottleneck...",
  "problems": [
    { "title": "Scattered Documentation", "description": "..." },
    { "title": "Brittle Prompts", "description": "..." },
    { "title": "Unclear Authority", "description": "..." },
    { "title": "No Measurement Loop", "description": "..." }
  ],
  "ctas": ["See the Solution"]
}
```

### operating-model
```json
{
  "title": "The 5-Layer Operating Model",
  "subtitle": "The Framework",
  "description": "...",
  "layers": [
    { "title": "Knowledge", "subtitle": "The Foundation", "description": "...", "items": ["...", "..."] },
    { "title": "Skills", "subtitle": "Enforceable Contracts", "description": "...", "items": ["..."] },
    { "title": "Authority", "subtitle": "Guardrails & Boundaries", "description": "...", "items": ["..."] },
    { "title": "Measurement", "subtitle": "Know What's Working", "description": "...", "items": ["..."] },
    { "title": "Improvement", "subtitle": "Safe Evolution", "description": "...", "items": ["..."] }
  ],
  "ctas": ["See How It Works"]
}
```

### how-it-works
```json
{
  "title": "The 5-Step Improvement Loop",
  "subtitle": "The Process",
  "description": "...",
  "steps": [
    { "number": 1, "title": "Define a Skill", "subtitle": "Skill Contract", "description": "...", "details": ["..."] },
    { "number": 2, "title": "Attach Knowledge", "subtitle": "Context Pack", "description": "...", "details": ["..."] },
    { "number": 3, "title": "Run the Job", "subtitle": "Execute with Guardrails", "description": "...", "details": ["..."] },
    { "number": 4, "title": "Measure Outcomes", "subtitle": "KPIs + Tests", "description": "...", "details": ["..."] },
    { "number": 5, "title": "Improve Safely", "subtitle": "Version + Regression", "description": "...", "details": ["..."] }
  ],
  "ctas": ["See Use Cases"]
}
```

### use-cases
```json
{
  "title": "Use Cases That Work",
  "subtitle": "Real Applications",
  "description": "...",
  "useCases": [
    { "title": "SOP-Following Ops Assistant", "description": "...", "benefits": ["...", "..."] },
    { "title": "Content Publishing with Approvals", "description": "...", "benefits": ["..."] },
    { "title": "Customer Support with Policy Checks", "description": "...", "benefits": ["..."] },
    { "title": "Sales Sequences with Guardrails", "description": "...", "benefits": ["..."] },
    { "title": "Engineering Automation with Test Gates", "description": "...", "benefits": ["..."] },
    { "title": "Compliance Workflows with Audit Logs", "description": "...", "benefits": ["..."] }
  ],
  "ctas": ["Get Early Access"]
}
```

### learn
```json
{
  "title": "Learn the Framework",
  "subtitle": "Knowledge Base",
  "description": "...",
  "lessons": [
    { "title": "SOP vs Skill", "description": "...", "readTime": "5 min read", "keyPoints": ["..."] },
    { "title": "What Drift Means", "description": "...", "readTime": "7 min read", "keyPoints": ["..."] },
    { "title": "KPIs for Agents", "description": "...", "readTime": "6 min read", "keyPoints": ["..."] },
    { "title": "Human Oversight", "description": "...", "readTime": "8 min read", "keyPoints": ["..."] }
  ],
  "ctas": ["View Use Cases"]
}
```

### about
```json
{
  "title": "About Managing-Intelligence",
  "subtitle": "Our Philosophy",
  "description": "...",
  "coreInsight": "Manufacturing had a quality revolution in the 1980s...",
  "principles": [
    { "title": "Lean/Six Sigma for Agents", "description": "..." },
    { "title": "Measurable Improvements", "description": "..." },
    { "title": "Versioned & Auditable", "description": "..." },
    { "title": "Model-Agnostic", "description": "..." }
  ],
  "values": ["Agents don't need more intelligence...", "..."],
  "ctas": ["Get Early Access"],
  "replitMention": "Built and Hosted on Replit"
}
```

### contact
```json
{
  "title": "Contact Us",
  "subtitle": "Get in Touch",
  "description": "...",
  "formFields": ["name", "email", "company", "workflow", "kpis", "failureMode", "message"],
  "guidedPrompts": {
    "workflow": "1 workflow you want to automate",
    "kpis": "3 KPIs to measure success",
    "failureMode": "Biggest failure mode with AI agents"
  },
  "ctas": ["Request Early Access"]
}
```

### docs
```json
{
  "title": "Docs & QA",
  "subtitle": "Documentation",
  "description": "...",
  "sitemap": [{ "path": "/", "name": "Home", "description": "..." }, "..."],
  "designTokens": [{ "name": "Primary", "value": "hsl(262, 83%, 58%)", "description": "..." }, "..."],
  "brevoIntegration": { "tags": ["..."], "customFields": ["..."] },
  "qaChecklist": ["All 9 pages present and navigable", "..."]
}
```

---

## How Live Editing Works

1. **Content is stored in PostgreSQL** — each page has a `slug` (primary key) and a `content` column (JSONB)
2. **Frontend fetches content on page load** — via `GET /api/pages/:slug` (public, cached for 5 minutes by the browser)
3. **MCP agent updates content** — via `POST /api/mcp/pages/:slug` (auth-protected, writes directly to database)
4. **Changes appear on the live site** — within 5 minutes (cache expiry) or immediately for new visitors

### What Can Be Edited Live (No Republish)
- Page titles, subtitles, descriptions
- Section headings and body text
- List items (problems, layers, steps, use cases, lessons, principles, values)
- CTA button labels
- Badge labels
- Guided prompt text on the contact form

### What Requires Republishing
- Adding new pages or routes
- Changing page layout or design (CSS, component structure)
- Adding new features or functionality
- Changing icons, colors, or visual elements

---

## Quick Start: Connecting From Another Replit Project

1. Set the `MCP_API_KEY` environment variable in your other project to the same value used here

2. If using MCP protocol, configure your MCP client:
   ```json
   {
     "mcpServers": {
       "managing-intelligence": {
         "transport": "streamable-http",
         "url": "https://<your-app>.replit.app/mcp",
         "headers": {
           "Authorization": "Bearer <MCP_API_KEY>"
         }
       }
     }
   }
   ```

3. If using REST API directly, make HTTP requests:
   ```javascript
   const response = await fetch('https://<your-app>.replit.app/api/mcp/pages/home', {
     headers: {
       'Authorization': 'Bearer ' + process.env.MCP_API_KEY
     }
   });
   const content = await response.json();
   ```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `401 Unauthorized` | Check that `MCP_API_KEY` matches in both projects |
| `404 Page not found` | Verify the slug is valid (use `list_pages` to see all slugs) |
| Content not updating on site | Browser caches content for 5 minutes. Hard refresh or wait. |
| MCP server not responding | The MCP endpoint is at `/mcp` on the main server — ensure the app is running |
| `BREVO_API_KEY not configured` | Set the `BREVO_API_KEY` secret for contact management features |
