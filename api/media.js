import { neon } from "@neondatabase/serverless";
import { createClient } from "@supabase/supabase-js";

const json = (response, status, body) => {
  response.status(status).setHeader("Content-Type", "application/json");
  response.end(JSON.stringify(body));
};

export const config = { maxDuration: 30, api: { bodyParser: { sizeLimit: "4mb" } } };

const ADMIN_EMAIL = "afoluxhomes@gmail.com";
const LISTING_ID_RE = /^[A-Za-z0-9:_-]{1,90}$/;
const MEDIA_ID_RE = /^[A-Za-z0-9:_-]{1,120}$/;
const KINDS = new Set(["image", "video", "video_thumb"]);
const MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/webm",
  "video/mp4",
  "video/quicktime",
  "application/octet-stream",
]);
const MAX_BASE64 = 4_000_000;
const MAX_RANGE_BYTES = 2_500_000;

let schemaReady = null;

async function ensureSchema(sql) {
  if (!schemaReady) {
    schemaReady = (async () => {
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

async function postMedia(request, response) {
  if (!(await isAdmin(request))) {
    return json(response, 403, { error: "Only the site admin can upload pictures and videos." });
  }
  const body = readBody(request);
  const listingId = typeof body?.listingId === "string" ? body.listingId.trim() : "";
  const kind = typeof body?.kind === "string" ? body.kind : "";
  const index = Number(body?.index ?? 0);
  const chunk = Number(body?.chunk ?? 0);
  const total = Number(body?.total ?? 1);
  const mime = typeof body?.mime === "string" && MIME_TYPES.has(body.mime) ? body.mime : "application/octet-stream";
  const data = typeof body?.data === "string" ? body.data : "";
  if (!LISTING_ID_RE.test(listingId) || !KINDS.has(kind)) {
    return json(response, 400, { error: "The upload details are not valid." });
  }
  if (!Number.isInteger(index) || index < 0 || index > 40) {
    return json(response, 400, { error: "The upload details are not valid." });
  }
  if (!Number.isInteger(chunk) || !Number.isInteger(total) || chunk < 0 || total < 1 || chunk >= total) {
    return json(response, 400, { error: "The upload details are not valid." });
  }
  if (!data || data.length > MAX_BASE64 || !/^[A-Za-z0-9+/=]+$/.test(data)) {
    return json(response, 400, { error: "The file part is not valid." });
  }
  const id = `${listingId}:${kind}:${index}`;
  if (!MEDIA_ID_RE.test(id)) {
    return json(response, 400, { error: "The upload details are not valid." });
  }
  const DATABASE_URL = process.env.DATABASE_URL;
  if (!DATABASE_URL) {
    return json(response, 503, { error: "Storage is not set up on the server." });
  }
  try {
    const sql = neon(DATABASE_URL);
    await ensureSchema(sql);
    if (chunk === 0) {
      await sql`
        INSERT INTO cms_media (id, listing_id, kind, idx, mime, data, size, complete, updated_at)
        VALUES (
          ${id}, ${listingId}, ${kind}, ${index}, ${mime},
          decode(${data}, 'base64'), octet_length(decode(${data}, 'base64')),
          ${total <= 1}, NOW()
        )
        ON CONFLICT (id) DO UPDATE SET
          listing_id = EXCLUDED.listing_id,
          kind = EXCLUDED.kind,
          idx = EXCLUDED.idx,
          mime = EXCLUDED.mime,
          data = EXCLUDED.data,
          size = EXCLUDED.size,
          complete = EXCLUDED.complete,
          updated_at = NOW()
      `;
    } else {
      const updated = await sql`
        UPDATE cms_media SET
          data = data || decode(${data}, 'base64'),
          size = octet_length(data || decode(${data}, 'base64')),
          complete = ${chunk >= total - 1},
          updated_at = NOW()
        WHERE id = ${id}
        RETURNING size, complete
      `;
      if (!updated.length) {
        return json(response, 409, { error: "The upload expired. Please save the listing again." });
      }
    }
    return json(response, 200, { ok: true, id, complete: chunk >= total - 1 });
  } catch {
    return json(response, 500, { error: "The picture or video could not be saved." });
  }
}

async function getMedia(request, response) {
  const url = new URL(request.url || "/", "https://afoluxhomes.vercel.app");
  const id = url.searchParams.get("id") || "";
  if (!MEDIA_ID_RE.test(id)) {
    return json(response, 400, { error: "Bad media id." });
  }
  const DATABASE_URL = process.env.DATABASE_URL;
  if (!DATABASE_URL) {
    return json(response, 503, { error: "Storage is not set up on the server." });
  }
  try {
    const sql = neon(DATABASE_URL);
    await ensureSchema(sql);
    const meta = await sql`
      SELECT mime, size, complete FROM cms_media WHERE id = ${id}
    `;
    if (!meta.length || !meta[0].complete || !meta[0].size) {
      return json(response, 404, { error: "Media not found." });
    }
    const size = Number(meta[0].size);
    const mime = meta[0].mime || "application/octet-stream";
    let start = 0;
    let end = Math.min(size - 1, MAX_RANGE_BYTES - 1);
    const rangeHeader = request.headers?.range || request.headers?.Range;
    if (typeof rangeHeader === "string" && rangeHeader.startsWith("bytes=")) {
      const [rawStart, rawEnd] = rangeHeader.replace("bytes=", "").split("-");
      const parsedStart = rawStart === "" ? 0 : parseInt(rawStart, 10);
      const parsedEnd = rawEnd === undefined || rawEnd === "" ? size - 1 : parseInt(rawEnd, 10);
      if (!Number.isFinite(parsedStart) || !Number.isFinite(parsedEnd) || parsedStart > parsedEnd || parsedStart >= size) {
        response.setHeader("Content-Range", `bytes */${size}`);
        return json(response, 416, { error: "Range not satisfiable." });
      }
      start = parsedStart;
      end = Math.min(parsedEnd, size - 1, start + MAX_RANGE_BYTES - 1);
    }
    const length = end - start + 1;
    const rows = await sql`
      SELECT substring(data from ${start + 1} for ${length}) AS chunk
      FROM cms_media WHERE id = ${id}
    `;
    const chunk = rows[0]?.chunk;
    if (!chunk) {
      return json(response, 404, { error: "Media not found." });
    }
    const partial = Boolean(rangeHeader) || end < size - 1;
    response.status(partial ? 206 : 200);
    response.setHeader("Content-Type", mime);
    response.setHeader("Content-Length", String(length));
    response.setHeader("Accept-Ranges", "bytes");
    if (partial) response.setHeader("Content-Range", `bytes ${start}-${end}/${size}`);
    response.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    response.end(Buffer.from(chunk));
  } catch {
    return json(response, 500, { error: "The media could not be loaded." });
  }
}

export default async function handler(request, response) {
  if (request.method === "GET" || request.method === "HEAD") return getMedia(request, response);
  if (request.method === "POST") return postMedia(request, response);
  response.setHeader("Allow", "GET, HEAD, POST");
  return json(response, 405, { error: "Method not allowed." });
}
