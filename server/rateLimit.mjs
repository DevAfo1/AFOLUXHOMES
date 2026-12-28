/**
 * Account lockout + IP rate limiting for login endpoints (mount in front of auth routes).
 * Use with any Node/Express-style handler: call guard(req,res) first; if it returns false
 * the response has already been sent. Passwords themselves must be hashed server-side with
 * bcrypt/argon2 (Supabase Auth does this for you — never MD5/SHA1, never plain text).
 *
 *   import { guardLogin } from "./rateLimit.mjs";
 *   app.post("/api/login", (req,res)=>{ if(!guardLogin(req,res))return; ... });
 *
 * Rules: 5 failed logins per account -> 15 min lockout. 30 login attempts/min per IP.
 * A later failure window resets the account counter after a successful login.
 */
const ipHits = new Map(); // ip -> {count, resetAt}
const accounts = new Map(); // key -> {fails, lockedUntil, lastFail}
const KEY = (req, email) => `${req.ip || "unknown"}::${String(email || "").toLowerCase().trim()}`;

export function clientIp(req) {
  const fwd = req.headers?.["x-forwarded-for"];
  if (fwd) return String(fwd).split(",")[0].trim();
  return req.socket?.remoteAddress || req.ip || "unknown";
}
function ipAllowed(ip) {
  const now = Date.now(); const e = ipHits.get(ip);
  if (!e || e.resetAt < now) { ipHits.set(ip, { count: 1, resetAt: now + 60_000 }); return true; }
  e.count++; return e.count <= 30;
}
export function guardLogin(req, res) {
  const ip = clientIp(req);
  if (!ipAllowed(ip)) { res.status(429).json({ error: "Too many attempts from this network. Please wait a minute and try again." }); return false; }
  const email = req.body?.email || req.body?.identifier || "";
  const a = accounts.get(KEY(req, email));
  if (a?.lockedUntil && a.lockedUntil > Date.now()) {
    res.status(429).json({ error: `Account temporarily locked after repeated failed logins. Try again in ${Math.ceil((a.lockedUntil - Date.now()) / 1000)}s.` });
    return false;
  }
  return true;
}
export function recordLoginFailure(req) {
  const email = req.body?.email || req.body?.identifier || "";
  const k = KEY(req, email); const a = accounts.get(k) || { fails: 0, lockedUntil: 0 };
  a.fails++; a.lastFail = Date.now();
  if (a.fails >= 5) a.lockedUntil = Date.now() + 15 * 60 * 1000;
  accounts.set(k, a);
}
export function recordLoginSuccess(req) {
  accounts.delete(KEY(req, req.body?.email || req.body?.identifier || ""));
}
/** Periodic cleanup so the maps cannot grow without bound. */
setInterval(() => { const now = Date.now(); for (const [k, v] of ipHits) if (v.resetAt < now) ipHits.delete(k); for (const [k, v] of accounts) if (!v.lockedUntil && now - (v.lastFail || 0) > 3600_000) accounts.delete(k); }, 300_000).unref?.();
