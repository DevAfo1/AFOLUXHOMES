/** Friendly, non-technical error surface: never dump raw stacks to visitors. */
export function friendlyError(e: unknown, fallback = "Something went wrong. Please try again or call us on +234 816 548 5698."): string {
  if (e instanceof Error && e.message && e.message.length < 240 && !/at \w+ \(|TypeError|ReferenceError|chunk|Failed to fetch/i.test(e.message)) return e.message;
  return fallback;
}
export function installErrorReporter() {
  window.addEventListener("error", (ev) => {
    // Keep the console clean in production (no debug noise to visitors' tools).
    if (import.meta.env.DEV) console.error(ev.message);
  });
  window.addEventListener("unhandledrejection", (ev) => {
    if (import.meta.env.DEV) console.error(ev.reason);
  });
}
