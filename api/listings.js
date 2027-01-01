import { neon } from "@neondatabase/serverless";
import { createClient } from "@supabase/supabase-js";

const json = (response, status, body) => {
  response.status(status).setHeader("Content-Type", "application/json");
  response.end(JSON.stringify(body));
};

const ADMIN_EMAIL = "afoluxhomes@gmail.com";
const ID_RE = /^[A-Za-z0-9:_-]{1,90}$/;
const TYPES = new Set(["sale", "rent", "land", "commercial", "shortlet"]);

let schemaReady = null;

async function ensureSchema(sql) {
  if (!schemaReady) {
    schemaReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS cms_listings (
          id TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS cms_media (
          id TEXT PRIMARY KEY,
          listing_id TEXT NOT NULL,
          kind TEXT NOT NULL,
          idx INTEGER NOT NULL DEFAULT 0,
          mime TEXT NOT NULL DEFAULT 'application/octet-stream',
          data BYTEA NOT NULL DEFAULT ''::bytea,
          size INTEGER NOT NULL DEFAULT 0,
          complete BOOLEAN NOT NULL DEFAULT FALSE,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS cms_media_listing_idx
          ON cms_media (listing_id, kind, idx)
      `;
    })().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  return schemaReady;
}

async function isAdmin(request) {
  const header = request.headers?.authorization || request.headers?.Authorization || "";
  const token = String(header).replace(/^Bearer\s+/i, "").trim();
  if (!token) return false;
  const url = process.env.VITE_SUPABASE_URL;
  const anon = process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !anon) return false;
  try {
    const supabase = createClient(url, anon, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user?.email) return false;
    return data.user.email.trim().toLowerCase() === ADMIN_EMAIL;
  } catch {
    return false;
  }
}

function readBody(request) {
  let body = request.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = null;
    }
  }
  return body;
}

const cleanText = (value, max) =>
  typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";

function cleanListing(input) {
  if (!input || typeof input !== "object") return null;
  const id = typeof input.id === "string" ? input.id.trim() : "";
  if (!ID_RE.test(id)) return null;
  const title = cleanText(input.title, 120);
  const area = cleanText(input.area, 100);
  const price = cleanText(input.price, 60);
  const description = cleanText(input.description, 2000);
  const contact = cleanText(input.contact, 40);
  const type = TYPES.has(input.type) ? input.type : "sale";
  if (!title || !area || !price || !description || !contact) return null;
  const toCount = (value) => {
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 && n <= 50 ? Math.floor(n) : 0;
  };
  return {
    id,
    title,
    area,
    address: cleanText(input.address, 200) || undefined,
    price,
    currency: cleanText(input.currency, 8) || undefined,
    beds: toCount(input.beds),
    baths: toCount(input.baths),
    description,
    contact,
    image: cleanText(input.image, 1000),
    tag: cleanText(input.tag, 30) || "For Sale",
    type,
    mediaId: cleanText(input.mediaId, 100) || undefined,
    updatedAt: Number.isFinite(Number(input.updatedAt)) ? Number(input.updatedAt) : Date.now(),
    imageCount: toCount(input.imageCount),
    hasVideo: Boolean(input.hasVideo),
    imagesWatermarked: input.imagesWatermarked === true,
    videoWatermarked: input.videoWatermarked === true,
    videoThumbnailWatermarked: input.videoThumbnailWatermarked === true,
  };
}

export async function GET(request, response) {
  const DATABASE_URL = process.env.DATABASE_URL;
  if (!DATABASE_URL) {
    return json(response, 503, { error: "Listings storage is not set up on the server." });
  }
  try {
    const sql = neon(DATABASE_URL);
    await ensureSchema(sql);
    const rows = await sql`
      SELECT data, updated_at FROM cms_listings ORDER BY updated_at DESC
    `;
    const mediaRows = await sql`
      SELECT id, listing_id, kind, idx FROM cms_media
      WHERE complete = TRUE ORDER BY listing_id, kind, idx
    `;
    const byListing = new Map();
    for (const row of mediaRows) {
      if (!byListing.has(row.listing_id)) byListing.set(row.listing_id, []);
      byListing.get(row.listing_id).push(row);
    }
    const listings = rows.map((row) => {
      const listing = row.data && typeof row.data === "object" ? row.data : {};
      const items = byListing.get(listing.id) || [];
      const urls = (kind) =>
        items
          .filter((item) => item.kind === kind)
          .map(
            (item) =>
              `/api/media?id=${encodeURIComponent(item.id)}&v=${Number(listing.updatedAt) || 0}`,
          );
      const images = urls("image");
      const video = urls("video")[0] ?? null;
      const videoThumbnail = urls("video_thumb")[0] ?? null;
      return {
        ...listing,
        media:
          images.length || video || videoThumbnail
            ? {
                images,
                video,
                videoThumbnail,
                imagesWatermarked: listing.imagesWatermarked !== false,
                videoWatermarked: listing.videoWatermarked === true,
                videoThumbnailWatermarked: listing.videoThumbnailWatermarked === true,
              }
            : undefined,
      };
    });
    // Newest listing first, so a listing saved from any device is on top right away.
    listings.sort((a, b) => (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0));
    response.setHeader("Cache-Control", "no-store");
    return json(response, 200, { listings });
  } catch {
    return json(response, 500, { error: "The listings could not be loaded." });
  }
}

export async function POST(request, response) {
  const DATABASE_URL = process.env.DATABASE_URL;
  if (!DATABASE_URL) {
    return json(response, 503, { error: "Listings storage is not set up on the server." });
  }
  if (!(await isAdmin(request))) {
    return json(response, 403, { error: "Only the site admin can publish listings." });
  }
  const body = readBody(request);
  const listing = cleanListing(body?.listing);
  if (!listing) {
    return json(response, 400, { error: "The listing details are not valid." });
  }
  try {
    const sql = neon(DATABASE_URL);
    await ensureSchema(sql);
    await sql`
      INSERT INTO cms_listings (id, data, updated_at)
      VALUES (${listing.id}, ${JSON.stringify(listing)}::jsonb, NOW())
      ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
    `;
    response.setHeader("Cache-Control", "no-store");
    return json(response, 200, { saved: true, listing });
  } catch {
    return json(response, 500, { error: "The listing could not be saved." });
  }
}

export default async function handler(request, response) {
  if (request.method === "GET") return GET(request, response);
  if (request.method === "POST") return POST(request, response);
  response.setHeader("Allow", "GET, POST");
  return json(response, 405, { error: "Method not allowed." });
}
