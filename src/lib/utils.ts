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
    // Keep big phone photos light: shrink anything wider than 1920px before storing.
    const scale = Math.min(1, 1920 / bmp.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bmp.width * scale));
    canvas.height = Math.max(1, Math.round(bmp.height * scale));
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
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
  videoWatermarked?: boolean;
  videoThumbnail?: File | null;
  videoThumbnailWatermarked?: boolean;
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
      videoWatermarked: media.videoWatermarked ?? false,
      videoThumbnailWatermarked: media.videoThumbnailWatermarked ?? false,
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
      res(
        data
          ? {
              ...data,
              videoThumbnail: data.videoThumbnail ?? null,
              videoWatermarked: data.videoWatermarked ?? false,
              videoThumbnailWatermarked: data.videoThumbnailWatermarked ?? false,
            }
          : null,
      );
    };
    req.onerror = () => rej(req.error);
  });
}

/**
 * Burn the AFOLUXHOMES gold logo into an uploaded video (bottom right).
 * The video is re-recorded in the browser through a canvas, so no library is needed.
 * When the browser cannot record video, the original file is returned with watermarked=false
 * and the page then shows the logo overlay on top of the video instead.
 */
export async function watermarkVideoFile(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<{ file: File; watermarked: boolean }> {
  const original = { file, watermarked: false };
  try {
    if (typeof MediaRecorder === "undefined") return original;
    const mark = await loadLogoMark();
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.src = url;
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    try {
      await new Promise<void>((resolve, reject) => {
        video.onloadedmetadata = () => resolve();
        video.onerror = () => reject(new Error("Video could not be loaded."));
        setTimeout(() => reject(new Error("Video load timed out.")), 15000);
      });
      const width = video.videoWidth || 0;
      const height = video.videoHeight || 0;
      if (!width || !height) return original;
      const scale = Math.min(1, 1280 / width);
      const w = Math.max(2, Math.round(width * scale));
      const h = Math.max(2, Math.round(height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return original;
      const mw = Math.round(w * 0.16);
      const mh = Math.round(mw * (mark.height / mark.width));
      const x = w - mw - Math.round(w * 0.03);
      const y = h - mh - Math.round(h * 0.03);
      const stream = canvas.captureStream(30);
      // Keep the sound of the original video when the browser allows it.
      try {
        const source = (video as HTMLVideoElement & {
          captureStream?: () => MediaStream;
          mozCaptureStream?: () => MediaStream;
        });
        const sourceStream = source.captureStream?.() ?? source.mozCaptureStream?.();
        sourceStream?.getAudioTracks?.().forEach((track) => stream.addTrack(track));
      } catch {
        // The video still records without sound.
      }
      const mime = [
        "video/webm;codecs=vp9,opus",
        "video/webm;codecs=vp8,opus",
        "video/webm",
        "video/mp4",
      ].find((type) => {
        try {
          return typeof MediaRecorder.isTypeSupported === "function" && MediaRecorder.isTypeSupported(type);
        } catch {
          return false;
        }
      });
      const recorder = mime ? new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 2_500_000 }) : new MediaRecorder(stream);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) chunks.push(event.data);
      };
      const stopped = new Promise<Blob>((resolve, reject) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: recorder.mimeType || mime || "video/webm" }));
        recorder.onerror = () => reject(new Error("Video recording failed."));
      });
      let frame = 0;
      let finished = false;
      const draw = () => {
        if (finished) return;
        try {
          ctx.drawImage(video, 0, 0, w, h);
          ctx.save();
          ctx.globalAlpha = 0.92;
          ctx.shadowColor = "rgba(0,0,0,.8)";
          ctx.shadowBlur = 8;
          // One transparent gold logo, bottom right — same style as pictures.
          ctx.drawImage(mark, x, y, mw, mh);
          ctx.restore();
          if (onProgress && Number.isFinite(video.duration) && video.duration > 0) {
            onProgress(Math.min(99, Math.round((video.currentTime / video.duration) * 100)));
          }
        } catch {
          // Skip a bad frame.
        }
        frame = requestAnimationFrame(draw);
      };
      const stopRecording = () => {
        if (finished) return;
        finished = true;
        cancelAnimationFrame(frame);
        try {
          recorder.stop();
        } catch {
          // The recorder already stopped.
        }
      };
      video.onended = stopRecording;
      recorder.start(1000);
      draw();
      try {
        await video.play();
      } catch {
        stopRecording();
        return original;
      }
      const durationMs = Number.isFinite(video.duration) && video.duration > 0 ? video.duration * 1000 : 60000;
      const blob = await Promise.race([
        stopped,
        new Promise<Blob>((_, reject) =>
          setTimeout(() => {
            stopRecording();
            reject(new Error("Video watermark timed out."));
          }, Math.min(durationMs + 10000, 180000)),
        ),
      ]);
      if (!blob || !blob.size) return original;
      stream.getTracks().forEach((track) => track.stop());
      const type = blob.type || mime || "video/webm";
      const ext = type.includes("mp4") ? "mp4" : "webm";
      const name = `${file.name.replace(/\.[^.]+$/, "") || "video"}-afolux.${ext}`;
      return { file: new File([blob], name, { type }), watermarked: true };
    } finally {
      URL.revokeObjectURL(url);
      video.removeAttribute("src");
    }
  } catch {
    return original;
  }
}

/** Capture a small picture from the video so the listing card has a thumbnail. */
export async function captureVideoThumbnail(file: File): Promise<File | null> {
  const list = await captureVideoThumbnails(file, 1);
  return list[0] ?? null;
}

/**
 * Pick several frames from a video and sort them best first, so the listing
 * can suggest good thumbnails automatically.
 */
export async function captureVideoThumbnails(file: File, count = 4): Promise<File[]> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    const baseName = file.name.replace(/\.[^.]+$/, "") || "video";
    const frames: { file: File; score: number; order: number }[] = [];
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      URL.revokeObjectURL(url);
      video.removeAttribute("src");
      frames.sort((a, b) => b.score - a.score || a.order - b.order);
      resolve(frames.map((item) => item.file));
    };
    const captureAt = (time: number, order: number) =>
      new Promise<void>((done) => {
        let handled = false;
        const onSeeked = () => {
          if (handled) return;
          handled = true;
          video.removeEventListener("seeked", onSeeked);
          try {
            const width = video.videoWidth || 640;
            const height = video.videoHeight || 360;
            const scale = Math.min(1, 640 / width);
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(width * scale));
            canvas.height = Math.max(1, Math.round(height * scale));
            const ctx = canvas.getContext("2d");
            if (!ctx) return done();
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            // Score: sharp edges and a well-lit frame win.
            const small = document.createElement("canvas");
            small.width = 32;
            small.height = 18;
            const sctx = small.getContext("2d", { willReadFrequently: true });
            let score = 0;
            if (sctx) {
              sctx.drawImage(canvas, 0, 0, 32, 18);
              const px = sctx.getImageData(0, 0, 32, 18).data;
              let sum = 0;
              let edges = 0;
              let prev = 0;
              for (let i = 0; i < px.length; i += 4) {
                const lum = px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114;
                sum += lum;
                if (i >= 4) edges += Math.abs(lum - prev);
                prev = lum;
              }
              const pixels = px.length / 4;
              const avg = sum / pixels;
              const sharp = edges / pixels;
              score = sharp * 2 - Math.abs(avg - 128) * 0.25;
            }
            canvas.toBlob(
              (blob) => {
                if (blob) {
                  frames.push({
                    file: new File([blob], `${baseName}-thumb-${order + 1}.jpg`, { type: "image/jpeg" }),
                    score,
                    order,
                  });
                }
                done();
              },
              "image/jpeg",
              0.82,
            );
          } catch {
            done();
          }
        };
        video.addEventListener("seeked", onSeeked);
        try {
          video.currentTime = time;
        } catch {
          handled = true;
          video.removeEventListener("seeked", onSeeked);
          done();
        }
        setTimeout(() => {
          if (!handled) {
            handled = true;
            video.removeEventListener("seeked", onSeeked);
            done();
          }
        }, 2500);
      });
    video.muted = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.onloadedmetadata = async () => {
      const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
      const spots = count <= 1 ? [0.1] : count === 2 ? [0.15, 0.5] : count === 3 ? [0.15, 0.45, 0.75] : [0.12, 0.35, 0.6, 0.82].slice(0, count);
      const times = spots.map((f) => (duration ? Math.min(Math.max(0, duration * f), Math.max(0, duration - 0.1)) : 0.2));
      for (let i = 0; i < times.length; i += 1) {
        await captureAt(times[i], i);
      }
      finish();
    };
    video.onerror = finish;
    video.src = url;
    setTimeout(finish, 14000);
  });
}
