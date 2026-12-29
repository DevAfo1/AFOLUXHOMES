const json = (response, status, body) => {
  response.status(status).setHeader("Content-Type", "application/json");
  response.end(JSON.stringify(body));
};

const RATE_LIMIT = 20;
const RATE_WINDOW_MS = 60_000;
const hits = new Map();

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

  const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
  if (!OPENAI_API_KEY) {
    // No AI key set yet. The page then uses its own built-in rewriter.
    return json(response, 503, { error: "AI rewrite is not set up on the server." });
  }

  let body = request.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = null;
    }
  }

  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!text) {
    return json(response, 400, { error: "Please write a description first." });
  }
  if (text.length > 2000) {
    return json(response, 400, { error: "The description is too long." });
  }
  if (isRateLimited(clientIp(request))) {
    return json(response, 429, { error: "Too many requests. Please try again in a minute." });
  }

  try {
    const aiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.6,
        max_tokens: 300,
        messages: [
          {
            role: "system",
            content:
              "You rewrite property listing descriptions for AfoLux Homes in Ibadan, Nigeria. Keep every fact the same: prices, numbers, names, places, sizes and contacts. Use clear, simple English in 2 to 4 sentences. Return only the rewritten description, with no notes or quotes.",
          },
          {
            role: "user",
            content: `Rewrite this description:\n\n${text}`,
          },
        ],
      }),
    });
    if (!aiResponse.ok) {
      return json(response, 502, { error: "The AI service did not answer. Please try again." });
    }
    const data = await aiResponse.json();
    const suggestion = data?.choices?.[0]?.message?.content?.trim();
    if (!suggestion) {
      return json(response, 502, { error: "The AI service returned no text. Please try again." });
    }
    return json(response, 200, { suggestion });
  } catch {
    return json(response, 502, { error: "The AI service is not reachable. Please try again." });
  }
}
