// Serves /rss.xml.
// Feed reader apps get the raw RSS XML.
// Browsers (which ask for text/html) get a clean, mobile friendly page.

const unescapeXml = (value) =>
  String(value)
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function pick(block, tag) {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`));
  return match ? unescapeXml(match[1].trim()) : "";
}

function parseFeed(xml) {
  const head = xml.split("<item>")[0] || "";
  const channelTitle = pick(head, "title") || "Afoluxhomes news feed";
  const channelDescription = pick(head, "description");
  const items = Array.from(xml.matchAll(/<item>([\s\S]*?)<\/item>/g)).map((m) => ({
    title: pick(m[1], "title"),
    link: pick(m[1], "link"),
    description: pick(m[1], "description"),
    date: pick(m[1], "pubDate"),
  }));
  return { channelTitle, channelDescription, items };
}

function prettyDate(raw) {
  const date = new Date(raw);
  if (isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

function renderPage({ channelTitle, channelDescription, items }) {
  const cards = items
    .map((item) => {
      const date = prettyDate(item.date);
      return `<a class="item" href="${escapeHtml(item.link)}">
        ${date ? `<div class="meta">${escapeHtml(date)}</div>` : ""}
        <p class="title">${escapeHtml(item.title)}</p>
        ${item.description ? `<p class="desc">${escapeHtml(item.description)}</p>` : ""}
        <span class="more">Read more</span>
      </a>`;
    })
    .join("\n");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Afoluxhomes news feed</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;background:#080707;color:#e7e5e4;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;line-height:1.55}
  .wrap{max-width:820px;margin:0 auto;padding:28px 16px 48px}
  .top{border-bottom:1px solid rgba(251,191,36,.18);padding-bottom:20px;margin-bottom:22px}
  .brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none;color:#fcd34d;font-weight:700;font-size:12px;letter-spacing:.22em;text-transform:uppercase}
  h1{margin:14px 0 6px;font-size:28px;line-height:1.2;color:#fff;font-family:Georgia,"Times New Roman",serif}
  .lead{margin:0;color:#a8a29e;font-size:15px}
  .item{display:block;text-decoration:none;color:inherit;border:1px solid rgba(251,191,36,.16);background:#12100c;border-radius:16px;padding:16px 18px;margin-bottom:12px;transition:border-color .2s}
  .item:hover{border-color:rgba(251,191,36,.5)}
  .meta{font-size:12px;color:#a8a29e;margin-bottom:6px}
  .title{font-size:18px;font-weight:700;color:#fff;margin:0 0 6px;font-family:Georgia,"Times New Roman",serif}
  .desc{margin:0;font-size:14px;color:#a8a29e}
  .more{display:inline-block;margin-top:10px;font-size:13px;font-weight:700;color:#fcd34d}
  .foot{margin-top:26px;text-align:center;font-size:12px;color:#78716c}
  .foot a{color:#fcd34d;text-decoration:none}
  @media (max-width:560px){
    .wrap{padding:20px 12px 36px}
    h1{font-size:23px}
    .item{padding:14px;border-radius:14px}
    .title{font-size:16px}
    .desc{font-size:13px}
  }
</style>
</head>
<body>
  <div class="wrap">
    <div class="top">
      <a class="brand" href="https://afoluxhomes.vercel.app/">Afoluxhomes</a>
      <h1>${escapeHtml(channelTitle)}</h1>
      <p class="lead">${escapeHtml(channelDescription)}</p>
    </div>
    ${cards}
    <p class="foot">This is the Afoluxhomes RSS feed. Copy <a href="https://afoluxhomes.vercel.app/rss.xml">afoluxhomes.vercel.app/rss.xml</a> into any feed reader app.</p>
  </div>
</body>
</html>`;
}

export default async function handler(req, res) {
  const host = req.headers?.host || "afoluxhomes.vercel.app";
  const source = `https://${host}/rss-feed.xml`;
  let xml = "";
  try {
    const response = await fetch(source);
    if (response.ok) xml = await response.text();
  } catch {
    // fall through to the error reply below
  }
  if (!xml) {
    res.status(503).setHeader("Content-Type", "text/plain; charset=utf-8");
    return res.end("The feed is not ready. Please try again in a moment.");
  }

  const accept = String(req.headers?.accept || "");
  const wantsHtml = accept.includes("text/html");

  if (!wantsHtml) {
    res.status(200).setHeader("Content-Type", "application/rss+xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=1800");
    return res.end(xml);
  }

  const page = renderPage(parseFeed(xml));
  res.status(200).setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=300");
  return res.end(page);
}
