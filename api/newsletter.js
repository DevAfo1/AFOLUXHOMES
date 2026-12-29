import { neon } from "@neondatabase/serverless";

const json = (response, status, body) => {
  response.status(status).setHeader("Content-Type", "application/json");
  response.end(JSON.stringify(body));
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60_000;
const hits = new Map(); // ip -> { count, resetAt }

function clientIp(request) {
  const forwarded = request.headers?.["x-forwarded-for"];
  if (forwarded) return String(forwarded).split(",")[0].trim();
  return request.socket?.remoteAddress || "unknown";
}

function isRateLimited(ip) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT;
}

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return json(response, 405, { error: "Method not allowed." });
  }

  const DATABASE_URL = process.env.DATABASE_URL;
  if (!DATABASE_URL) {
    return json(response, 503, { error: "Newsletter signup is not configured on the server." });
  }

  let body = request.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = null;
    }
  }

  if (typeof body?.email !== "string") {
    return json(response, 400, { error: "Please enter a valid email address." });
  }
  const email = body.email.trim().toLowerCase();
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return json(response, 400, { error: "Please enter a valid email address." });
  }

  if (isRateLimited(clientIp(request))) {
    return json(response, 429, { error: "Too many requests. Please try again in a minute." });
  }

  try {
    const sql = neon(DATABASE_URL);
    const inserted = await sql`
      INSERT INTO newsletter_subscribers (email)
      VALUES (${email})
      ON CONFLICT (email) DO NOTHING
      RETURNING email
    `;
    return json(response, 200, { saved: true, alreadySubscribed: inserted.length === 0 });
  } catch {
    return json(response, 500, { error: "We could not save your email. Please try again." });
  }
}
