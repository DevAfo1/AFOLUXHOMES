import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flag,
  Heart,
  MapPin,
  MessageCircle,
  Pencil,
  Phone,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  PROPERTY_LISTINGS,
  type ListingPageContent,
  type PropertyListing,
} from "@/data/listings";
import { LISTING_EDITS_KEY, readLocalList, readLocalMap, readListingMedia } from "@/lib/utils";
import { parsePrice } from "@/lib/currencies";
import Reveal from "@/components/Reveal";
import PropertyMap from "@/components/PropertyMap";
import { PhotoWatermark, SubtleWatermark, TextWatermark } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import AboutPage from "@/components/AboutPage";
import OurOfficePage from "@/components/OurOfficePage";
import CareersPage from "@/components/CareersPage";
import FaqsPage from "@/components/FaqsPage";

type Props = {
  content: ListingPageContent;
  onBack: () => void;
  onOpenReviews: () => void;
  onContact: (listing: PropertyListing) => void;
  onEdit: (listing: PropertyListing) => void;
  isAdmin?: boolean;
  focusId?: string | null;
};

const FAVOURITES_KEY = "afoluxhomes.favourites";
const DEFAULT_CONTACT = "+234 816 548 5698";

function whatsappNumber(contact?: string) {
  let digits = (contact || DEFAULT_CONTACT).replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `234${digits.slice(1)}`;
  return digits || "2348165485698";
}

function priceValue(listing: PropertyListing) {
  const { amount } = parsePrice(listing.price, listing.currency);
  const value = parseFloat(amount.replace(/[^\d.]/g, ""));
  return Number.isFinite(value) ? value : 0;
}

function readFavourites(): string[] {
  try {
    const raw = localStorage.getItem(FAVOURITES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export default function ListingDetail({ content, onBack, onOpenReviews, onContact, onEdit, isAdmin = false, focusId = null }: Props) {
  const [submittedListings, setSubmittedListings] = useState<PropertyListing[]>([]);
  const [editedListings, setEditedListings] = useState<Record<string, PropertyListing>>({});
  const [storageError, setStorageError] = useState("");
  const [listingMedia, setListingMedia] = useState<
    Record<string, { images: string[]; video: string | null; imagesWatermarked?: boolean; videoThumbnail?: string | null }>
  >({});
  const [favourites, setFavourites] = useState<string[]>([]);
  const [sort, setSort] = useState<"newest" | "priceAsc" | "priceDesc">("newest");
  const [showSaved, setShowSaved] = useState(false);
  const [imageIndex, setImageIndex] = useState<Record<string, number>>({});
  const [showAllImages, setShowAllImages] = useState<Record<string, boolean>>({});
  const [showPhone, setShowPhone] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<Record<string, number>>({});

  useEffect(() => {
    try {
      setSubmittedListings(readLocalList<PropertyListing>("afoluxhomes.properties"));
      setEditedListings(readLocalMap<PropertyListing>(LISTING_EDITS_KEY));
    } catch (error) {
      setStorageError(
        error instanceof Error ? error.message : "Could not read saved listings.",
      );
    }
    setFavourites(readFavourites());
  }, []);

  useEffect(() => {
    if (!focusId) return;
    const timer = window.setTimeout(() => {
      document.getElementById(`listing-${focusId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [focusId, submittedListings.length]);

  useEffect(() => {
    let cancelled = false;
    const createdUrls: string[] = [];

    async function loadMedia() {
      const nextMedia: Record<string, { images: string[]; video: string | null; imagesWatermarked?: boolean; videoThumbnail?: string | null }> = {};
      for (const listing of submittedListings) {
        if (!listing.mediaId) continue;
        const media = await readListingMedia(listing.mediaId);
        if (!media) continue;
        const images = media.images.map((file) => {
          const url = URL.createObjectURL(file);
          createdUrls.push(url);
          return url;
        });
        const video = media.video ? URL.createObjectURL(media.video) : null;
        if (video) createdUrls.push(video);
        const videoThumbnail = media.videoThumbnail ? URL.createObjectURL(media.videoThumbnail) : null;
        if (videoThumbnail) createdUrls.push(videoThumbnail);
        nextMedia[listing.id] = { images, video, imagesWatermarked: media.imagesWatermarked, videoThumbnail };
      }
      if (!cancelled) setListingMedia(nextMedia);
    }

    if (submittedListings.length) void loadMedia();
    else setListingMedia({});

    return () => {
      cancelled = true;
      createdUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [submittedListings]);

  const allListings = [
    ...submittedListings,
    ...PROPERTY_LISTINGS.map((listing) =>
      editedListings[listing.id] ? { ...listing, ...editedListings[listing.id] } : listing,
    ),
  ];
  const visibleListings = allListings.filter((listing) => {
    const matchesCategory =
      content.category === "all" ||
      listing.type === content.category ||
      (content.category === "sale" && listing.type === "land");
    const matchesArea =
      !content.area ||
      `${listing.area} ${listing.title}`.toLowerCase().includes(content.area.toLowerCase());
    const titleSearch =
      content.title === "Duplexes"
        ? "duplex"
        : content.title === "Bungalows"
          ? "bungalow"
          : content.title === "Terraces"
            ? "terrace"
            : "";
    const matchesTitle =
      !titleSearch || listing.title.toLowerCase().includes(titleSearch);
    const matchesSaved = !showSaved || favourites.includes(listing.id);
    return matchesCategory && matchesArea && matchesTitle && matchesSaved;
  });

  const shownListings = [...visibleListings];
  if (sort === "priceAsc") shownListings.sort((a, b) => priceValue(a) - priceValue(b));
  if (sort === "priceDesc") shownListings.sort((a, b) => priceValue(b) - priceValue(a));

  function toggleFavourite(id: string) {
    setFavourites((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      try {
        localStorage.setItem(FAVOURITES_KEY, JSON.stringify(next));
      } catch {
        // Saving still works on the page when browser storage is full.
      }
      return next;
    });
  }

  function stepImage(listing: PropertyListing, total: number, direction: 1 | -1) {
    setImageIndex((current) => {
      const now = current[listing.id] ?? 0;
      return { ...current, [listing.id]: (now + direction + total) % total };
    });
  }

  if (content.title === "About Afoluxhomes") {
    return <AboutPage onBack={onBack} />;
  }
  if (content.title === "Our office") {
    return <OurOfficePage onBack={onBack} />;
  }
  if (content.title === "Careers at Afoluxhomes") {
    return <CareersPage onBack={onBack} />;
  }
  if (content.title === "Frequently asked questions") {
    return <FaqsPage onBack={onBack} />;
  }

  return (
    <main className="min-h-[70vh] bg-[#080707]">
      <section className="relative overflow-hidden bg-black text-white"><img aria-hidden src="/logo/afolux-logo.jpg" alt="" className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full object-cover opacity-10" />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <button
            onClick={onBack}
            className="mb-6 inline-flex items-center gap-2 text-sm text-stone-300 transition-colors hover:text-amber-300"
          >
            <ArrowLeft size={16} /> Back to home
          </button>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-400">
            Afoluxhomes listings
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold sm:text-5xl">
            {content.title}
          </h1>
          <p className="mt-4 max-w-2xl text-stone-300">{content.description}</p>
          {isAdmin && (
            <p className="mt-3 text-xs text-stone-400">
              Locally submitted listings are only visible in this browser. Use Edit on any property to change its details.
            </p>
          )}
          <SubtleWatermark className="right-5 top-5 opacity-60 sm:right-8" />
          <TextWatermark />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {storageError && (
          <p role="alert" className="mb-6 rounded-lg bg-red-950/60 p-4 text-sm text-red-200 ring-1 ring-red-500/30">
            Saved listings could not be loaded: {storageError}
          </p>
        )}

        {visibleListings.length > 0 && (
          <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-400/15 bg-white/[0.02] p-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-stone-300">
              <SlidersHorizontal size={14} className="text-amber-400" />
              {shownListings.length} {shownListings.length === 1 ? "property" : "properties"} found
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowSaved((value) => !value)}
                aria-pressed={showSaved}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition ${
                  showSaved
                    ? "bg-amber-400 text-black"
                    : "border border-amber-400/30 bg-amber-400/10 text-amber-200 hover:bg-amber-400 hover:text-black"
                }`}
              >
                <Heart size={13} className={showSaved ? "fill-black" : favourites.length ? "fill-amber-400 text-amber-400" : ""} />
                Saved ({favourites.length})
              </button>
              <label className="flex items-center gap-2 text-xs font-semibold text-stone-300">
                Sort
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value as "newest" | "priceAsc" | "priceDesc")}
                  aria-label="Sort properties"
                  className="h-9 rounded-full border border-amber-400/25 bg-[#12100c] px-3 text-xs font-semibold text-amber-100 outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="newest">Newest first</option>
                  <option value="priceAsc">Price: low to high</option>
                  <option value="priceDesc">Price: high to low</option>
                </select>
              </label>
            </div>
          </div>
        )}

        {shownListings.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shownListings.map((listing, index) => {
              const waLink = `https://wa.me/${whatsappNumber(listing.contact)}?text=${encodeURIComponent(
                `Hello Afoluxhomes, I want to ask about this property: ${listing.title} (${listing.area})`,
              )}`;
              const media = listingMedia[listing.id];
              const showOverlayWatermark =
                Boolean(media?.video) || !media?.images.length || media?.imagesWatermarked === false;
              const photos = media?.images.length ? media.images : [listing.image];
              const currentIndex = Math.min(imageIndex[listing.id] ?? 0, photos.length - 1);
              const hasGallery = !media?.video && photos.length > 1;
              const saved = favourites.includes(listing.id);
              const isLocal = listing.id.startsWith("local-");
              const isEdited = Boolean(editedListings[listing.id]);
              const phoneShown = Boolean(showPhone[listing.id]);
              const galleryThumbs = photos.length > 6 ? photos.slice(0, 6) : photos;
              const expanded = Boolean(showAllImages[listing.id]);
              return (
                <Reveal key={listing.id} delay={index * 80}>
                  <article
                    id={`listing-${listing.id}`}
                    className={`group flex h-full flex-col overflow-hidden rounded-[1.4rem] border bg-[#12100c] transition-all duration-500 hover:-translate-y-1 hover:shadow-xl ${
                      focusId === listing.id ? "border-amber-300 ring-2 ring-amber-400/50" : "border-amber-400/15"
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
                          onTouchStart={(event) => {
                            touchStartX.current[listing.id] = event.touches[0]?.clientX ?? 0;
                          }}
                          onTouchEnd={(event) => {
                            if (!hasGallery) return;
                            const start = touchStartX.current[listing.id];
                            const end = event.changedTouches[0]?.clientX ?? start;
                            if (start === undefined) return;
                            const delta = end - start;
                            if (Math.abs(delta) > 40) stepImage(listing, photos.length, delta < 0 ? 1 : -1);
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
                        onClick={() => toggleFavourite(listing.id)}
                        aria-label={saved ? `Remove ${listing.title} from saved` : `Save ${listing.title}`}
                        aria-pressed={saved}
                        className={`absolute right-3 top-3 z-30 rounded-full p-2 ring-1 backdrop-blur transition ${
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
                          className="absolute right-3 top-14 z-30 inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3 py-1.5 text-xs font-bold text-amber-200 ring-1 ring-amber-300/40 backdrop-blur transition hover:bg-amber-400 hover:text-black"
                        >
                          <Pencil size={13} /> Edit
                        </button>
                      )}
                      {hasGallery && (
                        <>
                          <button
                            type="button"
                            onClick={() => stepImage(listing, photos.length, -1)}
                            aria-label="Previous photo"
                            className="absolute left-3 top-1/2 z-30 -translate-y-1/2 rounded-full bg-black/70 p-2 text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-amber-400 hover:text-black"
                          >
                            <ChevronLeft size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => stepImage(listing, photos.length, 1)}
                            aria-label="Next photo"
                            className="absolute right-3 top-1/2 z-30 -translate-y-1/2 rounded-full bg-black/70 p-2 text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-amber-400 hover:text-black"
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
                      <h2 className="mt-1 font-semibold text-stone-100">{listing.title}</h2>
                      <p className="mt-2 flex items-center gap-2 text-sm text-stone-400">
                        <MapPin size={14} /> {listing.area}
                      </p>
                      {listing.address && (
                        <p className="mt-1 text-xs leading-5 text-stone-400">{listing.address}</p>
                      )}
                      {listing.description && (
                        <p className="mt-3 text-sm leading-6 text-stone-400">
                          {listing.description}
                        </p>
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
                                onClick={() => setImageIndex((current) => ({ ...current, [listing.id]: imageIdx }))}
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
                              onClick={() => setShowAllImages((current) => ({ ...current, [listing.id]: !expanded }))}
                              className="mt-2 text-xs font-semibold text-amber-300 underline-offset-2 hover:underline"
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
                          onClick={() => onContact(listing)}
                          className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/10 px-3.5 py-2 text-xs font-bold text-amber-200 transition hover:bg-amber-400 hover:text-black"
                        >
                          <Phone size={14} /> Contact about this property
                          <ArrowUpRight size={13} />
                        </button>
                        <a
                          href={waLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-3.5 py-2 text-xs font-bold text-black transition hover:brightness-95"
                        >
                          <MessageCircle size={14} /> WhatsApp
                        </a>
                        <button
                          type="button"
                          onClick={() => setShowPhone((current) => ({ ...current, [listing.id]: !current[listing.id] }))}
                          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-3.5 py-2 text-xs font-bold text-stone-200 transition hover:border-amber-300 hover:text-amber-200"
                        >
                          <Phone size={13} /> {phoneShown ? listing.contact || DEFAULT_CONTACT : "Show phone number"}
                        </button>
                      </div>
                      <p className="mt-3 text-[11px] text-stone-500">
                        Listing ref: {listing.id}
                      </p>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        ) : showSaved && visibleListings.length === 0 && favourites.length === 0 ? (
          <div className="mb-6 rounded-lg border border-amber-400/20 bg-amber-400/5 p-4 text-sm text-amber-100">
            You have not saved any property yet. Tap the heart on a listing to save it.
          </div>
        ) : (
          <div className="rounded-[1.4rem] border border-dashed border-amber-400/25 bg-white/[0.03] px-6 py-12 text-center">
            <h2 className="font-serif text-2xl font-bold text-white">
              No matching properties yet
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-stone-400">
              Contact our local team or share a review while we help you find the right property.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <a href="tel:+2348165485698">
                <Button className="bg-gradient-to-r from-amber-500 to-amber-300 text-black font-bold">
                  <Phone size={15} className="mr-2" /> Call an agent
                </Button>
              </a>
              <Button variant="outline" onClick={onOpenReviews}>
                Read reviews
              </Button>
            </div>
          </div>
        )}

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-amber-400/15 bg-white/[0.02] p-5">
            <p className="flex items-center gap-2 text-sm font-bold text-amber-200">
              <ShieldCheck size={16} /> Safety tips
            </p>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-stone-300">
              <li className="flex gap-2"><CheckCircle2 size={15} className="mt-1 shrink-0 text-amber-400" /> Meet the agent or owner in a safe public place.</li>
              <li className="flex gap-2"><CheckCircle2 size={15} className="mt-1 shrink-0 text-amber-400" /> Check the title papers and survey before you pay any money.</li>
              <li className="flex gap-2"><CheckCircle2 size={15} className="mt-1 shrink-0 text-amber-400" /> Visit the property yourself before you pay a deposit.</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-amber-400/15 bg-white/[0.02] p-5">
            <p className="flex items-center gap-2 text-sm font-bold text-amber-200">
              <Flag size={16} /> Something wrong with a listing?
            </p>
            <p className="mt-3 text-sm leading-6 text-stone-300">
              Tell our team if a price looks wrong, a photo is missing, or a listing looks fake. We check every report.
            </p>
            <a
              href="mailto:afoluxhomes@gmail.com?subject=Report%20a%20listing"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-amber-300 underline-offset-4 hover:text-amber-100 hover:underline"
            >
              Report a listing <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
