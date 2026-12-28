import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export function readLocalList<T>(key: string): T[] {
  try { const raw = localStorage.getItem(key); if (!raw) return []; const p = JSON.parse(raw); return Array.isArray(p) ? p : []; } catch { return []; }
}
export function writeLocalList<T>(key: string, value: T[]) { localStorage.setItem(key, JSON.stringify(value)); }
export const LISTING_EDITS_KEY = "afoluxhomes.listingEdits";
export function readLocalMap<T>(key: string): Record<string, T> {
  try { const raw = localStorage.getItem(key); if (!raw) return {}; const p = JSON.parse(raw); return p && typeof p === "object" && !Array.isArray(p) ? p : {}; } catch { return {}; }
}
export function writeLocalMap<T>(key: string, value: Record<string, T>) { localStorage.setItem(key, JSON.stringify(value)); }
const DB = "afoluxhomes-media"; const STORE = "media";
function openDB(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore(STORE); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
/** Burn the AFOLUXHOMES gold logo into an uploaded image file (permanent watermark). */
export async function watermarkImageFile(file: File): Promise<File> {
  try {
    const mark = await loadLogoMark();
    const bmp = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = bmp.width; canvas.height = bmp.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(bmp, 0, 0);
    const mw = Math.round(canvas.width * 0.16);
    const mh = Math.round(mw * (mark.height / mark.width));
    const x = canvas.width - mw - Math.round(canvas.width * 0.03);
    const y = canvas.height - mh - Math.round(canvas.height * 0.03);
    ctx.save(); ctx.globalAlpha = 0.92; ctx.shadowColor = "rgba(0,0,0,.8)"; ctx.shadowBlur = 8;
    // transparent gold logo only — NO backing plate/background burned into the photo
    ctx.drawImage(mark, x, y, mw, mh); ctx.restore();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.88));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, "") + "-afolux.jpg", { type: "image/jpeg" }) : file;
  } catch { return file; }
}
let markCache: HTMLCanvasElement | null = null;
let markInFlight: Promise<HTMLCanvasElement> | null = null;
export async function loadLogoMark(): Promise<HTMLCanvasElement> {
  if (markCache) return markCache;
  if (markInFlight) return markInFlight;
  markInFlight = buildLogoMark();
  try { markCache = await markInFlight; return markCache; } finally { markInFlight = null; }
}
async function buildLogoMark(): Promise<HTMLCanvasElement> {
  const img = new Image(); img.src = "/logo/afolux-logo.jpg";
  await img.decode();
  // Downscale first (max 640px wide) so pixel work is ~10x cheaper — fast, never blocks the page.
  const scale = Math.min(1, 640 / img.naturalWidth);
  const W = Math.round(img.naturalWidth * scale), H = Math.round(img.naturalHeight * scale);
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true })!; ctx.drawImage(img, 0, 0, W, H);
  const d = ctx.getImageData(0, 0, c.width, c.height); const px = d.data;
  // find bbox of bright (gold) pixels in central band
  let minx = c.width, miny = c.height, maxx = 0, maxy = 0;
  const y0 = Math.floor(c.height * 0.2), y1 = Math.floor(c.height * 0.75);
  for (let y = y0; y < y1; y++) for (let x = 0; x < c.width; x++) {
    const i = (y * c.width + x) * 4; const lum = (px[i] + px[i + 1] + px[i + 2]) / 3;
    if (lum > 48) { if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y; }
  }
  if (maxx <= minx) return c;
  const pad = 6; minx = Math.max(0, minx - pad); miny = Math.max(0, miny - pad);
  maxx = Math.min(c.width, maxx + pad); maxy = Math.min(c.height, maxy + pad);
  const out = document.createElement("canvas"); out.width = maxx - minx; out.height = maxy - miny;
  const octx = out.getContext("2d")!; const od = octx.createImageData(out.width, out.height);
  for (let y = 0; y < out.height; y++) for (let x = 0; x < out.width; x++) {
    const si = ((y + miny) * c.width + (x + minx)) * 4; const di = (y * out.width + x) * 4;
    const r = px[si], g = px[si + 1], b = px[si + 2]; const lum = (r + g + b) / 3;
    const a = Math.max(0, Math.min(255, Math.round((lum - 26) * 3.4)));
    od.data[di] = Math.min(255, r * 1.45 + 28); od.data[di + 1] = Math.min(255, g * 1.25 + 12); od.data[di + 2] = b; od.data[di + 3] = a;
  }
  octx.putImageData(od, 0, 0); return out;
}
export type ListingMediaData = {
  images: File[];
  video: File | null;
  imagesWatermarked?: boolean;
  videoThumbnail?: File | null;
};

export async function writeListingMedia(id: string, media: ListingMediaData) {
  const db = await openDB();
  return new Promise<void>((res, rej) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put({
      images: media.images,
      video: media.video,
      videoThumbnail: media.videoThumbnail ?? null,
      imagesWatermarked: media.imagesWatermarked ?? media.images.length > 0,
    }, id);
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
  });
}

export async function readListingMedia(id: string): Promise<ListingMediaData | null> {
  const db = await openDB();
  return new Promise((res, rej) => {
    const req = db.transaction(STORE).objectStore(STORE).get(id);
    req.onsuccess = () => {
      const data = req.result as ListingMediaData | undefined;
      res(data ? { ...data, videoThumbnail: data.videoThumbnail ?? null } : null);
    };
    req.onerror = () => rej(req.error);
  });
}

/** Capture a small picture from the video so the listing card has a thumbnail. */
export async function captureVideoThumbnail(file: File): Promise<File | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    let settled = false;
    const finish = (result: File | null) => {
      if (settled) return;
      settled = true;
      URL.revokeObjectURL(url);
      video.removeAttribute("src");
      resolve(result);
    };
    const draw = () => {
      try {
        const width = video.videoWidth || 640;
        const height = video.videoHeight || 360;
        const scale = Math.min(1, 640 / width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          finish(blob ? new File([blob], file.name.replace(/\.[^.]+$/, "") + "-thumb.jpg", { type: "image/jpeg" }) : null);
        }, "image/jpeg", 0.82);
      } catch {
        finish(null);
      }
    };
    video.muted = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.onloadeddata = () => {
      try { video.currentTime = Math.min(0.4, (video.duration || 1) * 0.05); } catch { draw(); }
    };
    video.onseeked = draw;
    video.onerror = () => finish(null);
    video.src = url;
    setTimeout(() => finish(null), 5000);
  });
}
