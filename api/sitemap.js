// Dynamic sitemap.xml. Reads live listings from the shared store.

import { AREAS, LANDINGS } from "./content.js";
import { extraAreas, EXTRA_PAGE_SLUGS } from "./seo-pages.js";

const SITE = "https://afoluxhomes.vercel.app";
const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const AREA_SLUGS = [...AREAS, ...extraAreas].map((a) => a.slug);
const LANDING_SLUGS = LANDINGS.map((l) => l.slug);
const STATIC = ["/", "/about", "/contact", "/faq", "/careers", "/office", "/blog"];

async function fetchListings(host) {
  try {
    const r = await fetch(`https://${host}/api/listings`, { headers: { accept: "application/json" } });
    if (!r.ok) return [];
    const data = await r.json();
    return Array.isArray(data?.listings) ? data.listings : [];
  } catch { return []; }
}

async function fetchPosts(host) {
  try {
    const r = await fetch(`https://${host}/rss-feed.xml`);
    if (!r.ok) return [];
    const xml = await r.text();
    const un = (v) => v.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
    const pick = (b, t) => { const m = b.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)<\\/${t}>`)); return m ? un(m[1].trim()) : ""; };
    return Array.from(xml.matchAll(/<item>([\s\S]*?)<\/item>/g)).map((m) => ({ link: pick(m[1], "link"), date: pick(m[1], "pubDate") })).filter((p) => p.link.includes("/blog")).map((p) => ({ id: decodeURIComponent((p.link.split("post=")[1] || "").split("&")[0]), date: p.date })).filter((p) => p.id);
  } catch { return []; }
}

export default async function handler(req, res) {
  const host = req.headers?.host || "afoluxhomes.vercel.app";
  const today = new Date().toISOString().slice(0, 10);
  const urls = [];
  const add = (loc, lastmod, priority = "0.7", changefreq = "weekly") => urls.push({ loc, lastmod, priority, changefreq });
  for (const p of STATIC) add(`${SITE}${p === "/" ? "/" : p}`, today, p === "/" ? "1.0" : "0.6");
  for (const l of LANDING_SLUGS) add(`${SITE}/${l}`, today, "0.9");
  for (const a of AREA_SLUGS) add(`${SITE}/area/${a}`, today, "0.8");
  for (const p of EXTRA_PAGE_SLUGS) add(`${SITE}/${p}`, today, p.startsWith("privacy") || p.startsWith("terms") ? "0.3" : "0.7");
  const listings = await fetchListings(host);
  for (const l of listings) {
    const lastmod = l.updatedAt ? new Date(Number(l.updatedAt)).toISOString().slice(0, 10) : today;
    add(`${SITE}/property/${encodeURIComponent(l.id)}`, lastmod, "0.8");
  }
  const posts = await fetchPosts(host);
  for (const p of posts) {
    const d = p.date ? new Date(p.date) : null;
    const lastmod = d && !isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : today;
    add(`${SITE}/blog/${encodeURIComponent(p.id)}`, lastmod, "0.5", "monthly");
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url>\n    <loc>${esc(u.loc)}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`).join("\n")}\n</urlset>\n`;
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
  res.status(200);
  return res.end(xml);
}
