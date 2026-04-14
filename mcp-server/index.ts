import express from "express";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

const API_BASE = "http://localhost:5000";

const server = new McpServer({
  name: "managing-intelligence-mcp",
  version: "1.0.0",
});

function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = {};
  const apiKey = process.env.MCP_API_KEY;
  if (apiKey) {
    headers["Authorization"] = `Bearer ${apiKey}`;
  }
  return headers;
}

async function apiGet(path: string): Promise<any> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }
  return res.json();
}

async function apiPost(path: string, body: any): Promise<any> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }
  return res.json();
}

async function apiPut(path: string, body: any): Promise<any> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }
  return res.json();
}

function textResult(data: any) {
  return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
}

function errorResult(message: string) {
  return { content: [{ type: "text" as const, text: JSON.stringify({ error: message }, null, 2) }] };
}

// ===== CONTENT TOOLS =====

server.registerTool(
  "list_pages",
  {
    description: "Returns list of all pages with path, name, and description",
    inputSchema: {
      environment: z.enum(["dev", "production"]).describe("Target environment"),
    },
    annotations: { readOnlyHint: true },
  },
  async ({ environment }) => {
    try {
      const result = await apiGet("/api/mcp/pages");
      return textResult({ environment, ...result });
    } catch (e: any) {
      return errorResult(e.message);
    }
  }
);

server.registerTool(
  "read_page",
  {
    description: "Returns full page content (title, sections, CTAs, etc.)",
    inputSchema: {
      environment: z.enum(["dev", "production"]).describe("Target environment"),
      page_slug: z.string().describe("The page slug to read"),
    },
    annotations: { readOnlyHint: true },
  },
  async ({ environment, page_slug }) => {
    try {
      const result = await apiGet(`/api/mcp/pages/${encodeURIComponent(page_slug)}`);
      return textResult({ environment, ...result });
    } catch (e: any) {
      return errorResult(e.message);
    }
  }
);

server.registerTool(
  "update_page_content",
  {
    description: "Updates a specific section of a page",
    inputSchema: {
      environment: z.enum(["dev", "production"]).describe("Target environment"),
      page_slug: z.string().describe("The page slug to update"),
      section: z.string().describe("The section identifier to update"),
      content: z.string().describe("The new content for the section"),
    },
    annotations: { readOnlyHint: false },
  },
  async ({ environment, page_slug, section, content }) => {
    try {
      if (environment === "production") {
        return textResult({
          warning: "Production edits require confirmation. Please confirm you want to update production content.",
          environment,
          page_slug,
          section,
          status: "blocked",
        });
      }
      const result = await apiPost(`/api/mcp/pages/${encodeURIComponent(page_slug)}`, { section, content });
      return textResult({ environment, ...result });
    } catch (e: any) {
      return errorResult(e.message);
    }
  }
);

// ===== CONTACTS TOOLS (Brevo) =====

server.registerTool(
  "list_contacts",
  {
    description: "List contacts from Brevo",
    inputSchema: {
      limit: z.number().default(50).describe("Number of contacts to return"),
      offset: z.number().default(0).describe("Offset for pagination"),
    },
    annotations: { readOnlyHint: true },
  },
  async ({ limit, offset }) => {
    try {
      const result = await apiGet(`/api/mcp/contacts?limit=${limit}&offset=${offset}`);
      return textResult(result);
    } catch (e: any) {
      return errorResult(e.message);
    }
  }
);

server.registerTool(
  "search_contacts",
  {
    description: "Search contacts by email",
    inputSchema: {
      email: z.string().describe("Email address to search for"),
    },
    annotations: { readOnlyHint: true },
  },
  async ({ email }) => {
    try {
      const result = await apiGet(`/api/mcp/contacts/search?email=${encodeURIComponent(email)}`);
      return textResult(result);
    } catch (e: any) {
      return errorResult(e.message);
    }
  }
);

server.registerTool(
  "create_contact",
  {
    description: "Create a new contact in Brevo",
    inputSchema: {
      email: z.string().email().describe("Contact email address"),
      firstName: z.string().optional().describe("Contact first name"),
      lastName: z.string().optional().describe("Contact last name"),
      company: z.string().optional().describe("Contact company"),
      tags: z.array(z.string()).describe("Tags to assign to the contact"),
    },
    annotations: { readOnlyHint: false },
  },
  async ({ email, firstName, lastName, company, tags }) => {
    try {
      const result = await apiPost("/api/mcp/contacts", { email, firstName, lastName, company, tags });
      return textResult(result);
    } catch (e: any) {
      return errorResult(e.message);
    }
  }
);

server.registerTool(
  "update_contact",
  {
    description: "Update an existing contact in Brevo",
    inputSchema: {
      email: z.string().email().describe("Contact email address to update"),
      attributes: z.record(z.any()).describe("Attributes to update"),
      tags: z.array(z.string()).optional().describe("Tags to assign to the contact"),
    },
    annotations: { readOnlyHint: false },
  },
  async ({ email, attributes, tags }) => {
    try {
      const result = await apiPut("/api/mcp/contacts", { email, attributes, tags });
      return textResult(result);
    } catch (e: any) {
      return errorResult(e.message);
    }
  }
);

// ===== CONFIG TOOLS =====

server.registerTool(
  "get_site_health",
  {
    description: "Check website health and status including server uptime and environment info",
    inputSchema: {
      environment: z.enum(["dev", "production"]).describe("Target environment"),
    },
    annotations: { readOnlyHint: true },
  },
  async ({ environment }) => {
    try {
      const result = await apiGet("/api/mcp/health");
      return textResult({ environment, ...result });
    } catch (e: any) {
      return errorResult(e.message);
    }
  }
);

server.registerTool(
  "get_config",
  {
    description: "Get current site configuration including configured integrations, features, and environment status",
    inputSchema: {
      environment: z.enum(["dev", "production"]).describe("Target environment"),
    },
    annotations: { readOnlyHint: true },
  },
  async ({ environment }) => {
    try {
      const result = await apiGet("/api/mcp/config");
      return textResult({ environment, ...result });
    } catch (e: any) {
      return errorResult(e.message);
    }
  }
);

// ===== VOICE TOOLS =====

server.registerTool(
  "get_voice_status",
  {
    description: "Check Twilio/Retell voice configuration status including SIP URI and Twilio configured status",
    inputSchema: {},
    annotations: { readOnlyHint: true },
  },
  async () => {
    try {
      const result = await apiGet("/api/twilio/health");
      return textResult(result);
    } catch (e: any) {
      return errorResult(e.message);
    }
  }
);

server.registerTool(
  "get_call_logs",
  {
    description: "Retrieve recent call log entries from server logs",
    inputSchema: {
      limit: z.number().default(20).describe("Number of recent log entries to return"),
    },
    annotations: { readOnlyHint: true },
  },
  async ({ limit }) => {
    try {
      const result = await apiGet(`/api/mcp/voice/logs?limit=${limit}`);
      return textResult(result);
    } catch (e: any) {
      return errorResult(e.message);
    }
  }
);

server.registerTool(
  "update_sip_config",
  {
    description: "Update the Retell SIP URI configuration",
    inputSchema: {
      environment: z.enum(["dev", "production"]).describe("Target environment"),
      sip_uri: z.string().describe("The new SIP URI to configure"),
    },
    annotations: { readOnlyHint: false },
  },
  async ({ environment, sip_uri }) => {
    try {
      if (environment === "production") {
        return textResult({
          warning: "Production SIP configuration changes require confirmation. Please confirm you want to update production voice settings.",
          environment,
          sip_uri,
          status: "blocked",
        });
      }
      const result = await apiPost("/api/mcp/voice/sip", { sip_uri });
      return textResult({ environment, ...result });
    } catch (e: any) {
      return errorResult(e.message);
    }
  }
);

// ===== EXPRESS SERVER SETUP =====

const app = express();
app.use(express.json());

app.use("/mcp", (req, res, next) => {
  const apiKey = process.env.MCP_API_KEY;
  if (apiKey) {
    const auth = req.headers.authorization;
    if (!auth || auth !== `Bearer ${apiKey}`) {
      return res.status(401).json({ error: "Unauthorized" });
    }
  }
  next();
});

app.get("/", (_req, res) => {
  res.type("text/plain").send(
    "Managing-Intelligence MCP Server\n" +
    "================================\n\n" +
    "This is an MCP (Model Context Protocol) server that exposes tools for managing\n" +
    "the Managing-Intelligence website. It allows AI agents to:\n\n" +
    "  - Read and edit website page content\n" +
    "  - Manage Brevo contacts (list, search, create, update)\n" +
    "  - Check site health and configuration\n" +
    "  - Manage Twilio/Retell voice setup\n\n" +
    "Connect via POST /mcp using the MCP Streamable HTTP transport.\n" +
    "Authentication: Bearer token via MCP_API_KEY environment variable.\n"
  );
});

app.post("/mcp", async (req, res) => {
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  res.on("close", () => transport.close());
  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
});

const MCP_PORT = parseInt(process.env.MCP_PORT || "3001", 10);
app.listen(MCP_PORT, "0.0.0.0", () => {
  console.log(`MCP Server running on http://0.0.0.0:${MCP_PORT}`);
  console.log(`MCP endpoint: POST http://0.0.0.0:${MCP_PORT}/mcp`);
  console.log(`API key auth: ${process.env.MCP_API_KEY ? "enabled" : "disabled (no MCP_API_KEY set)"}`);
});
