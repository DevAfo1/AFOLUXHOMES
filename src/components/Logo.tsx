import { useEffect, useState } from "react";
import { LOGO_DATA_URI } from "@/lib/logoData";
export const LOGO_SRC = LOGO_DATA_URI;

/* --- Shared, one-time transparent-mark generation (fast, cached, non-blocking) --- */
let cachedMark: string | null = null;
let markPromise: Promise<string | null> | null = null;
const subscribers = new Set<(v: string | null) => void>();
function getMark(): Promise<string | null> {
  if (cachedMark) return Promise.resolve(cachedMark);
  if (markPromise) return markPromise;
  markPromise = (async () => {
    try {
      const { loadLogoMark } = await import("@/lib/utils");
      const canvas = await loadLogoMark();
      cachedMark = canvas.toDataURL("image/png");
    } catch { cachedMark = null; }
    subscribers.forEach((fn) => fn(cachedMark));
    return cachedMark;
  })();
  return markPromise;
}
export function useLogoMark() {
  const [url, setUrl] = useState<string | null>(cachedMark);
  useEffect(() => {
    if (cachedMark) { setUrl(cachedMark); return; }
    const fn = (v: string | null) => setUrl(v);
    subscribers.add(fn);
    getMark();
    return () => { subscribers.delete(fn); };
  }, []);
  return url;
}

export function Logo({ onClick, compact = false }: { onClick?: () => void; compact?: boolean }) {
  const mark = useLogoMark();
  return (
    <button onClick={onClick} aria-label="Afoluxhomes — home" className="flex shrink-0 items-center gap-2.5 text-left">
      <span className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-black ring-1 ring-amber-400/50 shadow-[0_0_18px_rgba(217,164,65,.35)]">
        {mark ? <img src={mark} alt="" className="h-9 w-9 object-contain" /> : <img src={LOGO_SRC} alt="AFOLUXHOMES logo" className="h-full w-full object-cover scale-[1.9] translate-y-[18%]" />}
      </span>
      {!compact && (
        <span className="leading-none">
          <span className="block text-[17px] font-extrabold tracking-[0.14em] text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200">AFOLUXHOMES</span>
          <span className="mt-1 block text-[9px] font-semibold tracking-[0.32em] text-[#a99c7d]">IBADAN · OYO · NIGERIA</span>
        </span>
      )}
    </button>
  );
}

/** Overlay watermark on every listing / neighbourhood image — transparent logo, NO background box. */
export function PhotoWatermark({ label }: { label?: string }) {
  const mark = useLogoMark();
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 z-20 flex items-end justify-end p-3">
      <span className="flex items-center gap-2 [filter:drop-shadow(0_2px_6px_rgba(0,0,0,0.85))]">
        {mark ? <img src={mark} alt="" className="h-9 w-auto max-w-[130px] object-contain" /> : <img src={LOGO_SRC} alt="" className="h-9 w-auto max-w-[130px] object-contain mix-blend-screen" />}
        <span className="text-[10px] font-bold tracking-[0.22em] text-amber-200 [text-shadow:0_1px_4px_rgba(0,0,0,0.9)]">{label || "AFOLUXHOMES"}</span>
      </span>
    </span>
  );
}

/**
 * Watermark over the TEXT area (not just a corner): large, faint, transparent gold.
 * pointer-events-none + aria-hidden + low opacity => visible over text/photos,
 * never blocks clicks/taps and never hurts readability. No background box.
 */
export function TextWatermark({ className = "" }: { className?: string }) {
  const mark = useLogoMark();
  return (
    <span aria-hidden className={`pointer-events-none absolute inset-0 z-[25] flex items-center justify-center overflow-hidden select-none ${className}`}>
      {mark
        ? <img src={mark} alt="" className="w-[min(62vw,420px)] max-w-none object-contain opacity-[0.13] [filter:drop-shadow(0_2px_10px_rgba(0,0,0,0.55))]" />
        : <img src={LOGO_SRC} alt="" className="w-[min(62vw,420px)] max-w-none object-contain opacity-[0.13] mix-blend-screen" />}
    </span>
  );
}

/** Small corner watermark — transparent, no box, subtle. */
export function SubtleWatermark({ className = "" }: { className?: string }) {
  const mark = useLogoMark();
  return (
    <span aria-hidden className={`pointer-events-none absolute z-30 select-none ${className}`}>
      {mark
        ? <img src={mark} alt="" className="h-8 w-auto max-w-[110px] object-contain opacity-75 [filter:drop-shadow(0_1px_4px_rgba(0,0,0,0.75))]" />
        : <img src={LOGO_SRC} alt="" className="h-8 w-auto max-w-[110px] object-contain opacity-75 mix-blend-screen [filter:drop-shadow(0_1px_4px_rgba(0,0,0,0.75))]" />}
    </span>
  );
}

/** Fixed, faint gold logo watermark across the whole site background. */
export function SiteWatermark() {
  const mark = useLogoMark();
  return mark ? <img aria-hidden src={mark} alt="" className="pointer-events-none fixed left-1/2 top-1/2 z-0 -z-10 w-[min(72vw,640px)] -translate-x-1/2 -translate-y-1/2 opacity-[0.055] select-none" /> : null;
}
