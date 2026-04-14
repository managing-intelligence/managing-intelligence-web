import express, { Request, Response, NextFunction } from "express";
import rateLimit from "express-rate-limit";
import crypto from "crypto";

const app = express();

const PORT = parseInt(process.env.PORT || "3000", 10);
const RETELL_SIP_URI = process.env.RETELL_SIP_URI || "sip:sip.retellai.com";
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;
const LOG_LEVEL = process.env.LOG_LEVEL || "info";

function log(level: string, message: string, data?: Record<string, any>) {
  const timestamp = new Date().toISOString();
  const logEntry = { timestamp, level, message, ...data };
  console.log(JSON.stringify(logEntry));
}

function validateTwilioSignature(
  req: Request,
  authToken: string
): boolean {
  const signature = req.headers["x-twilio-signature"] as string;
  if (!signature) return false;

  const url = BASE_URL + req.originalUrl;
  const params = req.body;

  const sortedParams = Object.keys(params)
    .sort()
    .reduce((acc, key) => acc + key + params[key], "");

  const data = url + sortedParams;
  const expectedSignature = crypto
    .createHmac("sha1", authToken)
    .update(Buffer.from(data, "utf-8"))
    .digest("base64");

  return signature === expectedSignature;
}

function twilioAuthMiddleware(req: Request, res: Response, next: NextFunction) {
  if (TWILIO_ACCOUNT_SID) {
    const requestAccountSid = req.body?.AccountSid;
    if (requestAccountSid && requestAccountSid !== TWILIO_ACCOUNT_SID) {
      log("warn", "Account SID mismatch", {
        expected: TWILIO_ACCOUNT_SID.slice(0, 8) + "...",
        received: requestAccountSid?.slice(0, 8) + "...",
      });
      return res.status(403).send("Forbidden");
    }
  }

  if (TWILIO_AUTH_TOKEN) {
    if (!validateTwilioSignature(req, TWILIO_AUTH_TOKEN)) {
      log("warn", "Invalid Twilio signature", { path: req.path });
      return res.status(403).send("Forbidden");
    }
  }

  next();
}

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  message: "Too many requests, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use((req: Request, res: Response, next: NextFunction) => {
  log("info", "Incoming request", {
    method: req.method,
    path: req.path,
    ip: req.ip,
    userAgent: req.headers["user-agent"],
  });
  next();
});

app.get("/", (req: Request, res: Response) => {
  res.type("text/plain").send(`
Telephony Webhook Service
==========================

This service handles Twilio ↔ Retell voice call routing.

ENDPOINTS:
  POST /twilio/voice   - Handles incoming calls, returns TwiML to route to Retell
  POST /twilio/status  - Receives call status updates from Twilio
  GET  /health         - Health check endpoint

CONFIGURATION:
  Configure your Twilio phone number:
  - Voice webhook: POST ${BASE_URL}/twilio/voice
  - Status callback: POST ${BASE_URL}/twilio/status

VERSION: 1.0.0
  `.trim());
});

app.get("/health", (req: Request, res: Response) => {
  res.json({ ok: true });
});

app.post("/twilio/voice", twilioAuthMiddleware, (req: Request, res: Response) => {
  const { CallSid, From, To, Direction } = req.body;

  log("info", "Incoming voice call", {
    callSid: CallSid,
    from: From,
    to: To,
    direction: Direction,
  });

  if (!RETELL_SIP_URI) {
    log("error", "RETELL_SIP_URI not configured");
    res.type("text/xml").send(`<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="alice">We're sorry, this service is temporarily unavailable. Please try again later.</Say>
  <Hangup/>
</Response>`);
    return;
  }

  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Connect>
    <Sip>${RETELL_SIP_URI}</Sip>
  </Connect>
</Response>`;

  log("info", "Routing call to Retell", { sipUri: RETELL_SIP_URI, callSid: CallSid });
  res.type("text/xml").send(twiml);
});

app.post("/twilio/status", twilioAuthMiddleware, (req: Request, res: Response) => {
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

app.use((req: Request, res: Response) => {
  res.status(404).json({ error: "Not found" });
});

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  log("error", "Unhandled error", { error: err.message, stack: err.stack });
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, "0.0.0.0", () => {
  log("info", "Server started", { port: PORT, baseUrl: BASE_URL });

  if (!TWILIO_AUTH_TOKEN) {
    log("warn", "TWILIO_AUTH_TOKEN not set - signature validation disabled");
  }
  if (!TWILIO_ACCOUNT_SID) {
    log("warn", "TWILIO_ACCOUNT_SID not set - account validation disabled");
  }

  console.log(`
╔═══════════════════════════════════════════════════════════╗
║         Telephony Webhook Service Running                  ║
╠═══════════════════════════════════════════════════════════╣
║  Port: ${PORT.toString().padEnd(50)}║
║  Retell SIP: ${RETELL_SIP_URI.padEnd(43)}║
║                                                           ║
║  Endpoints:                                               ║
║    POST /twilio/voice  - Handle incoming calls            ║
║    POST /twilio/status - Call status updates              ║
║    GET  /health        - Health check                     ║
╚═══════════════════════════════════════════════════════════╝
  `);
});
