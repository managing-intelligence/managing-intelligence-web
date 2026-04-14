import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import crypto from "crypto";
import { db } from "./db";
import { pages } from "@shared/schema";
import { eq } from "drizzle-orm";

const brevoContactSchema = z.object({
  email: z.string().email(),
  attributes: z.object({
    FIRSTNAME: z.string().optional(),
    LASTNAME: z.string().optional(),
    COMPANY: z.string().optional(),
    WORKFLOW: z.string().optional(),
    KPIS: z.string().optional(),
    FAILURE_MODE: z.string().optional(),
    MESSAGE: z.string().optional(),
    SOURCE: z.string().optional(),
  }).optional(),
  tags: z.array(z.string()),
  listIds: z.array(z.number()).optional(),
  updateEnabled: z.boolean().optional(),
});

const RETELL_SIP_URI = process.env.RETELL_SIP_URI || "sip:sip.retellai.com";
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;

function log(level: string, message: string, data?: Record<string, any>) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [${level.toUpperCase()}] ${message}`, data ? JSON.stringify(data) : "");
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ===== BREVO EMAIL SUBSCRIPTION =====
  app.post("/api/subscribe", async (req, res) => {
    try {
      const payload = brevoContactSchema.parse(req.body);
      const apiKey = process.env.BREVO_API_KEY;

      if (!apiKey) {
        console.error("BREVO_API_KEY not set");
        return res.status(500).json({
          success: false,
          message: "Server configuration error. Please contact support.",
        });
      }

      const response = await fetch("https://api.brevo.com/v3/contacts", {
        method: "POST",
        headers: {
          "accept": "application/json",
          "content-type": "application/json",
          "api-key": apiKey,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        return res.json({
          success: true,
          message: "Successfully subscribed!",
          data,
        });
      } else if (response.status === 400) {
        const error = await response.json();
        
        if (error.code === "duplicate_parameter") {
          const updateResponse = await fetch(`https://api.brevo.com/v3/contacts/${encodeURIComponent(payload.email)}`, {
            method: "PUT",
            headers: {
              "accept": "application/json",
              "content-type": "application/json",
              "api-key": apiKey,
            },
            body: JSON.stringify({
              attributes: payload.attributes,
              listIds: payload.listIds,
            }),
          });

          if (updateResponse.ok) {
            if (payload.tags && payload.tags.length > 0) {
              await fetch(`https://api.brevo.com/v3/contacts/${encodeURIComponent(payload.email)}`, {
                method: "PUT",
                headers: {
                  "accept": "application/json",
                  "content-type": "application/json",
                  "api-key": apiKey,
                },
                body: JSON.stringify({
                  emailBlacklisted: false,
                  smsBlacklisted: false,
                }),
              });

              for (const tag of payload.tags) {
                await fetch(`https://api.brevo.com/v3/contacts/${encodeURIComponent(payload.email)}/tags`, {
                  method: "POST",
                  headers: {
                    "accept": "application/json",
                    "content-type": "application/json",
                    "api-key": apiKey,
                  },
                  body: JSON.stringify({ tags: [tag] }),
                });
              }
            }

            return res.json({
              success: true,
              message: "Contact updated successfully!",
            });
          }
        }

        return res.status(400).json({
          success: false,
          message: error.message || "Failed to subscribe",
        });
      } else {
        const errorText = await response.text();
        console.error("Brevo API error:", response.status, errorText);
        return res.status(response.status).json({
          success: false,
          message: "Failed to subscribe. Please try again.",
        });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Invalid request data",
          errors: error.errors,
        });
      }

      console.error("Subscribe error:", error);
      return res.status(500).json({
        success: false,
        message: "An error occurred. Please try again.",
      });
    }
  });

  // ===== TWILIO VOICE WEBHOOKS =====
  
  // Middleware to validate Twilio requests
  const validateTwilioRequest = (req: any, res: any, next: any) => {
    if (TWILIO_ACCOUNT_SID) {
      const requestAccountSid = req.body?.AccountSid;
      if (requestAccountSid && requestAccountSid !== TWILIO_ACCOUNT_SID) {
        log("warn", "Account SID mismatch", { received: requestAccountSid?.slice(0, 8) });
        return res.status(403).send("Forbidden");
      }
    }
    next();
  };

  // POST /api/twilio/voice - Handle incoming calls, return TwiML to route to Retell
  app.post("/api/twilio/voice", validateTwilioRequest, (req, res) => {
    const { CallSid, From, To, Direction } = req.body;

    log("info", "Incoming voice call", {
      callSid: CallSid,
      from: From,
      to: To,
      direction: Direction,
    });

    // Use Twilio's VoiceResponse for valid TwiML
    const twiml = require("twilio").twiml.VoiceResponse;
    const response = new twiml();
    
    const dial = response.dial();
    dial.sip(RETELL_SIP_URI);

    log("info", "Routing call to Retell", { sipUri: RETELL_SIP_URI, callSid: CallSid });
    res.type("text/xml").send(response.toString());
  });

  // POST /api/twilio/status - Receive call status updates
  app.post("/api/twilio/status", validateTwilioRequest, (req, res) => {
    const { CallSid, CallStatus, From, To, Timestamp, Direction } = req.body;

    log("info", "Call status update", {
      callSid: CallSid,
      status: CallStatus,
      from: From,
      to: To,
      timestamp: Timestamp,
      direction: Direction,
    });

    res.sendStatus(200);
  });

  // GET /api/twilio/health - Health check for Twilio integration
  app.get("/api/twilio/health", (req, res) => {
    res.json({ 
      ok: true, 
      retellSipUri: RETELL_SIP_URI,
      twilioConfigured: !!TWILIO_ACCOUNT_SID 
    });
  });

  // ===== PUBLIC PAGE CONTENT ENDPOINT =====
  app.get("/api/pages/:slug", async (req, res) => {
    try {
      const [page] = await db.select().from(pages).where(eq(pages.slug, req.params.slug));
      if (!page) {
        return res.status(404).json({ error: "Page not found" });
      }
      res.json(page);
    } catch (error) {
      console.error("Error fetching page:", error);
      res.status(500).json({ error: "Failed to fetch page" });
    }
  });

  // ===== MCP AUTH MIDDLEWARE =====

  const mcpAuthMiddleware = (req: any, res: any, next: any) => {
    const mcpApiKey = process.env.MCP_API_KEY;
    
    if (mcpApiKey) {
      const auth = req.headers.authorization;
      if (!auth || auth !== `Bearer ${mcpApiKey}`) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      return next();
    }
    
    // No API key set - only allow localhost
    const ip = req.ip || req.connection?.remoteAddress;
    const isLocalhost = ip === "127.0.0.1" || ip === "::1" || ip === "::ffff:127.0.0.1";
    if (!isLocalhost) {
      return res.status(403).json({ error: "Forbidden - MCP endpoints are restricted" });
    }
    next();
  };

  app.use("/api/mcp", mcpAuthMiddleware);

  // ===== MCP CONTENT ENDPOINTS =====

  app.get("/api/mcp/pages", async (req, res) => {
    try {
      const allPages = await db.select({
        slug: pages.slug,
        name: pages.name,
        path: pages.path,
        description: pages.description,
      }).from(pages);
      res.json({ pages: allPages });
    } catch (error) {
      console.error("Error fetching pages:", error);
      res.status(500).json({ error: "Failed to fetch pages" });
    }
  });

  app.get("/api/mcp/pages/:slug", async (req, res) => {
    try {
      const [page] = await db.select().from(pages).where(eq(pages.slug, req.params.slug));
      if (!page) {
        return res.status(404).json({ error: "Page not found" });
      }
      res.json(page.content);
    } catch (error) {
      console.error("Error fetching page:", error);
      res.status(500).json({ error: "Failed to fetch page" });
    }
  });

  app.post("/api/mcp/pages/:slug", express.json(), async (req, res) => {
    try {
      const { section, content } = req.body;
      const slug = req.params.slug;
      
      const [existing] = await db.select().from(pages).where(eq(pages.slug, slug));
      if (!existing) {
        return res.status(404).json({ error: "Page not found" });
      }
      
      let updatedContent: any;
      if (section) {
        updatedContent = { ...(existing.content as any), [section]: content };
      } else if (content) {
        updatedContent = { ...(existing.content as any), ...content };
      } else {
        updatedContent = req.body;
      }
      
      const [updated] = await db.update(pages)
        .set({ content: updatedContent, updatedAt: new Date() })
        .where(eq(pages.slug, slug))
        .returning();
      
      res.json({
        success: true,
        message: `Content updated for page: ${slug}`,
        content: updated.content,
      });
    } catch (error) {
      console.error("Error updating page:", error);
      res.status(500).json({ error: "Failed to update page content" });
    }
  });

  // ===== MCP CONTACTS ENDPOINTS (BREVO PROXY) =====

  app.get("/api/mcp/contacts", async (req, res) => {
    const apiKey = process.env.BREVO_API_KEY;
    if (!apiKey) return res.status(500).json({ error: "BREVO_API_KEY not configured" });
    
    const limit = req.query.limit || "50";
    const offset = req.query.offset || "0";
    
    try {
      const response = await fetch(`https://api.brevo.com/v3/contacts?limit=${limit}&offset=${offset}`, {
        headers: { "accept": "application/json", "api-key": apiKey }
      });
      const data = await response.json();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch contacts" });
    }
  });

  app.get("/api/mcp/contacts/search", async (req, res) => {
    const apiKey = process.env.BREVO_API_KEY;
    if (!apiKey) return res.status(500).json({ error: "BREVO_API_KEY not configured" });
    
    const email = req.query.email as string;
    if (!email) return res.status(400).json({ error: "email query parameter required" });
    
    try {
      const response = await fetch(`https://api.brevo.com/v3/contacts/${encodeURIComponent(email)}`, {
        headers: { "accept": "application/json", "api-key": apiKey }
      });
      if (response.ok) {
        const data = await response.json();
        res.json(data);
      } else {
        res.status(response.status).json({ error: "Contact not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to search contacts" });
    }
  });

  app.post("/api/mcp/contacts", async (req, res) => {
    const apiKey = process.env.BREVO_API_KEY;
    if (!apiKey) return res.status(500).json({ error: "BREVO_API_KEY not configured" });
    
    try {
      const { email, firstName, lastName, company, tags } = req.body;
      const payload: any = {
        email,
        attributes: {},
        tags: tags || [],
        updateEnabled: true
      };
      if (firstName) payload.attributes.FIRSTNAME = firstName;
      if (lastName) payload.attributes.LASTNAME = lastName;
      if (company) payload.attributes.COMPANY = company;
      
      const response = await fetch("https://api.brevo.com/v3/contacts", {
        method: "POST",
        headers: {
          "accept": "application/json",
          "content-type": "application/json",
          "api-key": apiKey
        },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      res.status(response.ok ? 201 : response.status).json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to create contact" });
    }
  });

  app.put("/api/mcp/contacts", async (req, res) => {
    const apiKey = process.env.BREVO_API_KEY;
    if (!apiKey) return res.status(500).json({ error: "BREVO_API_KEY not configured" });
    
    try {
      const { email, attributes, tags } = req.body;
      if (!email) return res.status(400).json({ error: "email required" });
      
      const payload: any = {};
      if (attributes) payload.attributes = attributes;
      if (tags) payload.listIds = [];
      
      const response = await fetch(`https://api.brevo.com/v3/contacts/${encodeURIComponent(email)}`, {
        method: "PUT",
        headers: {
          "accept": "application/json",
          "content-type": "application/json",
          "api-key": apiKey
        },
        body: JSON.stringify(payload)
      });
      
      if (response.ok) {
        res.json({ success: true, message: "Contact updated" });
      } else {
        const error = await response.json();
        res.status(response.status).json(error);
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to update contact" });
    }
  });

  // ===== MCP HEALTH & CONFIG ENDPOINTS =====

  app.get("/api/mcp/health", (req, res) => {
    res.json({
      status: "healthy",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      services: {
        brevo: !!process.env.BREVO_API_KEY,
        twilio: !!process.env.TWILIO_ACCOUNT_SID,
        retell: !!process.env.RETELL_SIP_URI || true
      }
    });
  });

  app.get("/api/mcp/config", (req, res) => {
    res.json({
      integrations: {
        brevo: { configured: !!process.env.BREVO_API_KEY, purpose: "Email marketing and contact management" },
        twilio: { configured: !!process.env.TWILIO_ACCOUNT_SID, purpose: "Voice call routing" },
        retell: { configured: true, sipUri: process.env.RETELL_SIP_URI || "sip:sip.retellai.com", purpose: "AI voice agent" }
      },
      pages: 9,
      features: ["newsletter-signup", "contact-form", "early-access-waitlist", "voice-webhooks"],
      environment: process.env.NODE_ENV || "development"
    });
  });

  app.post("/api/mcp/voice/sip", (req, res) => {
    const { sip_uri, environment } = req.body;
    if (environment === "production") {
      return res.json({
        success: false,
        message: "Production SIP URI changes require updating the RETELL_SIP_URI environment variable and redeploying."
      });
    }
    console.log(`[MCP] SIP URI update request: ${sip_uri} (${environment})`);
    res.json({
      success: true,
      message: `SIP URI update acknowledged for ${environment}. Update RETELL_SIP_URI env var to apply permanently.`,
      current: process.env.RETELL_SIP_URI || "sip:sip.retellai.com"
    });
  });

  app.get("/api/mcp/voice/logs", (req, res) => {
    res.json({
      message: "Call logs are available in the server's stdout/stderr output. Use the deployment platform's log viewer to access them.",
      suggestion: "For persistent call logging, consider adding a database table or external logging service.",
      recentActivity: {
        voiceEndpoint: "/api/twilio/voice",
        statusEndpoint: "/api/twilio/status",
        note: "All incoming calls and status changes are logged with structured JSON to stdout"
      }
    });
  });

  return httpServer;
}
