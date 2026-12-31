// Public entry for every server-rendered page. Adds the small analytics loader
// (public/analytics.js) before </body>. The loader loads the GA4 and Clarity tags
// after the page load, and skips the admin view and non-production hosts.
import handler from "./server.js";

const ANALYTICS_TAG = '<script src="/analytics.js" defer></script>';

export default async function page(req, res) {
  const end = res.end.bind(res);
  res.end = (chunk, ...args) => {
    if (typeof chunk === "string" && chunk.includes("</body>") && !chunk.includes(ANALYTICS_TAG)) {
      chunk = chunk.replace("</body>", `${ANALYTICS_TAG}</body>`);
    }
    return end(chunk, ...args);
  };
  return handler(req, res);
}
