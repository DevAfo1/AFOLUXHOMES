import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Clock, Heart, MapPin, MessageCircle, Pencil, Phone, Search, Share2, ShieldCheck } from "lucide-react";
import { useRef, useState } from "react";
import type { PropertyListing } from "@/data/listings";
import PropertyMap from "@/components/PropertyMap";
import { PhotoWatermark } from "@/components/Logo";

export type CardMedia = {
  images: string[];
  video: string | null;
  imagesWatermarked?: boolean;
  videoWatermarked?: boolean;
  videoThumbnail?: string | null;
};

const FALLBACK_IMAGE = "/logo/afolux-logo.jpg";
const DEFAULT_CONTACT = "+234 816 548 5698";

type Props = {
  listing: PropertyListing;
  media?: CardMedia;
  view: "grid" | "list";
  activeFocus: string | null;
  saved: boolean;
  inCompare: boolean;
  compareFull: boolean;
  isLocal: boolean;
  isEdited: boolean;
  phoneShown: boolean;
  imageIndex: number;
  expanded: boolean;
  shareLabel?: string;
  posted: string;
  isAdmin: boolean;
  waLink: string;
  onToggleFavourite: (id: string) => void;
  onStepImage: (listing: PropertyListing, total: number, direction: 1 | -1) => void;
  onSetImageIndex: (id: string, idx: number) => void;
  onRemember: (id: string) => void;
  onToggleShowAll: (id: string) => void;
  onTogglePhone: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onShare: (listing: PropertyListing) => void;
  onSimilar: (listing: PropertyListing) => void;
  onView: (listing: PropertyListing) => void;
  onContact: (listing: PropertyListing) => void;
  onEdit: (listing: PropertyListing) => void;
};

export default function ListingCard({
  listing,
  media,
  view,
  activeFocus,
  saved,
  inCompare,
  compareFull,
  isLocal,
  isEdited,
  phoneShown,
  imageIndex,
  expanded,
  shareLabel,
  posted,
  isAdmin,
  waLink,
  onToggleFavourite,
  onStepImage,
  onSetImageIndex,
  onRemember,
  onToggleShowAll,
  onTogglePhone,
  onToggleCompare,
  onShare,
  onSimilar,
  onView,
  onContact,
  onEdit,
}: Props) {
  const touchRef = useRef(0);
  const [descOpen, setDescOpen] = useState(false);
  // Uploaded files already carry a burned-in logo. Only add the on-screen logo
  // when the file has no burned-in logo (sample photos, old uploads, or a browser
  // that could not record the video watermark).
  const showOverlayWatermark = media?.video
    ? media.videoWatermarked !== true
    : !media?.images.length || media?.imagesWatermarked === false;
  const photos = media?.images.length ? media.images : [listing.image || FALLBACK_IMAGE];
  const currentIndex = Math.min(imageIndex, photos.length - 1);
  const hasGallery = !media?.video && photos.length > 1;
  const galleryThumbs = photos.length > 6 ? photos.slice(0, 6) : photos;

  return (
    <>
{view === "grid" ? (
      <article
        id={`listing-${listing.id}`}
        className={`group flex h-full flex-col overflow-hidden rounded-[1.4rem] border bg-[#12100c] transition-all duration-500 hover:-translate-y-1 hover:shadow-xl ${
          activeFocus === listing.id ? "border-amber-300 ring-2 ring-amber-400/50" : "border-amber-400/15"
        }`}
      >
        <div className="relative h-60 overflow-hidden">
          {media?.video ? (
            <video
              src={media.video ?? undefined}
              poster={media.videoThumbnail ?? undefined}
              controls
              preload="metadata"
              className="h-full w-full bg-black object-cover"
            />
          ) : (
            <img
              src={photos[currentIndex]}
              alt={`${listing.title} photo ${currentIndex + 1}`}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              onError={(event) => {
                if (event.currentTarget.src.endsWith(FALLBACK_IMAGE)) return;
                event.currentTarget.src = FALLBACK_IMAGE;
              }}
              onTouchStart={(event) => {
                touchRef.current = event.touches[0]?.clientX ?? 0;
              }}
              onTouchEnd={(event) => {
                if (!hasGallery) return;
                const start = touchRef.current;
                const end = event.changedTouches[0]?.clientX ?? start;
                if (start === undefined) return;
                const delta = end - start;
                if (Math.abs(delta) > 40) onStepImage(listing, photos.length, delta < 0 ? 1 : -1);
              }}
            />
          )}
          <span className="absolute left-4 top-4 z-30 rounded-full bg-black/70 ring-1 ring-amber-300/40 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-300 backdrop-blur">
            {listing.tag}
          </span>
          {isLocal && (
            <span className="absolute left-4 top-14 z-30 rounded-full bg-emerald-500/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-black">
              Just added
            </span>
          )}
          {isEdited && !isLocal && (
            <span className="absolute left-4 top-14 z-30 rounded-full bg-amber-400/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-black">
              Updated
            </span>
          )}
          <button
            type="button"
            onClick={() => onToggleFavourite(listing.id)}
            aria-label={saved ? `Remove ${listing.title} from saved` : `Save ${listing.title}`}
            aria-pressed={saved}
            className={`absolute right-3 top-3 z-30 rounded-full p-3 ring-1 backdrop-blur transition ${
              saved
                ? "bg-amber-400 text-black ring-amber-300"
                : "bg-black/70 text-stone-200 ring-white/20 hover:bg-amber-400 hover:text-black"
            }`}
          >
            <Heart size={15} className={saved ? "fill-black" : ""} />
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => onEdit(listing)}
              aria-label={`Edit ${listing.title}`}
              className="absolute right-3 top-14 z-30 inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3.5 py-2 text-xs font-bold text-amber-200 ring-1 ring-amber-300/40 backdrop-blur transition hover:bg-amber-400 hover:text-black"
            >
              <Pencil size={13} /> Edit
            </button>
          )}
          {hasGallery && (
            <>
              <button
                type="button"
                onClick={() => onStepImage(listing, photos.length, -1)}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 z-30 -translate-y-1/2 rounded-full bg-black/70 p-2.5 text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-amber-400 hover:text-black"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => onStepImage(listing, photos.length, 1)}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 z-30 -translate-y-1/2 rounded-full bg-black/70 p-2.5 text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-amber-400 hover:text-black"
              >
                <ChevronRight size={16} />
              </button>
              <span className="absolute bottom-3 left-4 z-30 rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-bold text-white ring-1 ring-white/15 backdrop-blur">
                {currentIndex + 1} / {photos.length}
              </span>
            </>
          )}
          {showOverlayWatermark && <PhotoWatermark />}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <p className="font-serif text-xl font-bold text-white">
            {listing.price}
          </p>
          <button
            type="button"
            onClick={() => onView(listing)}
            className="mt-1 block w-full rounded-lg py-1 text-left font-semibold text-stone-100 underline-offset-2 hover:text-amber-200 hover:underline"
          >
            {listing.title}
          </button>
          <p className="mt-2 flex items-center gap-2 text-sm text-stone-400">
            <MapPin size={14} /> {listing.area}
          </p>
          {listing.address && (
            <p className="mt-1 text-xs leading-5 text-stone-400">{listing.address}</p>
          )}
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-stone-500">
            <Clock size={12} /> {posted}
          </p>
          {listing.description && (
            <div className="mt-3">
              <p className={`whitespace-pre-line break-words text-sm leading-6 text-stone-400 ${descOpen ? "" : "line-clamp-4"}`}>
                {listing.description}
              </p>
              {listing.description.length > 200 && (
                <button
                  type="button"
                  onClick={() => setDescOpen((value) => !value)}
                  className="mt-1 inline-flex items-center rounded-full py-2 pr-2 text-xs font-bold text-amber-300 underline-offset-2 hover:text-amber-100 hover:underline"
                >
                  {descOpen ? "Show less" : "Read full description"}
                </button>
              )}
            </div>
          )}
          <PropertyMap
            address={[listing.address, listing.area, "Nigeria"].filter(Boolean).join(", ")}
            title={listing.title}
          />
          {photos.length > 1 && (
            <div className="mt-4">
              <div className="grid grid-cols-3 gap-2">
                {(expanded ? photos : galleryThumbs).map((url, imageIdx) => (
                  <button
        key={`${url}-${imageIdx}`}
        type="button"
        onClick={() => {
          onSetImageIndex(listing.id, imageIdx);
          onRemember(listing.id);
        }}
        aria-label={`Show photo ${imageIdx + 1} of ${listing.title}`}
        className={`h-20 w-full overflow-hidden rounded-lg ring-1 transition ${
          !media?.video && imageIdx === currentIndex
            ? "ring-2 ring-amber-400"
            : "ring-white/10 hover:ring-amber-300/60"
        }`}
                  >
        <img
          src={url}
          alt={`${listing.title} view ${imageIdx + 1}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
                  </button>
                ))}
              </div>
              {photos.length > 6 && (
                <button
                  type="button"
                  onClick={() => onToggleShowAll(listing.id)}
                  className="mt-2 inline-flex w-full items-center justify-center rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-2.5 text-xs font-bold text-amber-200 transition hover:bg-amber-400 hover:text-black"
                >
                  {expanded ? "Show fewer photos" : `Show all ${photos.length} photos`}
                </button>
              )}
            </div>
          )}
          {listing.beds > 0 && (
            <p className="mt-4 border-t border-white/[0.07] pt-4 text-sm text-stone-400">
              {listing.beds} beds <span className="mx-2 text-stone-600">|</span>
              {listing.baths} baths
            </p>
          )}
          <p className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
            <ShieldCheck size={14} /> Verified by Afoluxhomes agent
          </p>
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
            <button
              type="button"
              onClick={() => {
                onRemember(listing.id);
                onContact(listing);
              }}
              className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/10 px-4 py-2.5 text-xs font-bold text-amber-200 transition hover:bg-amber-400 hover:text-black"
            >
              <Phone size={14} /> Contact about this property
              <ArrowUpRight size={13} />
            </button>
            <a
              href={waLink}
              target="_blank"
              rel="noreferrer"
              onClick={() => onRemember(listing.id)}
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-xs font-bold text-black transition hover:brightness-95"
            >
              <MessageCircle size={14} /> WhatsApp
            </a>
            <button
              type="button"
              onClick={() => onTogglePhone(listing.id)}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-4 py-2.5 text-xs font-bold text-stone-200 transition hover:border-amber-300 hover:text-amber-200"
            >
              <Phone size={13} /> {phoneShown ? listing.contact || DEFAULT_CONTACT : "Show phone number"}
            </button>
            <button
              type="button"
              onClick={() => void onShare(listing)}
              aria-label={`Share ${listing.title}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-4 py-2.5 text-xs font-bold text-stone-200 transition hover:border-amber-300 hover:text-amber-200"
            >
              {shareLabel === "Link copied" || shareLabel === "Shared" ? <Check size={13} /> : <Share2 size={13} />}
              {shareLabel || "Share"}
            </button>
            <button
              type="button"
              onClick={() => onSimilar(listing)}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-4 py-2.5 text-xs font-bold text-stone-200 transition hover:border-amber-300 hover:text-amber-200"
            >
              <Search size={13} /> Similar
            </button>
            <label className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.04] px-4 py-2.5 text-xs font-bold text-stone-200 transition hover:border-amber-300 hover:text-amber-200">
              <input
                type="checkbox"
                checked={inCompare}
                disabled={compareFull}
                onChange={() => onToggleCompare(listing.id)}
                aria-label={`Compare ${listing.title}`}
                className="h-4 w-4 accent-amber-400"
              />
              Compare
            </label>
          </div>
          <p className="mt-3 text-[11px] text-stone-500">
            Listing ref: {listing.id}
          </p>
        </div>
      </article>
      ) : (
      <article
        id={`listing-${listing.id}`}
        className={`group flex gap-3 rounded-[1.4rem] border bg-[#12100c] p-3 transition-all sm:gap-4 sm:p-4 ${
          activeFocus === listing.id ? "border-amber-300 ring-2 ring-amber-400/50" : "border-amber-400/15"
        }`}
      >
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-black sm:h-36 sm:w-48">
          {media?.video ? (
            <video
              src={media.video ?? undefined}
              poster={media.videoThumbnail ?? undefined}
              controls
              preload="none"
              className="h-full w-full object-cover"
            />
          ) : (
            <img
              src={photos[currentIndex]}
              alt={`${listing.title} photo`}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
              onError={(event) => {
                if (event.currentTarget.src.endsWith(FALLBACK_IMAGE)) return;
                event.currentTarget.src = FALLBACK_IMAGE;
              }}
            />
          )}
          <span className="absolute left-1.5 top-1.5 z-30 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300 ring-1 ring-amber-300/40">
            {listing.tag}
          </span>
          {showOverlayWatermark && <PhotoWatermark compact />}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="font-serif text-lg font-bold text-white">{listing.price}</p>
          <button
            type="button"
            onClick={() => onView(listing)}
            className="mt-0.5 text-left font-semibold text-stone-100 underline-offset-2 hover:text-amber-200 hover:underline"
          >
            {listing.title}
          </button>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-stone-400">
            <MapPin size={13} /> {listing.area}
          </p>
          <p className="mt-1 text-sm text-stone-400">
            {listing.beds ?? 0} beds <span className="mx-1.5 text-stone-600">|</span> {listing.baths ?? 0} baths
          </p>
          {listing.description && (
            <p className="mt-1 line-clamp-2 text-sm leading-6 text-stone-400">{listing.description}</p>
          )}
          <p className="mt-1 flex items-center gap-1.5 text-[11px] text-stone-500">
            <Clock size={12} /> {posted}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
            <ShieldCheck size={14} /> Verified by Afoluxhomes agent
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleFavourite(listing.id)}
              aria-label={saved ? `Remove ${listing.title} from saved` : `Save ${listing.title}`}
              aria-pressed={saved}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-xs font-bold transition ${
                saved
                  ? "bg-amber-400 text-black"
                  : "border border-white/20 bg-white/[0.04] text-stone-200 hover:border-amber-300 hover:text-amber-200"
              }`}
            >
              <Heart size={13} className={saved ? "fill-black" : ""} /> {saved ? "Saved" : "Save"}
            </button>
            <a
              href={waLink}
              target="_blank"
              rel="noreferrer"
              onClick={() => onRemember(listing.id)}
              aria-label={`WhatsApp about ${listing.title}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3.5 py-2.5 text-xs font-bold text-black transition hover:brightness-95"
            >
              <MessageCircle size={13} /> WhatsApp
            </a>
            <button
              type="button"
              onClick={() => void onShare(listing)}
              aria-label={`Share ${listing.title}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.04] px-3.5 py-2.5 text-xs font-bold text-stone-200 transition hover:border-amber-300 hover:text-amber-200"
            >
              {shareLabel === "Link copied" || shareLabel === "Shared" ? <Check size={13} /> : <Share2 size={13} />}
              {shareLabel || "Share"}
            </button>
            <button
              type="button"
              onClick={() => onSimilar(listing)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.04] px-3.5 py-2.5 text-xs font-bold text-stone-200 transition hover:border-amber-300 hover:text-amber-200"
            >
              <Search size={13} /> Similar
            </button>
            <label className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.04] px-3.5 py-2.5 text-xs font-bold text-stone-200 transition hover:border-amber-300 hover:text-amber-200">
              <input
                type="checkbox"
                checked={inCompare}
                disabled={compareFull}
                onChange={() => onToggleCompare(listing.id)}
                aria-label={`Compare ${listing.title}`}
                className="h-4 w-4 accent-amber-400"
              />
              Compare
            </label>
          </div>
          <p className="mt-2 text-[11px] text-stone-500">Listing ref: {listing.id}</p>
        </div>
      </article>
      )}
    </>
  );
}
