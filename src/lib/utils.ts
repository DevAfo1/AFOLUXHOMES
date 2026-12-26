import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function readLocalList<T>(key: string): T[] {
  const stored = window.localStorage.getItem(key);
  if (!stored) return [];

  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed)) {
    throw new Error(`Saved ${key} data is not a list.`);
  }
  return parsed as T[];
}

export function writeLocalList<T>(key: string, values: T[]) {
  window.localStorage.setItem(key, JSON.stringify(values));
}

export type StoredListingMedia = {
  images: File[];
  video: File | null;
};

function openMediaDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("afoluxhomes-media", 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains("media")) {
        database.createObjectStore("media");
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open media storage."));
  });
}

export async function writeListingMedia(id: string, media: StoredListingMedia) {
  const database = await openMediaDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction("media", "readwrite");
    transaction.objectStore("media").put(media, id);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () =>
      reject(transaction.error ?? new Error("Could not save listing media."));
  });
  database.close();
}

export async function readListingMedia(id: string): Promise<StoredListingMedia | null> {
  const database = await openMediaDatabase();
  const media = await new Promise<StoredListingMedia | null>((resolve, reject) => {
    const transaction = database.transaction("media", "readonly");
    const request = transaction.objectStore("media").get(id);
    request.onsuccess = () => resolve(request.result ?? null);
    request.onerror = () =>
      reject(request.error ?? new Error("Could not read listing media."));
  });
  database.close();
  return media;
}
