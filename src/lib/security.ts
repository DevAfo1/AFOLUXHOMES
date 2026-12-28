/**
 * Client-side guards for auth-related forms. The authoritative lockout + IP rate limiting
 * lives server-side (see server/rateLimit.mjs — mount it in front of your login endpoint).
 * These helpers mirror the same rules in the browser so users get a clear message early,
 * and so a blocked browser fails fast without hammering the endpoint.
 */
const KEY = "afoluxhomes.authAttempts";
export const MAX_ATTEMPTS = 5;
export const LOCK_MS = 15 * 60 * 1000;
type State = { count: number; lockedUntil: number };
function read(): State { try { return JSON.parse(localStorage.getItem(KEY) || "") || { count: 0, lockedUntil: 0 }; } catch { return { count: 0, lockedUntil: 0 }; } }
function write(s: State) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }
export function lockStatus(): { locked: boolean; retryInSec: number; remaining: number } {
  const s = read(); const now = Date.now();
  if (s.lockedUntil > now) return { locked: true, retryInSec: Math.ceil((s.lockedUntil - now) / 1000), remaining: 0 };
  if (s.lockedUntil && s.lockedUntil <= now) write({ count: 0, lockedUntil: 0 });
  return { locked: false, retryInSec: 0, remaining: MAX_ATTEMPTS - s.count };
}
export function recordFailedAttempt(): { locked: boolean; remaining: number; retryInSec: number } {
  const s = read(); const now = Date.now();
  const count = s.lockedUntil > now ? MAX_ATTEMPTS : s.count + 1;
  if (count >= MAX_ATTEMPTS) { write({ count, lockedUntil: now + LOCK_MS }); return { locked: true, remaining: 0, retryInSec: LOCK_MS / 1000 }; }
  write({ count, lockedUntil: 0 }); return { locked: false, remaining: MAX_ATTEMPTS - count, retryInSec: 0 };
}
export function recordSuccess() { write({ count: 0, lockedUntil: 0 }); }

/** Strip markup/control chars + cap length — defence in depth (React already escapes text). */
export function sanitizeText(v: string, max = 1000): string {
  return v.replace(/[<>'"`]/g, "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}
export function sanitizeName(v: string): string { return sanitizeText(v, 100); }
