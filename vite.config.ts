import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { mkdirSync, writeFileSync } from "node:fs";
import { SITE_URL, postPubDate, postUrl, sortedPosts } from "./src/data/blogPosts";

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildRss() {
  const posts = sortedPosts();
  const lastBuildDate = posts.length ? postPubDate(posts[0].date) : new Date().toUTCString();
  const items = posts
    .map(
      (post) => `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(postUrl(post.id))}</link>
      <description>${escapeXml(post.excerpt)}</description>
      <pubDate>${postPubDate(post.date)}</pubDate>
      <guid isPermaLink="true">${escapeXml(postUrl(post.id))}</guid>
    </item>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>AfoluxHomes Blog</title>
    <link>${SITE_URL}/</link>
    <description>Housing news, guides and company updates from AfoLuxHomes, Ibadan.</description>
    <language>en</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
${items}
  </channel>
</rss>
`;
}

function writeRss() {
  const dir = path.resolve(__dirname, "public");
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, "rss.xml"), buildRss(), "utf8");
}

function rssPlugin(): Plugin {
  return {
    name: "afolux-rss-feed",
    buildStart() {
      writeRss();
    },
    configureServer(server) {
      writeRss();
      server.watcher.add(path.resolve(__dirname, "src/data/blogPosts.ts"));
      server.watcher.on("change", (file) => {
        if (file.endsWith(path.join("src", "data", "blogPosts.ts"))) {
          writeRss();
          server.ws.send({ type: "full-reload" });
        }
      });
    },
  };
}

writeRss();

export default defineConfig({ plugins: [react(), rssPlugin()], resolve: { alias: { "@": path.resolve(__dirname, "./src") } } });
