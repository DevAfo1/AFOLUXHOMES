import type { PropertyListing } from "@/data/listings";
import { supabase } from "@/lib/supabaseClient.js";
import {
  LISTING_EDITS_KEY,
  readListingMedia,
  readLocalList,
  readLocalMap,
  watermarkImageFile,
  watermarkVideoFile,
} from "@/lib/utils";

export type SharedMedia = {
  images: string[];
  video: string | null;
  videoThumbnail: string | null;
  imagesWatermarked?: boolean;
  videoWatermarked?: boolean;
  videoThumbnailWatermarked?: boolean;
};

export type SharedListing = PropertyListing & { media?: SharedMedia };

/**
 * Load the admin listings that are shared with every visitor.
 * Newest listing first. The list is also rotated so the home page "Featured
 * properties" window (which moves each week) always starts with the newest
 * listings. A listing saved from any device then shows on the home page at
 * once. The listing page sorts by date, so the rotation does not change it.
 */
export async function fetchSharedListings(): Promise<SharedListing[]> {
  try {
    const response = await fetch("/api/listings", { cache: "no-store" });
    if (!response.ok) return [];
    const data = (await response.json()) as { listings?: SharedListing[] };
    const list = Array.isArray(data?.listings) ? data.listings : [];
    const sorted = [...list].sort(
      (a, b) => (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0),
    );
    const slots = 9;
    if (sorted.length <= slots) return sorted;
    // Match the home page weekly window: week number * 9, wrapped by list length.
    const week = Math.floor((Math.floor(Date.now() / 864e5) + 3) / 7);
    const start = (week * slots) % sorted.length;
    const cut = sorted.length - start;
    return [...sorted.slice(cut), ...sorted.slice(0, cut)];
  } catch {
    return [];
  }
}

async function refreshAdminSession(): Promise<void> {
  try {
    await supabase.auth.refreshSession();
  } catch {
    // Use the current token when the refresh fails.
  }
}

/** Get the admin sign-in token. Refreshes it when it is old, so a long phone session still publishes. */
async function getAdminToken(forceFresh = false): Promise<string | null> {
  try {
    const { data } = await supabase.auth.getSession();
    const session = data.session;
    if (!session) return null;
    const expiresAt = typeof session.expires_at === "number" ? session.expires_at * 1000 : 0;
    if (forceFresh || (expiresAt > 0 && expiresAt < Date.now() + 60000)) {
      try {
        const { data: fresh } = await supabase.auth.refreshSession();
        if (fresh.session?.access_token) return fresh.session.access_token;
      } catch {
        // Fall back to the token we already have.
      }
    }
    return session.access_token ?? null;
  } catch {
    return null;
  }
}

async function errorText(response: Response, fallback: string) {
  try {
    const data = (await response.json()) as { error?: string };
    if (data?.error) return data.error;
  } catch {
    // Use the fallback text.
  }
  return fallback;
}

async function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Save a listing to the shared website store. Needs an admin sign-in. Tries 5 times. */
export async function saveSharedListing(listing: PropertyListing): Promise<void> {
  let lastError = "The website could not save the listing.";
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const token = await getAdminToken(attempt > 0);
    if (!token) throw new Error("Admin sign-in is required to publish a listing.");
    try {
      const response = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ listing }),
      });
      if (response.ok) return;
      lastError = await errorText(response, "The website could not save the listing.");
      if (response.status === 400) break;
      if (response.status === 401 || response.status === 403) {
        await refreshAdminSession();
        lastError = "Your admin sign-in expired. Reload the page, sign in again and save.";
      }
    } catch {
      lastError = "The connection dropped. Keep the page open and try again.";
    }
    if (attempt < 4) await wait(1200 * (attempt + 1));
  }
  throw new Error(lastError);
}

// Upload each file in one request where possible. The server accepts up to 4 MB of base64.
const CHUNK_BYTES = 2_600_000;

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      resolve(result.includes(",") ? result.slice(result.indexOf(",") + 1) : result);
    };
    reader.onerror = () => reject(new Error("The file could not be read."));
    reader.readAsDataURL(blob);
  });
}

async function uploadOne(
  listingId: string,
  kind: "image" | "video" | "video_thumb",
  index: number,
  file: File,
  onProgress?: (message: string) => void,
  imageCount = 1,
) {
  if (!file.size) return;
  const total = Math.max(1, Math.ceil(file.size / CHUNK_BYTES));
  if (onProgress) {
    const label = kind === "image" ? `picture ${index + 1} of ${imageCount}` : "video";
    onProgress(`Uploading ${label}...`);
  }
  for (let chunk = 0; chunk < total; chunk += 1) {
    const part = file.slice(chunk * CHUNK_BYTES, (chunk + 1) * CHUNK_BYTES);
    const data = await blobToBase64(part);
    let done = false;
    let uploadError = "The picture or video could not be uploaded.";
    for (let attempt = 0; attempt < 4 && !done; attempt += 1) {
      try {
        const token = await getAdminToken(attempt > 0);
        if (!token) throw new Error("Admin sign-in is required to publish pictures and videos.");
        const response = await fetch("/api/media", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            listingId,
            kind,
            index,
            mime: file.type || "application/octet-stream",
            chunk,
            total,
            data,
          }),
        });
        if (response.ok) {
          done = true;
          break;
        }
        uploadError = await errorText(response, "The picture or video could not be uploaded.");
        if (response.status === 400) break;
        if (response.status === 401 || response.status === 403) {
          await refreshAdminSession();
          uploadError = "Your admin sign-in expired. Reload the page, sign in again and save.";
        }
      } catch (error) {
        if (error instanceof Error && error.message.startsWith("Admin sign-in")) {
          uploadError = error.message;
          break;
        }
        uploadError = "The connection dropped while uploading.";
      }
      if (attempt < 3) await wait(1500 * (attempt + 1));
    }
    if (!done) throw new Error(uploadError);
  }
}

export type MediaUpload = {
  images: File[];
  video: File | null;
  videoThumbnail: File | null;
};

/** Upload the watermarked pictures, video and video thumbnail for a listing. */
export async function uploadListingMedia(
  listingId: string,
  media: MediaUpload,
  onProgress?: (message: string) => void,
): Promise<void> {
  const token = await getAdminToken();
  if (!token) throw new Error("Admin sign-in is required to publish pictures and videos.");
  for (let index = 0; index < media.images.length; index += 1) {
    await uploadOne(listingId, "image", index, media.images[index], onProgress, media.images.length);
  }
  if (media.video) await uploadOne(listingId, "video", 0, media.video, onProgress);
  if (media.videoThumbnail) {
    await uploadOne(listingId, "video_thumb", 0, media.videoThumbnail, onProgress);
  }
}

export async function fetchSharedMediaFiles(media: SharedMedia): Promise<{
  images: File[];
  video: File | null;
  videoThumbnail: File | null;
}> {
  const toFile = async (url: string, name: string, fallbackType: string) => {
    const response = await fetch(url);
    if (!response.ok) return null;
    const blob = await response.blob();
    return new File([blob], name, { type: blob.type || fallbackType });
  };
  const images: File[] = [];
  for (let index = 0; index < media.images.length; index += 1) {
    const file = await toFile(media.images[index], `image-${index + 1}.jpg`, "image/jpeg");
    if (file) images.push(file);
  }
  const video = media.video ? await toFile(media.video, "video.webm", "video/webm") : null;
  const thumb = media.videoThumbnail
    ? await toFile(media.videoThumbnail, "video-thumb.jpg", "image/jpeg")
    : null;
  return { images, video, videoThumbnail: thumb };
}

let syncInFlight: Promise<number> | null = null;

/**
 * Push the admin's browser-only listings to the shared website store.
 * Runs when an admin signs in. Each listing is saved first (small request), then its pictures and video.
 */
export async function syncLocalListingsIfAdmin(): Promise<number> {
  if (syncInFlight) return syncInFlight;
  syncInFlight = runLocalSync()
    .catch(() => 0)
    .finally(() => {
      syncInFlight = null;
    });
  return syncInFlight;
}

async function runLocalSync(): Promise<number> {
  const token = await getAdminToken();
  if (!token) return 0;
  let local: PropertyListing[] = [];
  let edits: Record<string, PropertyListing> = {};
  try {
    local = readLocalList<PropertyListing>("afoluxhomes.properties");
    edits = readLocalMap<PropertyListing>(LISTING_EDITS_KEY);
  } catch {
    return 0;
  }
  const items = [...local, ...Object.values(edits)];
  if (!items.length) return 0;
  const shared = await fetchSharedListings();
  const byId = new Map(shared.map((item) => [item.id, item]));
  let pushed = 0;
  for (const item of items) {
    const existing = byId.get(item.id);
    const sharedImages = existing?.media?.images?.length ?? 0;
    const sharedVideo = Boolean(existing?.media?.video);
    const wantImages = Math.max(item.imageCount ?? 0, 0);
    const wantVideo = Boolean(item.hasVideo);
    if (!existing) {
      try {
        // Save the listing text first so it is live on every device at once.
        await saveSharedListing(item);
        pushed += 1;
      } catch {
        continue;
      }
    } else if (sharedImages >= wantImages && (sharedVideo || !wantVideo)) {
      continue;
    }
    try {
      const needImages = !existing || sharedImages < wantImages;
      const needVideo = wantVideo && !sharedVideo;
      let images: File[] = [];
      let video: File | null = null;
      let thumb: File | null = null;
      let imagesWatermarked = false;
      let videoWatermarked = false;
      let thumbWatermarked = false;
      if (item.mediaId) {
        const media = await readListingMedia(item.mediaId);
        if (media) {
          imagesWatermarked = media.images.length > 0;
          if (needImages) {
            for (const file of media.images) {
              if (media.imagesWatermarked === true) {
                images.push(file);
              } else {
                const marked = await watermarkImageFile(file);
                if (marked === file) imagesWatermarked = false;
                images.push(marked);
              }
            }
          }
          if (needVideo && media.video) {
            if (media.videoWatermarked === true) {
              video = media.video;
              videoWatermarked = true;
            } else {
              const result = await watermarkVideoFile(media.video);
              video = result.file;
              videoWatermarked = result.watermarked;
            }
          }
          if (needVideo && media.videoThumbnail) {
            if (media.videoThumbnailWatermarked === true) {
              thumb = media.videoThumbnail;
              thumbWatermarked = true;
            } else {
              thumb = await watermarkImageFile(media.videoThumbnail);
              thumbWatermarked = thumb.name.endsWith("-afolux.jpg");
            }
          }
        }
      }
      if (images.length || video || thumb) {
        await uploadListingMedia(item.id, { images, video, videoThumbnail: thumb });
      }
      await saveSharedListing({
        ...item,
        mediaId: images.length || video ? item.mediaId : item.mediaId,
        imageCount: existing ? Math.max(sharedImages, images.length) : images.length,
        hasVideo: Boolean(video) || sharedVideo,
        imagesWatermarked: images.length ? imagesWatermarked : existing?.media?.imagesWatermarked !== false,
        videoWatermarked: video ? videoWatermarked : existing?.media?.videoWatermarked === true,
        videoThumbnailWatermarked: thumb ? thumbWatermarked : existing?.media?.videoThumbnailWatermarked === true,
      });
      pushed += 1;
    } catch {
      // The listing is already live. The rest of the pictures or the video can finish on the next load.
    }
  }
  return pushed;
}
