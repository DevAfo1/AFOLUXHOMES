import { ArrowUpRight, Bot, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PROPERTY_LISTINGS, type PropertyListing } from "@/data/listings";
import { LISTING_EDITS_KEY, readListingMedia, readLocalList, readLocalMap } from "@/lib/utils";

type Props = {
  onOpen: (listing: PropertyListing) => void;
  onSeeAll: () => void;
  hidden?: boolean;
};

type BotItem = {
  listing: PropertyListing;
  image: string;
  kind: "new" | "updated" | "featured";
  time: number;
};

function timeAgo(time: number) {
  if (!time) return "";
  const diff = Date.now() - time;
  if (diff < 60_000) return "Just now";
  const mins = Math.floor(diff / 60_000);
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
}

export default function ListingBot({ onOpen, onSeeAll, hidden = false }: Props) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<BotItem[]>([]);
  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    if (hidden) return;
    let cancelled = false;

    async function load() {
      urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      urlsRef.current = [];
      try {
        const local = readLocalList<PropertyListing>("afoluxhomes.properties");
        const edits = readLocalMap<PropertyListing>(LISTING_EDITS_KEY);
        const picked: { listing: PropertyListing; kind: BotItem["kind"]; time: number }[] = [];
        local.forEach((listing) => {
          picked.push({ listing, kind: "new", time: listing.updatedAt ?? 0 });
        });
        PROPERTY_LISTINGS.forEach((base) => {
          const edit = edits[base.id];
          if (edit) picked.push({ listing: { ...base, ...edit }, kind: "updated", time: edit.updatedAt ?? 0 });
        });
        picked.sort((a, b) => b.time - a.time);
        const seen = new Set(picked.map((item) => item.listing.id));
        PROPERTY_LISTINGS.forEach((listing) => {
          if (!seen.has(listing.id)) {
            picked.push({ listing, kind: "featured", time: 0 });
            seen.add(listing.id);
          }
        });
        const top = picked.slice(0, 6);
        const withImages: BotItem[] = await Promise.all(
          top.map(async (item) => {
            let image = item.listing.image;
            if (item.listing.mediaId) {
              try {
                const media = await readListingMedia(item.listing.mediaId);
                const file = media?.images?.[0] ?? media?.videoThumbnail ?? null;
                if (file) {
                  const url = URL.createObjectURL(file);
                  urlsRef.current.push(url);
                  image = url;
                }
              } catch {
                // Use the listing image when stored media cannot be read.
              }
            }
            return { ...item, image };
          }),
        );
        if (!cancelled) setItems(withImages);
      } catch {
        if (!cancelled) setItems([]);
      }
    }

    void load();
    const onChange = () => void load();
    window.addEventListener("afoluxhomes:listings-changed", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      cancelled = true;
      window.removeEventListener("afoluxhomes:listings-changed", onChange);
      window.removeEventListener("storage", onChange);
      urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      urlsRef.current = [];
    };
  }, [hidden]);

  if (hidden) return null;

  const freshCount = items.filter((item) => item.kind !== "featured").length;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2 print:hidden">
      {open && (
        <div
          role="dialog"
          aria-label="New and updated properties"
          className="flex max-h-[min(70vh,490px)] w-[min(350px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-amber-400/25 bg-[#12100c]/97 shadow-[0_24px_60px_rgba(0,0,0,.75)] backdrop-blur-xl"
        >
          <div className="flex items-start justify-between gap-3 border-b border-amber-400/15 bg-black/40 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-amber-300 text-black">
                <Bot size={18} />
              </span>
              <div>
                <p className="text-sm font-bold text-white">AfoLux AI</p>
                <p className="text-[11px] text-stone-400">New and updated properties</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close new listings bot"
              className="rounded-full p-1.5 text-stone-300 transition hover:bg-white/10 hover:text-white"
            >
              <X size={16} />
            </button>
          </div>
          <div className="grid gap-2 overflow-y-auto p-3">
            {items.length === 0 ? (
              <p className="px-1 py-4 text-center text-sm text-stone-400">
                No properties yet. New listings will show here.
              </p>
            ) : (
              items.map((item) => (
                <button
                  key={item.listing.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onOpen(item.listing);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] p-2 text-left transition hover:border-amber-400/40 hover:bg-amber-400/[0.07]"
                >
                  \<img
                    src={item.image}
                    alt={item.listing.title}
                    loading="lazy"
                    decoding="async"
                    className="h-14 w-20 shrink-0 rounded-lg object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${
                          item.kind === "new"
                            ? "bg-emerald-400 text-black"
                            : item.kind === "updated"
                              ? "bg-amber-400 text-black"
                              : "bg-white/10 text-stone-300"
                        }`}
                      >
                        {item.kind === "new" ? "Just listed" : item.kind === "updated" ? "Updated" : "Featured"}
                      </span>
                      {item.time > 0 && (
                        <span className="truncate text-[10px] text-stone-500">{timeAgo(item.time)}</span>
                      )}
                    </span>
                    <span className="mt-1 block truncate text-sm font-semibold text-stone-100">
                      {item.listing.title}
                    </span>
                    <span className="block text-xs font-bold text-amber-300">{item.listing.price}</span>
                    <span className="block truncate text-[11px] text-stone-400">{item.listing.area}</span>
                  </span>
                </button>
              ))
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onSeeAll();
            }}
            className="flex items-center justify-center gap-1.5 border-t border-amber-400/15 bg-black/30 px-4 py-3 text-xs font-bold text-amber-200 transition hover:bg-amber-400 hover:text-black"
          >
            See all listings <ArrowUpRight size={14} />
          </button>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close new listings bot" : "Open new listings bot"}
        aria-expanded={open}
        className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-amber-300 text-black shadow-[0_10px_30px_rgba(0,0,0,.55)] ring-2 ring-black/50 transition hover:scale-105 active:scale-95"
      >
        {open ? <X size={22} /> : <Bot size={24} />}
        {!open && freshCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-400 px-1 text-[10px] font-bold text-black ring-2 ring-black">
            {freshCount > 9 ? "9+" : freshCount}
          </span>
        )}
      </button>
    </div>
  );
}
