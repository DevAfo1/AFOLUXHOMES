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
