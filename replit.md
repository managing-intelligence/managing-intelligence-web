# Managing-Intelligence

## Overview

Managing-Intelligence is a full-stack web application that provides "Operational Intelligence for AI Agents." It's a marketing/product site that explains a framework for managing AI agents through Skills, KPIs, Drift Detection, Oversight, and Versioning. The project also includes a standalone telephony webhook service for routing Twilio calls to Retell AI, and an MCP (Model Context Protocol) server for agent tooling.

The application is currently in a pre-launch/early-access phase with waitlist signups, newsletter subscriptions, and starter kit request flows all powered by Brevo (email marketing platform).

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend (React SPA)
- **Framework:** React with TypeScript, using Vite as the build tool
- **Routing:** Wouter (lightweight client-side router) with 5 pages: Home (includes about + contact form), Problem, Framework (operating model + how it works), Use Cases, Learn
- **Styling:** Tailwind CSS v4 with shadcn/ui component library (new-york style). Custom design tokens use purple/pink/orange gradient theme with Space Grotesk (display) and Inter (body) fonts
- **State Management:** TanStack React Query for server state
- **UI Components:** Full shadcn/ui component library installed under `client/src/components/ui/`
- **Analytics:** Custom analytics module (`client/src/lib/analytics.ts`) with hooks for Plausible and PostHog (optional, fires console logs in dev)
- **Path aliases:** `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend (Express API)
- **Framework:** Express.js with TypeScript, running on Node.js
- **Entry point:** `server/index.ts` creates HTTP server, registers routes, serves static files in production or sets up Vite dev middleware in development
- **API Routes:** Defined in `server/routes.ts`
  - `POST /api/subscribe` — Brevo email subscription endpoint
  - `GET /api/pages/:slug` — Public endpoint for frontend to fetch page content from database (no auth required)
  - `POST /api/twilio/voice` — Twilio voice webhook, returns TwiML to route calls to Retell via SIP
  - `POST /api/twilio/status` — Twilio call status updates
  - `GET /api/twilio/health` — Twilio/Retell health check
  - `GET /api/mcp/pages` — List all website pages (MCP, auth-protected)
  - `GET /api/mcp/pages/:slug` — Get detailed page content (MCP, auth-protected)
  - `POST /api/mcp/pages/:slug` — Update page content in database with JSON merge support (MCP, auth-protected)
  - `GET /api/mcp/contacts` — List Brevo contacts (MCP, auth-protected)
  - `GET /api/mcp/contacts/search` — Search contact by email (MCP, auth-protected)
  - `POST /api/mcp/contacts` — Create contact in Brevo (MCP, auth-protected)
  - `PUT /api/mcp/contacts` — Update contact in Brevo (MCP, auth-protected)
  - `GET /api/mcp/health` — Site health check (MCP, auth-protected)
  - `GET /api/mcp/config` — Site configuration (MCP, auth-protected)
  - `POST /api/mcp/voice/sip` — Update SIP URI placeholder (MCP, auth-protected)
  - `GET /api/mcp/voice/logs` — Call logs info (MCP, auth-protected)
- **MCP Auth:** All `/api/mcp/*` routes are protected by `mcpAuthMiddleware` which requires `MCP_API_KEY` Bearer token or localhost-only access
- **Storage:** PostgreSQL database via Drizzle ORM for page content (`pages` table with JSONB). In-memory storage (`MemStorage` class) for users.
  - `server/db.ts` — Database connection module using `pg` Pool and Drizzle ORM
- **Build process:** Custom build script (`script/build.ts`) uses esbuild for server and Vite for client. Outputs to `dist/`

### Database
- **ORM:** Drizzle ORM configured for PostgreSQL (`drizzle.config.ts`)
- **Schema:** Defined in `shared/schema.ts`
  - `users` table: id, username, password (in-memory storage still used)
  - `pages` table: slug (PK), name, path, description, content (JSONB), updatedAt
- **Migrations:** Output to `./migrations` directory
- **Push command:** `npm run db:push` to sync schema
- **Seed command:** `npx tsx server/seed.ts` — force-populates pages table with all pages of content (idempotent)
- **Auto-seed on startup:** `server/index.ts` calls `ensureSeedData()` from `server/seed.ts` before starting routes. If the `pages` table is empty (e.g., fresh production database), it seeds default content automatically. If pages already exist, it skips seeding to preserve MCP-edited content.
- **Dynamic Content Architecture:** All page content is stored in the `pages` table as JSONB. The frontend fetches content via `GET /api/pages/:slug` (public, no auth). MCP agents can edit content via `POST /api/mcp/pages/:slug` (auth-protected). Changes are reflected on the live site immediately without redeployment.

### Voice Webhook Service (`voice-webhook/`)
- A standalone Express service for routing Twilio calls to Retell AI via SIP
- Separate from the main app, has its own `package.json` and `tsconfig.json`
- Endpoints: `POST /twilio/voice` (returns TwiML), `POST /twilio/status` (logs call status), `GET /health`, `GET /`
- Security: Optional Twilio signature validation and Account SID allowlisting
- Stateless, no database needed
- Run with `npm run dev` from the `voice-webhook/` directory
- Note: Twilio webhook routes are ALSO integrated directly into the main server at `/api/twilio/voice` and `/api/twilio/status`

### MCP Server (Mounted on Main Server)
- Model Context Protocol server for AI agent tooling
- Uses `@modelcontextprotocol/sdk` with Streamable HTTP transport
- **Mounted directly on the main Express app** at `/mcp` (same port as frontend, port 5000)
- Implementation: `server/mcp.ts` exports `mountMcpEndpoint()`, called from `server/index.ts`
- Legacy standalone server still exists at `mcp-server/index.ts` (port 3001) but is not used in production
- **Endpoint:** `POST /mcp` (Streamable HTTP MCP transport)
- **Auth:** Bearer token via `MCP_API_KEY` env var
- **12 tools across 4 categories:**
  - Content: `list_pages`, `read_page`, `update_page_content`
  - Contacts: `list_contacts`, `search_contacts`, `create_contact`, `update_contact`
  - Config: `get_site_health`, `get_config`
  - Voice: `get_voice_status`, `get_call_logs`, `update_sip_config`
- Dev/production environment scoping: write operations block production changes
- **Connection docs:** See `docs/MCP-CONNECTION-GUIDE.md` for full setup instructions

### Key Design Decisions

1. **Monorepo with shared code:** The `shared/` directory contains schema definitions used by both frontend and backend, ensuring type safety across the stack
2. **Database-driven content (CMS):** All page content is stored in PostgreSQL as JSONB and fetched dynamically by the frontend. MCP agents can edit the live site in real-time without redeployment. Users table still uses in-memory storage.
3. **Brevo for email:** All lead capture (newsletter, waitlist, starter kit, contact form) flows through Brevo's API with tags and custom fields for segmentation
4. **Twilio routes in main server:** Voice webhooks are integrated into the main Express server at `/api/twilio/*` for single-deployment simplicity
5. **MCP server separation:** The MCP server runs as a separate process to avoid coupling agent tooling with the web server
6. **MCP auth chain:** MCP_API_KEY secures both the MCP server endpoint AND the main server's `/api/mcp/*` routes, creating end-to-end authentication
7. **MCP mounted on main server:** The MCP endpoint is mounted at `/mcp` on the main Express app so it's accessible through the single published port. Legacy standalone server at `mcp-server/index.ts` still exists but is unused.

## External Dependencies

- **PostgreSQL:** Database (configured via `DATABASE_URL` env var, uses Drizzle ORM)
- **Brevo (formerly Sendinblue):** Email marketing platform for contact management and email subscriptions (`BREVO_API_KEY` env var)
- **Twilio:** Telephony webhooks for voice calls (`TWILIO_AUTH_TOKEN`, `TWILIO_ACCOUNT_SID` env vars)
- **Retell AI:** AI voice agent platform, calls routed via SIP (`RETELL_SIP_URI` env var, defaults to `sip:sip.retellai.com`)
- **MCP SDK:** `@modelcontextprotocol/sdk` for Model Context Protocol server
- **Google Fonts:** Space Grotesk and Inter loaded from Google Fonts CDN
- **Optional Analytics:** Plausible and/or PostHog (client-side, not required)

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `BREVO_API_KEY` | Yes | Brevo API key for contact management |
| `TWILIO_AUTH_TOKEN` | No | For Twilio signature validation |
| `TWILIO_ACCOUNT_SID` | No | For Twilio account validation |
| `RETELL_SIP_URI` | No | Retell SIP URI (default: sip:sip.retellai.com) |
| `MCP_API_KEY` | No | API key for MCP server and /api/mcp/* auth |
| `MCP_PORT` | No | Port for MCP server (default: 3001) |
| `DATABASE_URL` | No | PostgreSQL connection string |
