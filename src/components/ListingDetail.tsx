import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  Flag,
  Heart,
  LayoutGrid,
  List,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  PROPERTY_LISTINGS,
  type ListingPageContent,
  type PropertyListing,
  type PropertyType,
} from "@/data/listings";
import { LISTING_EDITS_KEY, readLocalList, readLocalMap, readListingMedia } from "@/lib/utils";
import { parsePrice } from "@/lib/currencies";
import { OFFICE_ADDRESS } from "@/lib/companyLinks";
import Reveal from "@/components/Reveal";
import ListingCard, { type CardMedia } from "@/components/ListingCard";
import { fetchSharedListings, type SharedListing } from "@/lib/sharedListings";
import { SubtleWatermark, TextWatermark } from "@/components/Logo";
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

type SortKey = "newest" | "priceAsc" | "priceDesc" | "bedsDesc" | "pricePerBed";
type ListingView = "grid" | "list";

const FAVOURITES_KEY = "afoluxhomes.favourites";
const RECENT_KEY = "afoluxhomes.recentlyViewed";
const MAX_RECENT = 8;
const MAX_COMPARE = 3;
const DEFAULT_CONTACT = "+234 816 548 5698";
const FALLBACK_IMAGE = "/logo/afolux-logo.jpg";

const TYPE_KEYS: PropertyType[] = ["sale", "rent", "land", "commercial", "shortlet"];
const TYPE_LABELS: Record<PropertyType, string> = {
  sale: "For Sale",
  rent: "For Rent",
  land: "Land",
  commercial: "Commercial",
  shortlet: "Shortlet",
};

function whatsappNumber(contact?: string) {
  let digits = (contact || DEFAULT_CONTACT).replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `234${digits.slice(1)}`;
  return digits || "2348165485698";
}

function priceValue(listing: PropertyListing) {
  const { amount } = parsePrice(listing.price || "", listing.currency);
  const value = parseFloat(amount.replace(/[^\d.]/g, ""));
  return Number.isFinite(value) ? value : 0;
}

function timeAgo(time: number) {
  const diff = Math.max(0, Date.now() - time);
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "1 day ago";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return months === 1 ? "1 month ago" : `${months} months ago`;
  const years = Math.floor(months / 12);
  return years === 1 ? "1 year ago" : `${years} years ago`;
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

function readRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string").slice(0, MAX_RECENT) : [];
  } catch {
    return [];
  }
}

function copyTextFallback(text: string) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  document.execCommand("copy");
  document.body.removeChild(area);
}

export default function ListingDetail({ content, onBack, onOpenReviews, onContact, onEdit, isAdmin = false, focusId = null }: Props) {
  const [submittedListings, setSubmittedListings] = useState<PropertyListing[]>([]);
  const [sharedListings, setSharedListings] = useState<SharedListing[]>([]);
  const [editedListings, setEditedListings] = useState<Record<string, PropertyListing>>({});
  const [storageError, setStorageError] = useState("");
  const [listingMedia, setListingMedia] = useState<Record<string, CardMedia>>({});
  const [favourites, setFavourites] = useState<string[]>([]);
  const [sort, setSort] = useState<SortKey>("newest");
  const [showSaved, setShowSaved] = useState(false);
  const [imageIndex, setImageIndex] = useState<Record<string, number>>({});
  const [showAllImages, setShowAllImages] = useState<Record<string, boolean>>({});
  const [showPhone, setShowPhone] = useState<Record<string, boolean>>({});

  // Jiji-style additions
  const [keyword, setKeyword] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minBeds, setMinBeds] = useState(0);
  const [minBaths, setMinBaths] = useState(0);
  const [typeFilter, setTypeFilter] = useState<PropertyType | "all">("all");
  const [areaFilter, setAreaFilter] = useState("");
  const [view, setView] = useState<ListingView>("grid");
  const [sellerOnly, setSellerOnly] = useState(false);
  const [similarTo, setSimilarTo] = useState<PropertyListing | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [focusLocal, setFocusLocal] = useState<string | null>(null);
  const [shareMsg, setShareMsg] = useState<Record<string, string>>({});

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
    setRecentIds(readRecent());
  }, []);

  function rememberViewed(id: string) {
    setRecentIds((current) => {
      if (current[0] === id) return current;
      const next = [id, ...current.filter((item) => item !== id)].slice(0, MAX_RECENT);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // The strip still works for this visit when browser storage is full.
      }
      return next;
    });
  }

  useEffect(() => {
    if (focusId) rememberViewed(focusId);
  }, [focusId]);

  const activeFocus = focusId ?? focusLocal;
  useEffect(() => {
    if (!activeFocus) return;
    const timer = window.setTimeout(() => {
      document.getElementById(`listing-${activeFocus}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [activeFocus, submittedListings.length, typeFilter, showSaved, similarTo, sellerOnly, areaFilter]);

  useEffect(() => {
    if (!showCompare) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowCompare(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showCompare]);

  useEffect(() => {
    let cancelled = false;
    const loadShared = async () => {
      const listings = await fetchSharedListings();
      if (!cancelled) setSharedListings(listings);
    };
    void loadShared();
    const onChange = () => void loadShared();
    window.addEventListener("afoluxhomes:listings-changed", onChange);
    return () => {
      cancelled = true;
      window.removeEventListener("afoluxhomes:listings-changed", onChange);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const createdUrls: string[] = [];

    async function loadMedia() {
      const nextMedia: Record<string, CardMedia> = {};
      for (const listing of sharedListings) {
        if (!listing.media) continue;
        nextMedia[listing.id] = {
          images: listing.media.images,
          video: listing.media.video,
          imagesWatermarked: listing.media.imagesWatermarked,
          videoWatermarked: listing.media.videoWatermarked,
          videoThumbnail: listing.media.videoThumbnail,
        };
      }
      const sharedIds = new Set(sharedListings.map((listing) => listing.id));
      for (const listing of submittedListings) {
        if (sharedIds.has(listing.id) || !listing.mediaId) continue;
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
        nextMedia[listing.id] = {
          images,
          video,
          imagesWatermarked: media.imagesWatermarked,
          videoWatermarked: media.videoWatermarked,
          videoThumbnail,
        };
      }
      if (!cancelled) setListingMedia(nextMedia);
    }

    if (submittedListings.length || sharedListings.length) void loadMedia();
    else setListingMedia({});

    return () => {
      cancelled = true;
      createdUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [submittedListings, sharedListings]);

  const sharedIds = new Set(sharedListings.map((listing) => listing.id));
  const allListings: PropertyListing[] = [];
  const seenListingIds = new Set<string>();
  for (const listing of sharedListings) {
    seenListingIds.add(listing.id);
    allListings.push(listing);
  }
  for (const listing of [
    ...submittedListings,
    ...PROPERTY_LISTINGS.map((base) =>
      editedListings[base.id] ? { ...base, ...editedListings[base.id] } : base,
    ),
  ]) {
    if (seenListingIds.has(listing.id)) continue;
    seenListingIds.add(listing.id);
    allListings.push(listing);
  }

  // Listings that belong to this page (category / area / title from the menu).
  const pageListings = allListings.filter((listing) => {
    const matchesCategory =
      content.category === "all" ||
      listing.type === content.category ||
      (content.category === "sale" && listing.type === "land");
    const matchesArea =
      !content.area ||
      `${listing.area ?? ""} ${listing.title ?? ""}`.toLowerCase().includes(content.area.toLowerCase());
    const titleSearch =
      content.title === "Duplexes"
        ? "duplex"
        : content.title === "Bungalows"
          ? "bungalow"
          : content.title === "Terraces"
            ? "terrace"
            : "";
    const matchesTitle =
      !titleSearch || (listing.title ?? "").toLowerCase().includes(titleSearch);
    return matchesCategory && matchesArea && matchesTitle;
  });

  const savedScope = pageListings.filter((listing) => !showSaved || favourites.includes(listing.id));

  const parsedMin = minPrice.trim() === "" ? null : Number(minPrice);
  const parsedMax = maxPrice.trim() === "" ? null : Number(maxPrice);
  const minValue = parsedMin !== null && Number.isFinite(parsedMin) ? parsedMin : null;
  const maxValue = parsedMax !== null && Number.isFinite(parsedMax) ? parsedMax : null;

  function matchesFilters(listing: PropertyListing, skipType = false) {
    const query = keyword.trim().toLowerCase();
    if (query) {
      const haystack = `${listing.title ?? ""} ${listing.area ?? ""} ${listing.description ?? ""}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    const price = priceValue(listing);
    if (minValue !== null && price < minValue) return false;
    if (maxValue !== null && price > maxValue) return false;
    if (minBeds > 0 && (listing.beds ?? 0) < minBeds) return false;
    if (minBaths > 0 && (listing.baths ?? 0) < minBaths) return false;
    if (!skipType && typeFilter !== "all" && listing.type !== typeFilter) return false;
    if (areaFilter && listing.area !== areaFilter) return false;
    if (similarTo && listing.id !== similarTo.id) {
      const sameArea =
        (listing.area ?? "").trim().toLowerCase() === (similarTo.area ?? "").trim().toLowerCase();
      const sameType = listing.type === similarTo.type;
      if (!sameArea && !sameType) return false;
    }
    return true;
  }

  const withoutType = savedScope.filter((listing) => matchesFilters(listing, true));
  const visibleListings = withoutType.filter(
    (listing) => typeFilter === "all" || listing.type === typeFilter,
  );

  const typeCounts = TYPE_KEYS.map((type) => ({
    type,
    label: TYPE_LABELS[type],
    count: withoutType.filter((listing) => listing.type === type).length,
  }));
  const shownChips = typeCounts.filter((item) => item.count > 0 || item.type === typeFilter);

  const areaOptions = Array.from(new Set(pageListings.map((listing) => listing.area).filter(Boolean))).sort((a, b) =>
    a.localeCompare(b),
  );

  const activeFilterCount = [
    keyword.trim() !== "",
    minPrice.trim() !== "",
    maxPrice.trim() !== "",
    minBeds > 0,
    minBaths > 0,
    typeFilter !== "all",
    areaFilter !== "",
    sellerOnly,
    similarTo !== null,
  ].filter(Boolean).length;

  const shownListings = [...visibleListings];
  if (sort === "priceAsc") shownListings.sort((a, b) => priceValue(a) - priceValue(b));
  if (sort === "priceDesc") shownListings.sort((a, b) => priceValue(b) - priceValue(a));
  if (sort === "newest") shownListings.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
  if (sort === "bedsDesc") {
    shownListings.sort((a, b) => (b.beds ?? 0) - (a.beds ?? 0) || priceValue(a) - priceValue(b));
  }
  if (sort === "pricePerBed") {
    const perBed = (listing: PropertyListing) => {
      const beds = listing.beds ?? 0;
      if (beds <= 0) return Number.POSITIVE_INFINITY;
      const price = priceValue(listing);
      return price > 0 ? price / beds : Number.POSITIVE_INFINITY;
    };
    shownListings.sort((a, b) => perBed(a) - perBed(b));
  }

  const recentListings = recentIds
    .map((id) => pageListings.find((listing) => listing.id === id))
    .filter((listing): listing is PropertyListing => Boolean(listing));

  const compareListings = compareIds
    .map((id) => allListings.find((listing) => listing.id === id))
    .filter((listing): listing is PropertyListing => Boolean(listing));

  function coverImage(listing: PropertyListing) {
    const media = listingMedia[listing.id];
    return media?.videoThumbnail ?? media?.images?.[0] ?? listing.image ?? FALLBACK_IMAGE;
  }

  function postedText(listing: PropertyListing) {
    if (listing.updatedAt) {
      const wasUpdated = Boolean(editedListings[listing.id]);
      return `${wasUpdated ? "Updated" : "Posted"} ${timeAgo(listing.updatedAt)}`;
    }
    return "Posted recently";
  }

  function clearFilters() {
    setKeyword("");
    setMinPrice("");
    setMaxPrice("");
    setMinBeds(0);
    setMinBaths(0);
    setTypeFilter("all");
    setAreaFilter("");
    setSellerOnly(false);
    setSimilarTo(null);
    setShowSaved(false);
  }

  function openListing(listing: PropertyListing) {
    rememberViewed(listing.id);
    setFocusLocal(listing.id);
  }

  function jumpTo(id: string) {
    clearFilters();
    rememberViewed(id);
    setFocusLocal(id);
  }

  function clearRecent() {
    setRecentIds([]);
    try {
      localStorage.removeItem(RECENT_KEY);
    } catch {
      // Ignore storage errors.
    }
  }

  function toggleCompare(id: string) {
    setCompareIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= MAX_COMPARE) return current;
      return [...current, id];
    });
  }

  function showSimilar(listing: PropertyListing) {
    setSimilarTo(listing);
    setFocusLocal(null);
    window.requestAnimationFrame(() => {
      document.getElementById("listing-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  async function shareListing(listing: PropertyListing) {
    const url = `${window.location.origin}/?listing=${encodeURIComponent(listing.id)}`;
    const isPhone = typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    if (isPhone && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: listing.title || "Afolux Homes listing",
          text: `${listing.title ?? "Property"} — ${listing.price ?? ""} — ${listing.area ?? ""}`.trim(),
          url,
        });
        setShareMsg((current) => ({ ...current, [listing.id]: "Shared" }));
      } catch {
        // The visitor closed the share sheet.
      }
      return;
    }
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
      else copyTextFallback(url);
      setShareMsg((current) => ({ ...current, [listing.id]: "Link copied" }));
    } catch {
      try {
        copyTextFallback(url);
        setShareMsg((current) => ({ ...current, [listing.id]: "Link copied" }));
      } catch {
        setShareMsg((current) => ({ ...current, [listing.id]: "Link ready" }));
      }
    }
    window.setTimeout(() => {
      setShareMsg((current) => {
        const next = { ...current };
        delete next[listing.id];
        return next;
      });
    }, 2500);
  }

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
              Listings you post are published on the website for every visitor. Use Edit on any property to change its details.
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

        {/* Seller card */}
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-amber-400/20 bg-white/[0.03] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <img
              src="/logo/afolux-logo.jpg"
              alt="Afolux Homes logo"
              className="h-12 w-12 shrink-0 rounded-xl object-cover ring-1 ring-amber-400/40"
            />
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 font-serif text-lg font-bold text-white">
                Afolux Homes
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-300 ring-1 ring-emerald-400/40">
                  <ShieldCheck size={11} /> Verified agent
                </span>
              </p>
              <p className="mt-1 flex items-start gap-1.5 text-xs leading-5 text-stone-400">
                <MapPin size={13} className="mt-0.5 shrink-0 text-amber-400" /> {OFFICE_ADDRESS}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSellerOnly((value) => !value)}
            aria-pressed={sellerOnly}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
              sellerOnly
                ? "bg-amber-400 text-black"
                : "border border-amber-400/35 bg-amber-400/10 text-amber-200 hover:bg-amber-400 hover:text-black"
            }`}
          >
            {sellerOnly ? "Showing all Afolux Homes listings" : "See all listings from this seller"}
          </button>
        </div>

        {/* Recently viewed */}
        {recentListings.length > 0 && (
          <section aria-label="Recently viewed" className="mb-6 rounded-2xl border border-amber-400/15 bg-white/[0.02] p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-stone-300">
                <Eye size={14} className="text-amber-400" /> Recently viewed
              </p>
              <button
                type="button"
                onClick={clearRecent}
                className="text-xs font-semibold text-stone-400 underline-offset-2 hover:text-amber-200 hover:underline"
              >
                Clear
              </button>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-1">
              {recentListings.map((listing) => (
                <button
                  key={listing.id}
                  type="button"
                  onClick={() => jumpTo(listing.id)}
                  aria-label={`Jump back to ${listing.title || "listing"}`}
                  className="flex w-44 shrink-0 items-center gap-2 rounded-xl border border-amber-400/15 bg-black/40 p-2 text-left transition hover:border-amber-300/60"
                >
                  <img
                    src={coverImage(listing)}
                    alt=""
                    className="h-12 w-12 shrink-0 rounded-lg object-cover"
                    onError={(event) => {
                      event.currentTarget.src = FALLBACK_IMAGE;
                    }}
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold text-stone-100">
                      {listing.title || "Untitled listing"}
                    </span>
                    <span className="block truncate text-[11px] text-amber-300">{listing.price || "Price on request"}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Category chips */}
        <div id="listing-results" className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Property categories">
          <button
            type="button"
            onClick={() => setTypeFilter("all")}
            aria-pressed={typeFilter === "all"}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              typeFilter === "all"
                ? "bg-amber-400 text-black"
                : "border border-amber-400/25 bg-white/[0.03] text-stone-200 hover:border-amber-300 hover:text-amber-200"
            }`}
          >
            All properties ({withoutType.length})
          </button>
          {shownChips.map((chip) => (
            <button
              key={chip.type}
              type="button"
              onClick={() => setTypeFilter(chip.type)}
              aria-pressed={typeFilter === chip.type}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                typeFilter === chip.type
                  ? "bg-amber-400 text-black"
                  : "border border-amber-400/25 bg-white/[0.03] text-stone-200 hover:border-amber-300 hover:text-amber-200"
              }`}
            >
              {chip.label} ({chip.count})
            </button>
          ))}
        </div>

        {/* Filter panel */}
        <section aria-label="Listing filters" className="mb-6 rounded-2xl border border-amber-400/15 bg-white/[0.02] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-sm font-bold text-amber-200">
              <SlidersHorizontal size={15} /> Filters
            </p>
            <p role="status" aria-live="polite" className="text-xs font-semibold text-stone-300">
              {activeFilterCount} {activeFilterCount === 1 ? "filter" : "filters"} active · {shownListings.length}{" "}
              {shownListings.length === 1 ? "listing" : "listings"} match
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block text-xs font-semibold text-stone-300 sm:col-span-2">
              Keyword search
              <span className="relative mt-1 block">
                <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
                <input
                  type="search"
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  placeholder="Search title, area or description"
                  className="h-9 w-full min-w-0 rounded-lg border border-amber-400/20 bg-[#12100c] pl-8 pr-3 text-xs font-medium text-white placeholder:text-stone-500 outline-none focus:ring-2 focus:ring-amber-500"
                />
              </span>
            </label>
            <label className="block text-xs font-semibold text-stone-300">
              Min price
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={minPrice}
                onChange={(event) => setMinPrice(event.target.value)}
                placeholder="e.g. 1000000"
                className="mt-1 h-9 w-full min-w-0 rounded-lg border border-amber-400/20 bg-[#12100c] px-3 text-xs font-medium text-white placeholder:text-stone-500 outline-none focus:ring-2 focus:ring-amber-500"
              />
            </label>
            <label className="block text-xs font-semibold text-stone-300">
              Max price
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                placeholder="e.g. 100000000"
                className="mt-1 h-9 w-full min-w-0 rounded-lg border border-amber-400/20 bg-[#12100c] px-3 text-xs font-medium text-white placeholder:text-stone-500 outline-none focus:ring-2 focus:ring-amber-500"
              />
            </label>
            <label className="block text-xs font-semibold text-stone-300">
              Bedrooms
              <select
                value={minBeds}
                onChange={(event) => setMinBeds(Number(event.target.value))}
                className="mt-1 h-9 w-full min-w-0 rounded-lg border border-amber-400/20 bg-[#12100c] px-2 text-xs font-semibold text-amber-100 outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value={0}>Any</option>
                <option value={1}>1+</option>
                <option value={2}>2+</option>
                <option value={3}>3+</option>
                <option value={4}>4+</option>
              </select>
            </label>
            <label className="block text-xs font-semibold text-stone-300">
              Bathrooms
              <select
                value={minBaths}
                onChange={(event) => setMinBaths(Number(event.target.value))}
                className="mt-1 h-9 w-full min-w-0 rounded-lg border border-amber-400/20 bg-[#12100c] px-2 text-xs font-semibold text-amber-100 outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value={0}>Any</option>
                <option value={1}>1+</option>
                <option value={2}>2+</option>
                <option value={3}>3+</option>
              </select>
            </label>
            <label className="block text-xs font-semibold text-stone-300">
              Property type
              <select
                value={typeFilter}
                onChange={(event) => setTypeFilter(event.target.value as PropertyType | "all")}
                className="mt-1 h-9 w-full min-w-0 rounded-lg border border-amber-400/20 bg-[#12100c] px-2 text-xs font-semibold text-amber-100 outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="all">All types</option>
                {TYPE_KEYS.map((type) => (
                  <option key={type} value={type}>
                    {TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-semibold text-stone-300">
              Neighbourhood / area
              <select
                value={areaFilter}
                onChange={(event) => setAreaFilter(event.target.value)}
                className="mt-1 h-9 w-full min-w-0 rounded-lg border border-amber-400/20 bg-[#12100c] px-2 text-xs font-semibold text-amber-100 outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="">All areas</option>
                {areaOptions.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={clearFilters}
              disabled={activeFilterCount === 0 && !showSaved}
              className="rounded-full border border-white/20 bg-white/[0.04] px-3.5 py-2 text-xs font-bold text-stone-200 transition hover:border-amber-300 hover:text-amber-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Clear filters
            </button>
            {sellerOnly && (
              <span className="text-xs font-semibold text-emerald-300">Showing only Afolux Homes listings</span>
            )}
          </div>
        </section>

        {similarTo && (
          <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-400/25 bg-amber-400/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-amber-100">
              <span className="font-bold">Similar listings</span> to “{similarTo.title}” — same area or category.
            </p>
            <button
              type="button"
              onClick={() => setSimilarTo(null)}
              className="shrink-0 rounded-full border border-amber-400/35 bg-amber-400/10 px-3.5 py-2 text-xs font-bold text-amber-200 transition hover:bg-amber-400 hover:text-black"
            >
              Show all listings
            </button>
          </div>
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
              <div className="inline-flex items-center rounded-full border border-amber-400/25 bg-[#12100c] p-0.5" role="group" aria-label="Listing view">
                <button
                  type="button"
                  onClick={() => setView("grid")}
                  aria-pressed={view === "grid"}
                  aria-label="Grid view"
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-bold transition ${
                    view === "grid" ? "bg-amber-400 text-black" : "text-stone-300 hover:text-amber-200"
                  }`}
                >
                  <LayoutGrid size={13} /> <span className="hidden sm:inline">Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => setView("list")}
                  aria-pressed={view === "list"}
                  aria-label="List view"
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-bold transition ${
                    view === "list" ? "bg-amber-400 text-black" : "text-stone-300 hover:text-amber-200"
                  }`}
                >
                  <List size={13} /> <span className="hidden sm:inline">List</span>
                </button>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-stone-300">
                Sort
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value as SortKey)}
                  aria-label="Sort properties"
                  className="h-9 min-w-0 rounded-full border border-amber-400/25 bg-[#12100c] px-3 text-xs font-semibold text-amber-100 outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="newest">Newest first</option>
                  <option value="priceAsc">Price: low to high</option>
                  <option value="priceDesc">Price: high to low</option>
                  <option value="bedsDesc">Most bedrooms</option>
                  <option value="pricePerBed">Price per bedroom: low to high</option>
                </select>
              </label>
            </div>
          </div>
        )}

        {shownListings.length ? (
          <div className={view === "grid" ? "grid gap-6 sm:grid-cols-2 lg:grid-cols-3" : "flex flex-col gap-4"}>
            {shownListings.map((listing, index) => {
              const media = listingMedia[listing.id];
              const saved = favourites.includes(listing.id);
              const inCompare = compareIds.includes(listing.id);
              return (
                <Reveal key={listing.id} delay={index * 80}>
                  <ListingCard
                    listing={listing}
                    media={media}
                    view={view}
                    activeFocus={activeFocus}
                    saved={saved}
                    inCompare={inCompare}
                    compareFull={!inCompare && compareIds.length >= MAX_COMPARE}
                    isLocal={listing.id.startsWith("local-") && !sharedIds.has(listing.id)}
                    isEdited={Boolean(editedListings[listing.id]) && !sharedIds.has(listing.id)}
                    phoneShown={Boolean(showPhone[listing.id])}
                    imageIndex={imageIndex[listing.id] ?? 0}
                    expanded={Boolean(showAllImages[listing.id])}
                    shareLabel={shareMsg[listing.id]}
                    posted={postedText(listing)}
                    isAdmin={isAdmin}
                    waLink={`https://wa.me/${whatsappNumber(listing.contact)}?text=${encodeURIComponent(
                      `Hello Afoluxhomes, I want to ask about this property: ${listing.title} (${listing.area})`,
                    )}`}
                    onToggleFavourite={toggleFavourite}
                    onStepImage={stepImage}
                    onSetImageIndex={(id, idx) => setImageIndex((current) => ({ ...current, [id]: idx }))}
                    onRemember={rememberViewed}
                    onToggleShowAll={(id) => setShowAllImages((current) => ({ ...current, [id]: !current[id] }))}
                    onTogglePhone={(id) => setShowPhone((current) => ({ ...current, [id]: !current[id] }))}
                    onToggleCompare={toggleCompare}
                    onShare={(item) => void shareListing(item)}
                    onSimilar={showSimilar}
                    onView={openListing}
                    onContact={(item) => {
                      rememberViewed(item.id);
                      onContact(item);
                    }}
                    onEdit={onEdit}
                  />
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
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a href="tel:+2348165485698">
                <Button className="bg-gradient-to-r from-amber-500 to-amber-300 text-black font-bold">
                  <Phone size={15} className="mr-2" /> Call an agent
                </Button>
              </a>
              <Button variant="outline" onClick={onOpenReviews}>
                Read reviews
              </Button>
              {(activeFilterCount > 0 || showSaved) && (
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              )}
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

      {/* Compare bar */}
      {compareIds.length > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
          <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-amber-400/30 bg-[#12100c]/95 px-4 py-2 text-xs text-stone-200 shadow-xl backdrop-blur">
            <span className="font-semibold">
              {compareIds.length}/{MAX_COMPARE} selected
            </span>
            <button
              type="button"
              onClick={() => setShowCompare(true)}
              className="rounded-full bg-amber-400 px-3 py-1.5 font-bold text-black transition hover:brightness-110"
            >
              Compare
            </button>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="rounded-full border border-white/20 px-3 py-1.5 font-semibold transition hover:border-amber-300 hover:text-amber-200"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Compare dialog */}
      {showCompare && (
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Compare listings"
          onClick={(event) => {
            if (event.target === event.currentTarget) setShowCompare(false);
          }}
        >
          <div className="my-6 w-full max-w-5xl rounded-2xl border border-amber-400/25 bg-[#12100c] p-4 shadow-2xl sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-serif text-xl font-bold text-white">Compare listings</h2>
              <button
                type="button"
                onClick={() => setShowCompare(false)}
                aria-label="Close compare table"
                className="rounded-full border border-white/20 p-2 text-stone-200 transition hover:border-amber-300 hover:text-amber-200"
              >
                <X size={16} />
              </button>
            </div>
            {compareListings.length === 0 ? (
              <p className="text-sm text-stone-400">Tick the Compare box on up to {MAX_COMPARE} listings to compare them here.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                  <tbody>
                    <tr>
                      <th scope="row" className="w-24 align-top p-2 text-xs font-semibold uppercase tracking-wide text-stone-500">
                        Listing
                      </th>
                      {compareListings.map((listing) => (
                        <td key={listing.id} className="align-top p-2">
                          <img
                            src={coverImage(listing)}
                            alt={`${listing.title || "Listing"} photo`}
                            className="h-28 w-full rounded-xl object-cover"
                            onError={(event) => {
                              event.currentTarget.src = FALLBACK_IMAGE;
                            }}
                          />
                          <p className="mt-2 font-semibold text-stone-100">{listing.title || "Untitled listing"}</p>
                          <button
                            type="button"
                            onClick={() => toggleCompare(listing.id)}
                            aria-label={`Remove ${listing.title || "listing"} from compare`}
                            className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-red-400/35 bg-red-500/10 px-3 py-1.5 text-xs font-bold text-red-200 transition hover:bg-red-500 hover:text-black"
                          >
                            <Trash2 size={12} /> Remove
                          </button>
                        </td>
                      ))}
                    </tr>
                    <tr className="border-t border-white/[0.07]">
                      <th scope="row" className="p-2 align-top text-xs font-semibold uppercase tracking-wide text-stone-500">Price</th>
                      {compareListings.map((listing) => (
                        <td key={listing.id} className="p-2 font-serif font-bold text-white">{listing.price || "—"}</td>
                      ))}
                    </tr>
                    <tr className="border-t border-white/[0.07]">
                      <th scope="row" className="p-2 align-top text-xs font-semibold uppercase tracking-wide text-stone-500">Area</th>
                      {compareListings.map((listing) => (
                        <td key={listing.id} className="p-2 text-stone-300">{listing.area || "—"}</td>
                      ))}
                    </tr>
                    <tr className="border-t border-white/[0.07]">
                      <th scope="row" className="p-2 align-top text-xs font-semibold uppercase tracking-wide text-stone-500">Beds</th>
                      {compareListings.map((listing) => (
                        <td key={listing.id} className="p-2 text-stone-300">{(listing.beds ?? 0) > 0 ? listing.beds : "—"}</td>
                      ))}
                    </tr>
                    <tr className="border-t border-white/[0.07]">
                      <th scope="row" className="p-2 align-top text-xs font-semibold uppercase tracking-wide text-stone-500">Baths</th>
                      {compareListings.map((listing) => (
                        <td key={listing.id} className="p-2 text-stone-300">{(listing.baths ?? 0) > 0 ? listing.baths : "—"}</td>
                      ))}
                    </tr>
                    <tr className="border-t border-white/[0.07]">
                      <th scope="row" className="p-2 align-top text-xs font-semibold uppercase tracking-wide text-stone-500">Type</th>
                      {compareListings.map((listing) => (
                        <td key={listing.id} className="p-2 text-stone-300">{TYPE_LABELS[listing.type] ?? listing.type ?? "—"}</td>
                      ))}
                    </tr>
                    <tr className="border-t border-white/[0.07]">
                      <th scope="row" className="p-2 align-top text-xs font-semibold uppercase tracking-wide text-stone-500">Description</th>
                      {compareListings.map((listing) => (
                        <td key={listing.id} className="p-2 align-top text-xs leading-5 text-stone-400">
                          {listing.description || "No description"}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
