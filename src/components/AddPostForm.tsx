import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  ImagePlus,
  Share2,
  Sparkles,
  Star,
  Trash2,
  Video,
} from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import type { PropertyListing, PropertyType } from "@/data/listings";
import {
  captureVideoThumbnails,
  LISTING_EDITS_KEY,
  readListingMedia,
  readLocalList,
  readLocalMap,
  watermarkImageFile,
  watermarkVideoFile,
  writeListingMedia,
  writeLocalList,
  writeLocalMap,
} from "@/lib/utils";
import {
  fetchSharedListings,
  fetchSharedMediaFiles,
  saveSharedListing,
  uploadListingMedia,
} from "@/lib/sharedListings";
import { suggestDescription } from "@/lib/rephrase";
import { CURRENCIES, getCurrency, parsePrice } from "@/lib/currencies";
import { PhotoWatermark } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  onBack: () => void;
  editing?: PropertyListing | null;
};

type ImageItem = {
  id: string;
  file: File;
  url: string;
  needsWatermark: boolean;
};

type VideoItem = {
  id: string;
  file: File;
  url: string;
  needsWatermark: boolean;
};

type VideoThumbItem = {
  id: string;
  file: File;
  url: string;
  needsWatermark: boolean;
};

const SITE_URL = "https://afoluxhomes.vercel.app/";
const MAX_IMAGES = 20;

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function formatPrice(amount: string, code: string) {
  const symbol = getCurrency(code).symbol;
  const spacer = /[A-Za-z]$/.test(symbol) ? " " : "";
  return `${symbol}${spacer}${amount.trim()}`;
}

function ShareSection({ listing }: { listing: PropertyListing }) {
  const [copied, setCopied] = useState(false);
  const text = [
    `${listing.title} in ${listing.area}`,
    `Price: ${listing.price}`,
    listing.address ? `Address: ${listing.address}` : "",
    listing.description,
    listing.contact ? `Contact: ${listing.contact}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  const fullText = `${text}\n\nView on Afoluxhomes: ${SITE_URL}`;
  const encText = encodeURIComponent(text);
  const encFull = encodeURIComponent(fullText);
  const encUrl = encodeURIComponent(SITE_URL);
  const encSubject = encodeURIComponent(listing.title);
  const links: { label: string; href: string; className: string; external: boolean }[] = [
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encFull}`,
      className: "bg-[#25D366] text-black hover:brightness-95",
      external: true,
    },
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encUrl}&quote=${encText}`,
      className: "bg-[#1877F2] text-white hover:brightness-110",
      external: true,
    },
    {
      label: "X",
      href: `https://twitter.com/intent/tweet?text=${encText}&url=${encUrl}`,
      className: "bg-white text-black hover:bg-stone-200",
      external: true,
    },
    {
      label: "Telegram",
      href: `https://t.me/share/url?url=${encUrl}&text=${encText}`,
      className: "bg-[#229ED9] text-white hover:brightness-110",
      external: true,
    },
    {
      label: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}`,
      className: "bg-[#0A66C2] text-white hover:brightness-110",
      external: true,
    },
    {
      label: "Pinterest",
      href: `https://pinterest.com/pin/create/button/?url=${encUrl}&description=${encText}`,
      className: "bg-[#E60023] text-white hover:brightness-110",
      external: true,
    },
    {
      label: "Email",
      href: `mailto:?subject=${encSubject}&body=${encFull}`,
      className: "border border-amber-400/30 bg-amber-400/10 text-amber-200 hover:bg-amber-400 hover:text-black",
      external: false,
    },
    {
      label: "SMS",
      href: `sms:?&body=${encFull}`,
      className: "bg-emerald-600 text-white hover:brightness-110",
      external: false,
    },
  ];

  async function copyDetails() {
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function moreApps() {
    if (typeof navigator !== "undefined" && "share" in navigator) {
      try {
        await navigator.share({
          title: listing.title,
          text,
          url: SITE_URL,
        });
      } catch {
        // The visitor closed the share sheet.
      }
    } else {
      await copyDetails();
    }
  }

  return (
    <div className="mt-5 rounded-xl border border-amber-400/20 bg-black/30 p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-amber-200">
        <Share2 size={16} /> Share this property
      </p>
      <p className="mt-1 text-xs text-stone-400">
        Send the property details to any social app.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}
            className={`rounded-full px-3.5 py-2 text-xs font-bold transition ${link.className}`}
          >
            {link.label}
          </a>
        ))}
        <button
          type="button"
          onClick={() => void copyDetails()}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-2 text-xs font-bold text-amber-200 transition hover:bg-amber-400 hover:text-black"
        >
          {copied ? <CheckCircle2 size={13} /> : <Copy size={13} />}
          {copied ? "Copied" : "Copy details"}
        </button>
        <button
          type="button"
          onClick={() => void moreApps()}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-bold text-stone-200 transition hover:border-amber-300 hover:text-amber-200"
        >
          <Share2 size={13} /> More apps
        </button>
      </div>
    </div>
  );
}

export default function AddPostForm({ onBack, editing }: Props) {
  const initialPrice = parsePrice(editing?.price ?? "", editing?.currency);
  const [currencyCode, setCurrencyCode] = useState(initialPrice.currencyCode);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [savedAsEdit, setSavedAsEdit] = useState(false);
  const [published, setPublished] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [savedListing, setSavedListing] = useState<PropertyListing | null>(null);
  const [images, setImages] = useState<ImageItem[]>([]);
  const [video, setVideo] = useState<VideoItem | null>(null);
  const [videoThumb, setVideoThumb] = useState<VideoThumbItem | null>(null);
  const [videoThumbs, setVideoThumbs] = useState<VideoThumbItem[]>([]);
  const [thumbsLoading, setThumbsLoading] = useState(false);
  const [description, setDescription] = useState(editing?.description ?? "");
  const [suggestion, setSuggestion] = useState("");
  const [rewriting, setRewriting] = useState(false);
  const [rewriteVariant, setRewriteVariant] = useState(0);
  const [markProgress, setMarkProgress] = useState("");
  const [videoNote, setVideoNote] = useState("");
  const [mediaLoading, setMediaLoading] = useState(Boolean(editing?.mediaId));
  const [dragImageId, setDragImageId] = useState<string | null>(null);
  const urlsRef = useRef<Set<string>>(new Set());

  function makeUrl(file: File) {
    const url = URL.createObjectURL(file);
    urlsRef.current.add(url);
    return url;
  }

  function revokeUrl(url?: string | null) {
    if (!url || !urlsRef.current.has(url)) return;
    URL.revokeObjectURL(url);
    urlsRef.current.delete(url);
  }

  useEffect(() => {
    return () => {
      urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      urlsRef.current.clear();
    };
  }, []);

  useEffect(() => {
    const mediaId = editing?.mediaId;
    if (!mediaId) {
      setMediaLoading(false);
      return;
    }
    let cancelled = false;
    setMediaLoading(true);
    async function loadMedia() {
      try {
        const media = await readListingMedia(mediaId as string);
        if (cancelled) return;
        if (media) {
          const loadedImages = media.images.map((file) => ({
            id: newId(),
            file,
            url: makeUrl(file),
            // Anything not clearly marked as watermarked gets the logo on save.
            needsWatermark: media.imagesWatermarked !== true,
          }));
          setImages(loadedImages);
          if (media.video) {
            setVideo({
              id: newId(),
              file: media.video,
              url: makeUrl(media.video),
              needsWatermark: media.videoWatermarked !== true,
            });
          }
          if (media.videoThumbnail) {
            setVideoThumb({
              id: newId(),
              file: media.videoThumbnail,
              url: makeUrl(media.videoThumbnail),
              needsWatermark: media.videoThumbnailWatermarked !== true,
            });
          } else if (media.video) {
            void suggestVideoThumbs(media.video);
          }
          return;
        }
        // No media in this browser: load the shared pictures and video of this listing.
        if (!editing?.id) return;
        const shared = await fetchSharedListings();
        const found = shared.find((item) => item.id === editing.id);
        if (cancelled || !found?.media) return;
        const files = await fetchSharedMediaFiles(found.media);
        if (cancelled) return;
        setImages(
          files.images.map((file) => ({
            id: newId(),
            file,
            url: makeUrl(file),
            // Shared files are already watermarked on the website.
            needsWatermark: found.media?.imagesWatermarked === false,
          })),
        );
        if (files.video) {
          setVideo({
            id: newId(),
            file: files.video,
            url: makeUrl(files.video),
            needsWatermark: found.media.videoWatermarked !== true,
          });
        }
        if (files.videoThumbnail) {
          setVideoThumb({
            id: newId(),
            file: files.videoThumbnail,
            url: makeUrl(files.videoThumbnail),
            needsWatermark: found.media.videoThumbnailWatermarked !== true,
          });
        } else if (files.video) {
          void suggestVideoThumbs(files.video);
        }
      } catch {
        // Keep the form usable if an old media record cannot be read.
      } finally {
        if (!cancelled) setMediaLoading(false);
      }
    }
    void loadMedia();
    return () => {
      cancelled = true;
    };
    // The component is keyed by listing id, so media loads once per listing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing?.mediaId]);

  async function suggestVideoThumbs(file: File) {
    setThumbsLoading(true);
    try {
      const frames = await captureVideoThumbnails(file, 4);
      const items = frames.map((frame) => ({ id: newId(), file: frame, url: makeUrl(frame), needsWatermark: true }));
      setVideoThumbs((current) => {
        current.forEach((item) => revokeUrl(item.url));
        return items;
      });
      if (items.length) {
        setVideoThumb((current) => {
          if (current) return current;
          return items[0];
        });
      }
    } finally {
      setThumbsLoading(false);
    }
  }

  function handleImagesChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []).filter((file) => file.type.startsWith("image/"));
    event.target.value = "";
    const slots = Math.max(0, MAX_IMAGES - images.length);
    if (slots === 0) {
      setError(`You can upload up to ${MAX_IMAGES} property images.`);
      return;
    }
    const picked = files.slice(0, slots);
    if (files.length > slots) {
      setError(`You can upload up to ${MAX_IMAGES} property images. Extra pictures were not added.`);
    } else {
      setError("");
    }
    const added = picked.map((file) => ({
      id: newId(),
      file,
      url: makeUrl(file),
      needsWatermark: true,
    }));
    setImages((current) => [...current, ...added]);
  }

  function handleVideoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      setError("Please choose a video file.");
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      setError("The property video must be a video file no larger than 50 MB.");
      return;
    }
    if (video) revokeUrl(video.url);
    if (videoThumb) revokeUrl(videoThumb.url);
    videoThumbs.forEach((item) => revokeUrl(item.url));
    setVideoThumb(null);
    setVideoThumbs([]);
    setVideo({ id: newId(), file, url: makeUrl(file), needsWatermark: true });
    setError("");
    void suggestVideoThumbs(file);
  }

  function handleVideoThumbChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("The video thumbnail must be an image file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("The video thumbnail must be 10 MB or smaller.");
      return;
    }
    if (videoThumb) revokeUrl(videoThumb.url);
    setVideoThumb({ id: newId(), file, url: makeUrl(file), needsWatermark: true });
    setError("");
  }

  function removeImage(id: string) {
    setImages((current) => {
      const target = current.find((item) => item.id === id);
      revokeUrl(target?.url);
      return current.filter((item) => item.id !== id);
    });
  }

  function moveImage(from: number, to: number) {
    if (from === to || to < 0 || to >= images.length) return;
    const next = [...images];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setImages(next);
  }

  function handleDrop(targetId: string) {
    if (!dragImageId || dragImageId === targetId) {
      setDragImageId(null);
      return;
    }
    const from = images.findIndex((item) => item.id === dragImageId);
    const to = images.findIndex((item) => item.id === targetId);
    if (from >= 0 && to >= 0) moveImage(from, to);
    setDragImageId(null);
  }

  function removeVideo() {
    if (video) revokeUrl(video.url);
    if (videoThumb) revokeUrl(videoThumb.url);
    videoThumbs.forEach((item) => revokeUrl(item.url));
    setVideo(null);
    setVideoThumb(null);
    setVideoThumbs([]);
  }

  function removeVideoThumb() {
    if (videoThumb) revokeUrl(videoThumb.url);
    setVideoThumb(null);
  }

  async function rewriteDescription() {
    if (!description.trim()) {
      setError("Write a description first, then let AI rephrase it.");
      return;
    }
    setError("");
    setRewriting(true);
    try {
      const next = await suggestDescription(description, rewriteVariant);
      setSuggestion(next);
      setRewriteVariant((value) => value + 1);
    } catch {
      setError("Could not rephrase the description. Please try again.");
    } finally {
      setRewriting(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (mediaLoading) {
      setError("Please wait for the current pictures to load.");
      return;
    }
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const type = String(form.get("type")) as PropertyType;
    const title = String(form.get("title") || "").trim();
    const area = String(form.get("area") || "").trim();
    const address = String(form.get("address") || "").trim();
    const amount = String(form.get("price") || "").trim();
    const selectedCurrency = String(form.get("currency") || currencyCode);
    const price = amount ? formatPrice(amount, selectedCurrency) : "";
    const beds = Number(form.get("beds") || 0);
    const baths = Number(form.get("baths") || 0);
    const description = String(form.get("description") || "").trim();
    const contact = String(form.get("contact") || "").trim();
    const image =
      String(form.get("image") || "").trim() ||
      editing?.image ||
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=600&q=60";

    if (!title || !area || !amount || !description || !contact) {
      setError("Please complete all required fields.");
      return;
    }
    if (images.length > MAX_IMAGES) {
      setError(`You can upload up to ${MAX_IMAGES} property images.`);
      return;
    }
    if (images.some((item) => !item.file.type.startsWith("image/"))) {
      setError("All property images must be image files.");
      return;
    }
    if (images.some((item) => item.file.size > 10 * 1024 * 1024)) {
      setError("Each property image must be 10 MB or smaller.");
      return;
    }
    if (video && (!video.file.type.startsWith("video/") || video.file.size > 50 * 1024 * 1024)) {
      setError("The property video must be a video file no larger than 50 MB.");
      return;
    }
    if (videoThumb && (!videoThumb.file.type.startsWith("image/") || videoThumb.file.size > 10 * 1024 * 1024)) {
      setError("The video thumbnail must be an image file no larger than 10 MB.");
      return;
    }

    const hasAnyMedia = images.length > 0 || Boolean(video);
    const listingId = editing?.id ?? `local-${Date.now()}`;
    const mediaId =
      editing?.mediaId ??
      (hasAnyMedia ? `local-media-${Date.now()}` : undefined);

    const listing: PropertyListing = {
      id: listingId,
      title,
      area,
      address: address || undefined,
      price,
      currency: selectedCurrency,
      beds,
      baths,
      description,
      contact,
      image,
      mediaId,
      updatedAt: Date.now(),
      type,
      tag:
        type === "land"
          ? "Land"
          : type === "commercial"
            ? "Commercial"
            : type === "rent" || type === "shortlet"
              ? "For Rent"
              : "For Sale",
    };

    try {
      let finalImages: File[] = [];
      let allImagesWatermarked = false;
      let finalVideo: File | null = null;
      let videoWatermarked = false;
      let finalVideoThumb: File | null = null;
      let videoThumbWatermarked = false;
      const hasMediaWork = Boolean(mediaId && (editing?.mediaId || hasAnyMedia));

      // Step 1: put the logo on each picture. Pictures are small, so this is quick.
      if (hasMediaWork) {
        allImagesWatermarked = images.length > 0;
        for (let index = 0; index < images.length; index += 1) {
          const item = images[index];
          if (!item.needsWatermark) {
            finalImages.push(item.file);
            continue;
          }
          setMarkProgress(`Adding logo to picture ${index + 1} of ${images.length}...`);
          const marked = await watermarkImageFile(item.file);
          if (marked === item.file) allImagesWatermarked = false;
          finalImages.push(marked);
        }
      }

      listing.imageCount = finalImages.length;
      listing.hasVideo = Boolean(video);
      listing.imagesWatermarked = allImagesWatermarked;

      const current = readLocalList<PropertyListing>("afoluxhomes.properties");
      const isLocalListing = current.some((item) => item.id === listing.id);
      if (editing && !isLocalListing) {
        const edits = readLocalMap<PropertyListing>(LISTING_EDITS_KEY);
        edits[listing.id] = listing;
        writeLocalMap(LISTING_EDITS_KEY, edits);
        setSavedAsEdit(true);
      } else if (editing) {
        writeLocalList(
          "afoluxhomes.properties",
          current.map((item) => (item.id === listing.id ? listing : item)),
        );
        setSavedAsEdit(true);
      } else {
        writeLocalList("afoluxhomes.properties", [listing, ...current]);
        setSavedAsEdit(false);
      }

      // Step 2: publish the listing text first, so it is live on every device at once.
      // Then upload the pictures. If the phone sleeps or the network drops, the listing is already live.
      let wasPublished = false;
      let publishNote = "";
      let mediaNote = "";
      try {
        if (hasMediaWork) {
          await writeListingMedia(mediaId as string, {
            images: finalImages,
            video: null,
            imagesWatermarked: allImagesWatermarked,
            videoWatermarked: false,
            videoThumbnail: null,
            videoThumbnailWatermarked: false,
          });
        }
        setMarkProgress("Publishing the listing...");
        await saveSharedListing(listing);
        wasPublished = true;
        if (finalImages.length) {
          try {
            await uploadListingMedia(
              listing.id,
              { images: finalImages, video: null, videoThumbnail: null },
              setMarkProgress,
            );
          } catch {
            mediaNote =
              "The listing is live. Some pictures did not finish uploading. Open Edit and save again to add them.";
          }
        }
      } catch (publishFailure) {
        publishNote =
          publishFailure instanceof Error
            ? publishFailure.message
            : "The listing could not be published to the website.";
      } finally {
        setMarkProgress("");
      }

      setPublished(wasPublished);
      setPublishError(publishNote);
      if (mediaNote) setVideoNote(mediaNote);
      setSavedListing(listing);
      setSubmitted(true);
      formElement.reset();
      try {
        window.dispatchEvent(new Event("afoluxhomes:listings-changed"));
      } catch {
        // The event is only a hint for the listings bot.
      }

      // Step 3: the video needs a full re-record on the phone, so finish it after the listing is live.
      if (video) {
        setVideoNote("Adding the logo to the video and uploading it. Keep this page open for a moment.");
        try {
          if (video.needsWatermark) {
            setMarkProgress("Adding logo to the video...");
            const result = await watermarkVideoFile(video.file);
            finalVideo = result.file;
            videoWatermarked = result.watermarked;
          } else {
            finalVideo = video.file;
            videoWatermarked = true;
          }
          if (videoThumb?.file) {
            if (videoThumb.needsWatermark) {
              setMarkProgress("Adding logo to the video thumbnail...");
              finalVideoThumb = await watermarkImageFile(videoThumb.file);
              videoThumbWatermarked = finalVideoThumb !== videoThumb.file;
            } else {
              finalVideoThumb = videoThumb.file;
              videoThumbWatermarked = true;
            }
          }
          if (!finalVideoThumb) {
            setMarkProgress("Picking a video thumbnail...");
            const picked = await captureVideoThumbnails(video.file, 4);
            const raw = picked[0] ?? null;
            if (raw) {
              finalVideoThumb = await watermarkImageFile(raw);
              videoThumbWatermarked = finalVideoThumb !== raw;
            }
          }
          if (hasMediaWork) {
            await writeListingMedia(mediaId as string, {
              images: finalImages,
              video: finalVideo,
              imagesWatermarked: allImagesWatermarked,
              videoWatermarked,
              videoThumbnail: finalVideoThumb,
              videoThumbnailWatermarked: videoThumbWatermarked,
            });
          }
          await uploadListingMedia(
            listing.id,
            { images: [], video: finalVideo, videoThumbnail: finalVideoThumb },
            setMarkProgress,
          );
          const updated: PropertyListing = {
            ...listing,
            hasVideo: Boolean(finalVideo),
            videoWatermarked: finalVideo ? videoWatermarked : undefined,
            videoThumbnailWatermarked: finalVideoThumb ? videoThumbWatermarked : undefined,
          };
          if (wasPublished) {
            await saveSharedListing(updated);
          }
          setSavedListing(updated);
          setVideoNote("");
          try {
            window.dispatchEvent(new Event("afoluxhomes:listings-changed"));
          } catch {
            // The event is only a hint for the listings bot.
          }
        } catch {
          setVideoNote("The video could not finish uploading. The listing is live with its pictures. Edit it and save again to add the video.");
        } finally {
          setMarkProgress("");
        }
      }
    } catch (saveError) {
      setMarkProgress("");
      setError(
        saveError instanceof Error
          ? `Your listing could not be saved in this browser: ${saveError.message}`
          : "Your listing could not be saved in this browser.",
      );
    }
  }

  // Try the website again for a listing that was saved on this device only.
  async function publishAgain() {
    if (!savedListing) return;
    setMarkProgress("Publishing the listing...");
    setPublishError("");
    try {
      await saveSharedListing(savedListing);
      setPublished(true);
      setVideoNote("");
      if (savedListing.mediaId) {
        try {
          const media = await readListingMedia(savedListing.mediaId);
          if (media?.images.length) {
            await uploadListingMedia(
              savedListing.id,
              { images: media.images, video: null, videoThumbnail: null },
              setMarkProgress,
            );
          }
        } catch {
          setVideoNote("The listing is live. Some pictures did not finish uploading. Save it again to add them.");
        }
      }
      try {
        window.dispatchEvent(new Event("afoluxhomes:listings-changed"));
      } catch {
        // The event is only a hint for the listings bot.
      }
    } catch (retryFailure) {
      setPublishError(
        retryFailure instanceof Error
          ? retryFailure.message
          : "The listing could not be published to the website.",
      );
    } finally {
      setMarkProgress("");
    }
  }

  useEffect(() => {
    if (!submitted || published || !savedListing) return undefined;
    const retry = () => {
      void publishAgain();
    };
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted, published, savedListing]);

  return (
    <main className="min-h-[75vh] bg-[#080707] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <button
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-stone-300 hover:text-amber-300"
        >
          <ArrowLeft size={16} /> Back to home
        </button>
        <div className="rounded-2xl border border-amber-400/15 bg-[#12100c] p-6 shadow-sm sm:p-9">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-600">
            Property listing
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-white">
            {editing ? "Edit property" : "List your property"}
          </h1>
          <p className="mt-3 text-sm leading-6 text-stone-300">
            {editing
              ? "Change any property details below and save your changes."
              : "Add the property details and a contact number so interested visitors can reach you."}{" "}
            Listings submitted here are published on the AfoLux Homes website for every visitor to see.
          </p>

          {submitted ? (
            <div role="status" className="mt-8 rounded-xl bg-emerald-400/10 p-5 text-emerald-200 ring-1 ring-emerald-400/30">
              <p className="flex items-center gap-2 font-semibold">
                <CheckCircle2 size={20} />{" "}
                {published
                  ? savedAsEdit
                    ? "Property updated on the website"
                    : "Property posted on the website"
                  : savedAsEdit
                    ? "Property updated on this device"
                    : "Property posted on this device"}
              </p>
              <p className="mt-2 text-sm">
                {published
                  ? "Every visitor can now see this property on the front page and on the listing pages."
                  : `It is saved on this device only. ${publishError || "Sign in as admin and save again to publish it to the website."}`}
              </p>
              {videoNote && <p className="mt-2 text-sm text-amber-200">{videoNote}</p>}
              {!published && (
                <Button onClick={publishAgain} className="mt-3 bg-gradient-to-r from-amber-500 to-amber-300 font-bold text-black">
                  Publish again
                </Button>
              )}
              {savedListing && <ShareSection listing={savedListing} />}
              <Button onClick={onBack} className="mt-4 bg-gradient-to-r from-amber-500 to-amber-300 text-black font-bold">
                Return to home
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-8 grid gap-5 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-medium text-stone-300">
                Listing title *
                <Input name="title" required maxLength={100} defaultValue={editing?.title} placeholder="e.g. 3-bedroom duplex" />
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-300">
                Property type *
                <select
                  name="type"
                  className="h-10 rounded-md border border-[#3a3428] bg-[#121110] text-[#f3ead3] px-3 text-sm outline-none focus:ring-2 focus:ring-amber-500"
                  defaultValue={editing?.type ?? "sale"}
                >
                  <option value="sale">For sale</option>
                  <option value="rent">For rent</option>
                  <option value="shortlet">Short-let</option>
                  <option value="land">Land & plots</option>
                  <option value="commercial">Commercial</option>
                </select>
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-300">
                Area / neighbourhood *
                <Input name="area" required maxLength={80} defaultValue={editing?.area} placeholder="Bodija, Ibadan" />
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-300 sm:col-span-2">
                Street address / landmark (optional)
                <Input name="address" maxLength={160} defaultValue={editing?.address} placeholder="e.g. 12 Aare Avenue, Old Bodija, Ibadan" />
                <span className="text-xs font-normal text-stone-400">This helps the satellite map show the exact place.</span>
              </label>
              <div className="grid gap-2 text-sm font-medium text-stone-300">
                <span>Price *</span>
                <div className="flex gap-2">
                  <select
                    name="currency"
                    aria-label="Currency"
                    value={currencyCode}
                    onChange={(event) => setCurrencyCode(event.target.value)}
                    className="h-10 w-40 shrink-0 rounded-md border border-[#3a3428] bg-[#121110] text-[#f3ead3] px-2 text-sm outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    {CURRENCIES.map((currency) => (
                      <option key={currency.code} value={currency.code}>
                        {currency.code} {currency.symbol} - {currency.name}
                      </option>
                    ))}
                  </select>
                  <Input
                    name="price"
                    required
                    maxLength={40}
                    defaultValue={initialPrice.amount}
                    placeholder="95,000,000"
                    aria-label="Price amount"
                  />
                </div>
                <span className="text-xs font-normal text-stone-400">
                  Pick any currency from the list, then type the amount.
                </span>
              </div>
              <label className="grid gap-2 text-sm font-medium text-stone-300">
                Bedrooms
                <Input name="beds" type="number" min="0" max="30" defaultValue={editing?.beds ?? 0} />
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-300">
                Bathrooms
                <Input name="baths" type="number" min="0" max="30" defaultValue={editing?.baths ?? 0} />
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-300 sm:col-span-2">
                Image URL (optional)
                <Input name="image" type="url" defaultValue={editing?.image} placeholder="https://example.com/photo.jpg" />
              </label>

              <div className="grid gap-2 text-sm font-medium text-stone-300 sm:col-span-2">
                <label htmlFor="property-images" className="flex items-center gap-2">
                  <ImagePlus size={16} /> {editing ? "Add more property images (optional)" : "Upload property images"}
                </label>
                <input
                  id="property-images"
                  name="images"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImagesChange}
                  className="block w-full rounded-md border border-[#3a3428] bg-[#121110] text-[#f3ead3] px-3 py-2 text-sm file:mr-3 file:border-0 file:bg-amber-400 file:px-3 file:py-1 file:font-bold file:text-black"
                />
                <span className="text-xs font-normal text-stone-300">
                  Up to {MAX_IMAGES} images, 10 MB each. Every picture gets the AfoLux logo watermark. Use the arrows or drag a picture to move it. Use the bin to delete a wrong picture.
                </span>
                {mediaLoading && (
                  <span className="text-xs font-normal text-amber-200">Loading current pictures...</span>
                )}
                {images.length > 0 && (
                  <div className="mt-1 flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-black/30 p-3">
                    <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-amber-400/30 bg-black">
                      <img src={images[0].url} alt="Picture thumbnail preview" className="h-full w-full object-cover" />
                      <PhotoWatermark compact />
                    </div>
                    <div className="text-xs font-normal text-stone-300">
                      <p className="flex items-center gap-1.5 text-xs font-bold text-amber-200">
                        <Star size={13} /> Picture thumbnail
                      </p>
                      <p className="mt-1">
                        The first picture is the listing thumbnail. Use the "Thumbnail" button on another picture to change it.
                      </p>
                    </div>
                  </div>
                )}
                {images.length > 0 && (
                  <div className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {images.map((item, index) => (
                      <div
                        key={item.id}
                        draggable
                        onDragStart={(event) => {
                          setDragImageId(item.id);
                          event.dataTransfer.effectAllowed = "move";
                          event.dataTransfer.setData("text/plain", item.id);
                        }}
                        onDragOver={(event) => {
                          event.preventDefault();
                          event.dataTransfer.dropEffect = "move";
                        }}
                        onDrop={(event) => {
                          event.preventDefault();
                          handleDrop(item.id);
                        }}
                        onDragEnd={() => setDragImageId(null)}
                        className={`relative h-36 cursor-grab overflow-hidden rounded-lg border bg-black active:cursor-grabbing ${
                          index === 0 ? "border-amber-400/60" : "border-white/10"
                        } ${dragImageId === item.id ? "opacity-50" : ""}`}
                      >
                        <img
                          src={item.url}
                          alt={`Property image preview ${index + 1}`}
                          className="pointer-events-none h-full w-full object-cover"
                        />
                        <PhotoWatermark compact />
                        {index === 0 && (
                          <span className="absolute left-2 top-2 z-30 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-black">
                            Thumbnail
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => removeImage(item.id)}
                          aria-label={`Delete picture ${index + 1}`}
                          className="absolute right-2 top-2 z-30 rounded-full bg-black/80 p-1.5 text-red-300 ring-1 ring-white/15 transition hover:bg-red-500 hover:text-white"
                        >
                          <Trash2 size={13} />
                        </button>
                        <div className="absolute inset-x-2 bottom-2 z-30 flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveImage(index, index - 1)}
                              disabled={index === 0}
                              aria-label="Move picture left"
                              className="rounded-full bg-black/80 p-1.5 text-white ring-1 ring-white/15 transition hover:bg-amber-400 hover:text-black disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              <ChevronLeft size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveImage(index, index + 1)}
                              disabled={index === images.length - 1}
                              aria-label="Move picture right"
                              className="rounded-full bg-black/80 p-1.5 text-white ring-1 ring-white/15 transition hover:bg-amber-400 hover:text-black disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              <ChevronRight size={13} />
                            </button>
                          </div>
                          {index > 0 && (
                            <button
                              type="button"
                              onClick={() => moveImage(index, 0)}
                              className="rounded-full bg-black/80 px-2 py-1 text-[10px] font-bold text-amber-200 ring-1 ring-amber-300/40 transition hover:bg-amber-400 hover:text-black"
                            >
                              Thumbnail
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid gap-2 text-sm font-medium text-stone-300 sm:col-span-2">
                <label htmlFor="property-video" className="flex items-center gap-2">
                  <Video size={16} /> {editing ? "Replace property video (optional)" : "Upload property video"}
                </label>
                <input
                  id="property-video"
                  name="video"
                  type="file"
                  accept="video/*"
                  onChange={handleVideoChange}
                  className="block w-full rounded-md border border-[#3a3428] bg-[#121110] text-[#f3ead3] px-3 py-2 text-sm file:mr-3 file:border-0 file:bg-amber-400 file:px-3 file:py-1 file:font-bold file:text-black"
                />
                <span className="text-xs font-normal text-stone-300">
                  One video, 50 MB or smaller. Use Delete video to remove a wrong video.
                </span>
                {video && (
                  <div className="relative mt-1 overflow-hidden rounded-lg border border-white/10 bg-black">
                    <video
                      src={video.url}
                      controls
                      poster={videoThumb?.url}
                      preload="metadata"
                      className="h-52 w-full bg-black object-contain"
                    />
                    <PhotoWatermark compact />
                    <button
                      type="button"
                      onClick={removeVideo}
                      className="absolute right-2 top-2 z-30 inline-flex items-center gap-1.5 rounded-full bg-black/80 px-2.5 py-1.5 text-xs font-bold text-red-300 ring-1 ring-white/15 transition hover:bg-red-500 hover:text-white"
                    >
                      <Trash2 size={13} /> Delete video
                    </button>
                  </div>
                )}
                {video && (
                  <div className="mt-2 grid gap-3 rounded-xl border border-white/10 bg-black/30 p-3 sm:grid-cols-[140px_1fr] sm:items-center">
                    <div className="relative h-24 overflow-hidden rounded-lg border border-amber-400/25 bg-black">
                      {videoThumb ? (
                        <>
                          <img src={videoThumb.url} alt="Video thumbnail preview" className="h-full w-full object-cover" />
                          <PhotoWatermark compact />
                        </>
                      ) : (
                        <div className="flex h-full items-center justify-center px-2 text-center text-xs text-stone-500">
                          No video thumbnail yet
                        </div>
                      )}
                    </div>
                    <div className="grid gap-2 text-xs font-normal text-stone-300">
                      <p className="flex items-center gap-2 text-sm font-medium text-stone-200">
                        <Sparkles size={15} className="text-amber-300" /> Suggested thumbnails from your video
                      </p>
                      {thumbsLoading ? (
                        <span className="text-xs text-amber-200">Picking good frames from your video...</span>
                      ) : videoThumbs.length > 0 ? (
                        <div className="grid grid-cols-4 gap-2">
                          {videoThumbs.map((item, index) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setVideoThumb(item)}
                              aria-label={`Use suggested thumbnail ${index + 1}`}
                              className={`relative h-14 overflow-hidden rounded-md border transition ${
                                videoThumb?.id === item.id
                                  ? "border-amber-400 ring-2 ring-amber-400/50"
                                  : "border-white/15 hover:border-amber-300"
                              }`}
                            >
                              <img src={item.url} alt={`Suggested thumbnail ${index + 1}`} className="h-full w-full object-cover" />
                              {index === 0 && (
                                <span className="absolute left-1 top-1 rounded bg-amber-400 px-1 py-0.5 text-[9px] font-bold text-black">Best</span>
                              )}
                              {videoThumb?.id === item.id && (
                                <span className="absolute right-1 top-1 rounded bg-black/80 px-1 py-0.5 text-[9px] font-bold text-amber-200">In use</span>
                              )}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-stone-400">No frames found yet. You can upload your own picture below.</span>
                      )}
                      <label htmlFor="property-video-thumb" className="flex items-center gap-2 text-sm font-medium text-stone-200">
                        <ImagePlus size={15} /> Or upload your own thumbnail (optional)
                      </label>
                      <input
                        id="property-video-thumb"
                        name="videoThumbnail"
                        type="file"
                        accept="image/*"
                        onChange={handleVideoThumbChange}
                        className="block w-full rounded-md border border-[#3a3428] bg-[#121110] text-[#f3ead3] px-3 py-2 text-xs file:mr-3 file:border-0 file:bg-amber-400 file:px-3 file:py-1 file:font-bold file:text-black"
                      />
                      <span className="text-xs font-normal text-stone-400">
                        This picture shows on the listing card before the video plays. Tap a suggested frame or upload your own.
                      </span>
                      {videoThumb && (
                        <button
                          type="button"
                          onClick={removeVideoThumb}
                          className="inline-flex w-fit items-center gap-1.5 rounded-full border border-red-400/30 bg-red-500/10 px-3 py-1.5 text-xs font-bold text-red-200 transition hover:bg-red-500 hover:text-white"
                        >
                          <Trash2 size={12} /> Remove video thumbnail
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid gap-2 text-sm font-medium text-stone-300 sm:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="property-description">Description *</label>
                  <button
                    type="button"
                    onClick={() => void rewriteDescription()}
                    disabled={rewriting || !description.trim()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/10 px-3 py-1.5 text-xs font-bold text-amber-200 transition hover:bg-amber-400 hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Sparkles size={13} /> {rewriting ? "Rewriting..." : "Rewrite with AI"}
                  </button>
                </div>
                <textarea
                  id="property-description"
                  name="description"
                  required
                  maxLength={1000}
                  rows={4}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  className="rounded-md border border-[#3a3428] bg-[#121110] text-[#f3ead3] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500"
                  placeholder="Share important property details."
                />
                <span className="text-xs font-normal text-stone-400">
                  Let AI rephrase your description. Your own words stay until you accept the new text.
                </span>
                {suggestion && (
                  <div className="grid gap-2 rounded-xl border border-amber-400/25 bg-black/40 p-3">
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-300">
                      <Sparkles size={13} /> AI suggestion
                    </p>
                    <p className="text-sm font-normal leading-6 text-stone-100">{suggestion}</p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDescription(suggestion);
                          setSuggestion("");
                        }}
                        className="rounded-full bg-gradient-to-r from-amber-500 to-amber-300 px-3.5 py-1.5 text-xs font-bold text-black transition hover:brightness-110"
                      >
                        Use this
                      </button>
                      <button
                        type="button"
                        onClick={() => void rewriteDescription()}
                        disabled={rewriting}
                        className="rounded-full border border-amber-400/35 bg-amber-400/10 px-3.5 py-1.5 text-xs font-bold text-amber-200 transition hover:bg-amber-400 hover:text-black disabled:opacity-50"
                      >
                        {rewriting ? "Rewriting..." : "Try again"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSuggestion("")}
                        className="rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-bold text-stone-300 transition hover:border-stone-400"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                )}
              </div>
              <label className="grid gap-2 text-sm font-medium text-stone-300 sm:col-span-2">
                Contact phone *
                <Input name="contact" type="tel" required maxLength={24} defaultValue={editing?.contact} placeholder="+234 800 000 0000" />
              </label>
              {error && (
                <p role="alert" className="text-sm text-red-300 sm:col-span-2">
                  {error}
                </p>
              )}
              <div className="sm:col-span-2">
                {markProgress && (
                  <p className="mb-3 text-xs font-semibold text-amber-200">{markProgress}</p>
                )}
                <Button
                  type="submit"
                  disabled={mediaLoading || Boolean(markProgress)}
                  className="bg-gradient-to-r from-amber-500 to-amber-300 text-black font-bold hover:bg-stone-800 disabled:opacity-60"
                >
                  {markProgress ? "Adding logo..." : editing ? "Save changes" : "Post property"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
