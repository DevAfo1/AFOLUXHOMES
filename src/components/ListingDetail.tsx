import { ArrowLeft, ArrowUpRight, MapPin, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import {
  PROPERTY_LISTINGS,
  type ListingPageContent,
  type PropertyListing,
} from "@/data/listings";
import { readLocalList, readListingMedia } from "@/lib/utils";
import Reveal from "@/components/Reveal";
import { PhotoWatermark, SubtleWatermark, TextWatermark } from "@/components/Logo";
import { Button } from "@/components/ui/button";

type Props = {
  content: ListingPageContent;
  onBack: () => void;
  onOpenReviews: () => void;
};

export default function ListingDetail({ content, onBack, onOpenReviews }: Props) {
  const [submittedListings, setSubmittedListings] = useState<PropertyListing[]>([]);
  const [storageError, setStorageError] = useState("");
  const [listingMedia, setListingMedia] = useState<
    Record<string, { images: string[]; video: string | null }>
  >({});

  useEffect(() => {
    try {
      setSubmittedListings(readLocalList<PropertyListing>("afoluxhomes.properties"));
    } catch (error) {
      setStorageError(
        error instanceof Error ? error.message : "Could not read saved listings.",
      );
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const createdUrls: string[] = [];

    async function loadMedia() {
      const nextMedia: Record<string, { images: string[]; video: string | null }> = {};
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
        nextMedia[listing.id] = { images, video };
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

  const allListings = [...submittedListings, ...PROPERTY_LISTINGS];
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
    return matchesCategory && matchesArea && matchesTitle;
  });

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
          <p className="mt-3 text-xs text-stone-400">
            Locally submitted listings are only visible in this browser.
          </p>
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
        {visibleListings.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleListings.map((listing, index) => (
              <Reveal key={listing.id} delay={index * 80}>
                <article className="group h-full overflow-hidden rounded-[1.4rem] border border-amber-400/15 bg-[#12100c] transition-all duration-500 hover:-translate-y-1 hover:shadow-xl">
                  <div className="relative h-60 overflow-hidden">
                    {listingMedia[listing.id]?.video ? (
                      <video
                        src={listingMedia[listing.id].video ?? undefined}
                        controls
                        preload="metadata"
                        className="h-full w-full bg-black object-cover"
                      />
                    ) : listingMedia[listing.id]?.images.length ? (
                      <img
                        src={listingMedia[listing.id].images[0]}
                        alt={listing.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <img
                        src={listing.image}
                        alt={listing.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    )}
                    <span className="absolute left-4 top-4 rounded-full bg-black/70 ring-1 ring-amber-300/40 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-300 backdrop-blur">
                      {listing.tag}
                    </span>
                    <PhotoWatermark />
                  </div>
                  <div className="p-5">
                    <p className="font-serif text-xl font-bold text-white">
                      {listing.price}
                    </p>
                    <h2 className="mt-1 font-semibold text-stone-100">{listing.title}</h2>
                    <p className="mt-2 flex items-center gap-1 text-sm text-stone-400">
                      <MapPin size={14} /> {listing.area}
                    </p>
                    {listing.description && (
                      <p className="mt-3 text-sm leading-6 text-stone-400">
                        {listing.description}
                      </p>
                    )}
                    {listingMedia[listing.id]?.images.length > 1 && (
                      <div className="mt-4 grid grid-cols-3 gap-2">
                        {listingMedia[listing.id].images.slice(1).map((url, imageIndex) => (
                          <img
                            key={url}
                            src={url}
                            alt={`${listing.title} view ${imageIndex + 2}`}
                            className="h-20 w-full rounded-lg object-cover ring-1 ring-white/10"
                          />
                        ))}
                      </div>
                    )}
                    {listing.beds > 0 && (
                      <p className="mt-4 border-t border-white/[0.07] pt-4 text-sm text-stone-400">
                        {listing.beds} beds <span className="mx-2 text-stone-600">|</span>
                        {listing.baths} baths
                      </p>
                    )}
                    <a
                      href={`tel:${(listing.contact || "+2348165485698").replace(/[^\d+]/g, "")}`}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-amber-300 transition-colors hover:text-amber-100"
                    >
                      <Phone size={15} /> Contact about this property
                      <ArrowUpRight size={14} />
                    </a>
                  </div>
                </article>
              </Reveal>
            ))}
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
      </section>
    </main>
  );
}
