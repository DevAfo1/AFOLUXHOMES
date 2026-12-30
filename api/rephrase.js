const json = (response, status, body) => {
  response.status(status).setHeader("Content-Type", "application/json");
  response.end(JSON.stringify(body));
};

export const config = { maxDuration: 30 };

const RATE_LIMIT = 20;
const RATE_WINDOW_MS = 60_000;
const hits = new Map();

const SYSTEM_PROMPT =
  "You rewrite property listing descriptions for AfoLux Homes in Ibadan, Nigeria. Keep every fact the same: prices, numbers, names, places, sizes and contacts. Use clear, simple English in 2 to 4 sentences. Return only the rewritten description, with no notes or quotes. Do not use emojis, hashtags or markdown.";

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

function cleanSuggestion(raw) {
  if (typeof raw !== "string") return "";
  let text = raw.trim();
  text = text.replace(/^(rewritten description|rewrite|suggestion)\s*:\s*/i, "");
  text = text.replace(/^["'“”]+|["'“”]+$/g, "").trim();
  return text;
}

async function askOpenAiStyle(service, text, timeoutMs = 18000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(service.url, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(service.headers || {}),
      },
      body: JSON.stringify({
        model: service.model,
        temperature: 0.6,
        max_tokens: 350,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: `Rewrite this description:\n\n${text}` },
        ],
      }),
    });
    if (!response.ok) return "";
    const data = await response.json();
    return cleanSuggestion(data?.choices?.[0]?.message?.content);
  } catch {
    return "";
  } finally {
    clearTimeout(timer);
  }
}

/** Free AI services that need no API key. They are tried in order. */
const AI_SERVICES = [
  {
    name: "llm7",
    url: "https://api.llm7.io/v1/chat/completions",
    model: process.env.FREE_AI_MODEL || "gpt-oss:20b",
  },
  {
    name: "pollinations",
    url: "https://text.pollinations.ai/openai?referrer=afoluxhomes.vercel.app",
    model: "openai-fast",
    headers: {
      Origin: "https://afoluxhomes.vercel.app",
      Referer: "https://afoluxhomes.vercel.app/",
    },
  },
];

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return json(response, 405, { error: "Method not allowed." });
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

  for (const service of AI_SERVICES) {
    const suggestion = await askOpenAiStyle(service, text);
    if (suggestion) {
      return json(response, 200, { suggestion, service: service.name });
    }
  }

  return json(response, 502, {
    error: "The free AI service did not answer. Please try again.",
  });
}
