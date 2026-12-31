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

/** Load the admin listings that are shared with every visitor. */
export async function fetchSharedListings(): Promise<SharedListing[]> {
  try {
    const response = await fetch("/api/listings", { cache: "no-store" });
    if (!response.ok) return [];
    const data = (await response.json()) as { listings?: SharedListing[] };
    return Array.isArray(data?.listings) ? data.listings : [];
  } catch {
    return [];
  }
}

async function getAdminToken(): Promise<string | null> {
  try {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? null;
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

/** Save a listing to the shared website store. Needs an admin sign-in. Tries 4 times. */
export async function saveSharedListing(listing: PropertyListing): Promise<void> {
  let lastError = "The website could not save the listing.";
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const token = await getAdminToken();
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
    } catch {
      lastError = "The connection dropped. Check your network and try again.";
    }
    if (attempt < 3) await wait(1200 * (attempt + 1));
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
  token: string,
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
    for (let attempt = 0; attempt < 3 && !done; attempt += 1) {
      try {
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
        if (response.status === 400 || response.status === 403) break;
      } catch {
        uploadError = "The connection dropped while uploading.";
      }
      if (attempt < 2) await wait(1500 * (attempt + 1));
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
    await uploadOne(token, listingId, "image", index, media.images[index], onProgress, media.images.length);
  }
  if (media.video) await uploadOne(token, listingId, "video", 0, media.video, onProgress);
  if (media.videoThumbnail) {
    await uploadOne(token, listingId, "video_thumb", 0, media.videoThumbnail, onProgress);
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

/**
 * One-time push of the admin's old browser-only listings to the shared website store.
 * Runs only when an admin is signed in and has local listings that are not shared yet.
 */
export async function syncLocalListingsIfAdmin(): Promise<number> {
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
  const sharedIds = new Set(shared.map((item) => item.id));
  let pushed = 0;
  for (const item of items) {
    if (sharedIds.has(item.id)) continue;
    try {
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
          for (const file of media.images) {
            if (media.imagesWatermarked === true) {
              images.push(file);
            } else {
              const marked = await watermarkImageFile(file);
              if (marked === file) imagesWatermarked = false;
              images.push(marked);
            }
          }
          if (media.video) {
            if (media.videoWatermarked === true) {
              video = media.video;
              videoWatermarked = true;
            } else {
              const result = await watermarkVideoFile(media.video);
              video = result.file;
              videoWatermarked = result.watermarked;
            }
          }
          if (media.videoThumbnail) {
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
        imageCount: images.length,
        hasVideo: Boolean(video),
        imagesWatermarked,
        videoWatermarked,
        videoThumbnailWatermarked: thumbWatermarked,
      });
      pushed += 1;
    } catch {
      // Keep the other listings; the admin can save this one again from the form.
    }
  }
  return pushed;
}
