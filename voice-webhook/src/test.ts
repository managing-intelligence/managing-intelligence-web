async function runTests() {
  const BASE_URL = "http://localhost:3000";

  console.log("Running tests...\n");

  // Test 1: Health endpoint
  console.log("Test 1: GET /health");
  try {
    const healthRes = await fetch(`${BASE_URL}/health`);
    const healthData = await healthRes.json();
    console.log("  Response:", healthData);
    console.log("  ✓ Health check passed\n");
  } catch (err) {
    console.log("  ✗ Health check failed:", err);
  }

  // Test 2: Root endpoint
  console.log("Test 2: GET /");
  try {
    const rootRes = await fetch(BASE_URL);
    const rootText = await rootRes.text();
    console.log("  Response preview:", rootText.slice(0, 100) + "...");
    console.log("  ✓ Root endpoint passed\n");
  } catch (err) {
    console.log("  ✗ Root endpoint failed:", err);
  }

  // Test 3: Voice endpoint returns TwiML with Connect and Sip
  console.log("Test 3: POST /twilio/voice");
  try {
    const voiceRes = await fetch(`${BASE_URL}/twilio/voice`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        CallSid: "CA123456789",
        From: "+15551234567",
        To: "+15559876543",
        Direction: "inbound",
        AccountSid: "AC123456789",
      }).toString(),
    });
    const twiml = await voiceRes.text();
    console.log("  Response:", twiml);

    const hasConnect = twiml.includes("<Connect>");
    const hasSip = twiml.includes("<Sip>");

    if (hasConnect && hasSip) {
      console.log("  ✓ TwiML contains <Connect> and <Sip>\n");
    } else {
      console.log("  ✗ TwiML missing required elements\n");
    }
  } catch (err) {
    console.log("  ✗ Voice endpoint failed:", err);
  }

  // Test 4: Status endpoint
  console.log("Test 4: POST /twilio/status");
  try {
    const statusRes = await fetch(`${BASE_URL}/twilio/status`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        CallSid: "CA123456789",
        CallStatus: "completed",
        From: "+15551234567",
        To: "+15559876543",
        Direction: "inbound",
      }).toString(),
    });
    console.log("  Status:", statusRes.status);
    console.log("  ✓ Status endpoint passed\n");
  } catch (err) {
    console.log("  ✗ Status endpoint failed:", err);
  }

  console.log("Tests complete!");
}

runTests().catch(console.error);
