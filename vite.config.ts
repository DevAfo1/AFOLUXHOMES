import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { mkdirSync, writeFileSync } from "node:fs";
import { SITE_URL, postPubDate, postUrl, sortedPosts } from "./src/data/blogPosts";

// Outside news feeds that are mixed into /rss.xml.
const EXTERNAL_FEEDS = ["https://rss.app/feeds/v1.1/t6hnBFJd0gO9L67j.json"];

type RssItem = { title: string; link: string; description: string; date: string; guid: string };

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function fetchExternalItems(): Promise<RssItem[]> {
  const items: RssItem[] = [];
  for (const url of EXTERNAL_FEEDS) {
    try {
      const res = await fetch(url, { headers: { accept: "application/feed+json, application/json" } });
      if (!res.ok) continue;
      const data: any = await res.json();
      for (const it of Array.isArray(data?.items) ? data.items : []) {
        const link = typeof it.url === "string" ? it.url : typeof it.external_url === "string" ? it.external_url : "";
        const title = typeof it.title === "string" ? it.title.trim() : "";
        if (!link || !title) continue;
        const raw =
          typeof it.content_text === "string"
            ? it.content_text
            : typeof it.summary === "string"
              ? it.summary
              : "";
        const description = raw.replace(/\s+/g, " ").trim().slice(0, 240);
        const parsed = new Date(it.date_published || it.date_modified || "");
        const date = isNaN(parsed.getTime()) ? new Date().toUTCString() : parsed.toUTCString();
        items.push({ title, link, description, date, guid: link });
      }
    } catch {
      // If the outside feed is down, the blog posts still go out.
    }
  }
  return items;
}

async function buildRss() {
  const posts = sortedPosts();
  const blogItems: RssItem[] = posts.map((post) => ({
    title: post.title,
    link: postUrl(post.id),
    description: post.excerpt,
    date: postPubDate(post.date),
    guid: postUrl(post.id),
  }));
  const externalItems = await fetchExternalItems();
  const items = [...blogItems, ...externalItems].sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  const lastBuildDate = items.length ? items[0].date : new Date().toUTCString();
  const itemXml = items
    .map(
      (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.link)}</link>
      <description>${escapeXml(item.description)}</description>
      <pubDate>${item.date}</pubDate>
      <guid isPermaLink="true">${escapeXml(item.guid)}</guid>
    </item>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/rss.xsl"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>AfoluxHomes Blog</title>
    <link>${SITE_URL}/</link>
    <description>Housing news, guides and company updates from AfoLuxHomes, Ibadan.</description>
    <language>en</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
${itemXml}
  </channel>
</rss>
`;
}

async function writeRss() {
  const dir = path.resolve(__dirname, "public");
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, "rss.xml"), await buildRss(), "utf8");
}

function rssPlugin(): Plugin {
  return {
    name: "afolux-rss-feed",
    async buildStart() {
      await writeRss();
    },
    configureServer(server) {
      void writeRss();
      server.watcher.add(path.resolve(__dirname, "src/data/blogPosts.ts"));
      server.watcher.on("change", (file) => {
        if (file.endsWith(path.join("src", "data", "blogPosts.ts"))) {
          void writeRss();
          server.ws.send({ type: "full-reload" });
        }
      });
    },
  };
}

void writeRss();

export default defineConfig({ plugins: [react(), rssPlugin()], resolve: { alias: { "@": path.resolve(__dirname, "./src") } } });
