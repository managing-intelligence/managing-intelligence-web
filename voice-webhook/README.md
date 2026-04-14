# Telephony Webhook Service

A standalone, stateless webhook service that routes incoming Twilio phone calls to Retell AI via SIP.

## Overview

When someone calls your Twilio phone number:
1. Twilio sends a webhook to this service
2. The service responds with TwiML that routes the call to Retell AI
3. Retell AI handles the conversation with your AI agent

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | `3000` | Server port |
| `RETELL_SIP_URI` | No | `sip:sip.retellai.com` | Retell AI SIP endpoint |
| `TWILIO_AUTH_TOKEN` | No | - | For signature validation |
| `TWILIO_ACCOUNT_SID` | No | - | For account validation |
| `BASE_URL` | No | `http://localhost:PORT` | Your public URL |
| `LOG_LEVEL` | No | `info` | Logging level |

## Endpoints

### `GET /`
Returns service info and available endpoints.

### `GET /health`
Health check endpoint. Returns `{ "ok": true }`.

### `POST /twilio/voice`
Handles incoming voice calls. Returns TwiML to route to Retell.

**Request:** `application/x-www-form-urlencoded` (Twilio's format)

**Response:** TwiML XML
```xml
<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Connect>
    <Sip>sip:sip.retellai.com</Sip>
  </Connect>
</Response>
```

### `POST /twilio/status`
Receives call status updates (ringing, answered, completed, etc.).

## Twilio Console Setup

1. Go to [Twilio Console](https://console.twilio.com/)
2. Navigate to **Phone Numbers** → Select your number
3. Under **Voice Configuration**:
   - **A CALL COMES IN:** Webhook (HTTP POST)
     - URL: `https://your-domain.com/twilio/voice`
   - **Call status changes:** HTTP POST
     - URL: `https://your-domain.com/twilio/status`

## Deployment

### Replit Deployments

1. Create a new Repl with this code
2. Set environment variables in Secrets
3. Deploy via the Deploy button
4. Use the deployment URL in Twilio

### Other Platforms

Works with any Node.js hosting:
- Render
- Fly.io
- Railway
- Google Cloud Run
- AWS Lambda (with adapter)
- Vercel (serverless)

**Production command:**
```bash
npm run build && npm start
```

### Recommended: Use a Subdomain

Set up a dedicated subdomain for this service:
```
voicehooks.yourdomain.com
```

This keeps your telephony webhooks separate from your main website.

## Security

### Twilio Signature Validation

When `TWILIO_AUTH_TOKEN` is set, the service validates the `X-Twilio-Signature` header to ensure requests are from Twilio.

### Account SID Validation

When `TWILIO_ACCOUNT_SID` is set, the service rejects requests from other Twilio accounts.

### Rate Limiting

Built-in rate limiting: 60 requests per minute per IP.

## Testing

### Run automated tests

```bash
# Start the server first
npm run dev

# In another terminal
npm test
```

### Manual testing with curl

```bash
# Health check
curl http://localhost:3000/health

# Test voice webhook
curl -X POST http://localhost:3000/twilio/voice \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "CallSid=CA123&From=+15551234567&To=+15559876543&Direction=inbound"

# Test status webhook
curl -X POST http://localhost:3000/twilio/status \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "CallSid=CA123&CallStatus=completed&From=+15551234567&To=+15559876543"
```

## Logs

The service uses structured JSON logging:

```json
{"timestamp":"2024-01-15T10:30:00.000Z","level":"info","message":"Incoming voice call","callSid":"CA123","from":"+15551234567"}
```

## Architecture

```
┌─────────────┐      ┌───────────────────┐      ┌────────────┐
│   Caller    │ ───► │  Twilio           │ ───► │  This      │
│             │      │  Phone Number     │      │  Service   │
└─────────────┘      └───────────────────┘      └─────┬──────┘
                                                      │
                                                      │ TwiML
                                                      ▼
                     ┌───────────────────┐      ┌────────────┐
                     │  Retell AI        │ ◄─── │  Twilio    │
                     │  (SIP)            │      │  (Connect) │
                     └───────────────────┘      └────────────┘
```

## License

MIT
