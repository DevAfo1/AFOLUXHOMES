import { ArrowLeft, CheckCircle2, ImagePlus, Video } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import type { PropertyListing, PropertyType } from "@/data/listings";
import {
  LISTING_EDITS_KEY,
  readLocalList,
  readLocalMap,
  writeListingMedia,
  writeLocalList,
  writeLocalMap,
} from "@/lib/utils";
import { CURRENCIES, getCurrency, parsePrice } from "@/lib/currencies";
import { PhotoWatermark } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  onBack: () => void;
  editing?: PropertyListing | null;
};

function formatPrice(amount: string, code: string) {
  const symbol = getCurrency(code).symbol;
  const spacer = /[A-Za-z]$/.test(symbol) ? " " : "";
  return `${symbol}${spacer}${amount.trim()}`;
}

export default function AddPostForm({ onBack, editing }: Props) {
  const initialPrice = parsePrice(editing?.price ?? "", editing?.currency);
  const [currencyCode, setCurrencyCode] = useState(initialPrice.currencyCode);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [savedAsEdit, setSavedAsEdit] = useState(false);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const imageUrlsRef = useRef<string[]>([]);
  const videoUrlRef = useRef<string | null>(null);

  useEffect(() => () => {
    imageUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    if (videoUrlRef.current) URL.revokeObjectURL(videoUrlRef.current);
  }, []);

  function clearPreviews() {
    imageUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    if (videoUrlRef.current) URL.revokeObjectURL(videoUrlRef.current);
    imageUrlsRef.current = [];
    videoUrlRef.current = null;
    setImagePreviews([]);
    setVideoPreview(null);
  }

  function handleImagesChange(event: ChangeEvent<HTMLInputElement>) {
    imageUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    const urls = Array.from(event.target.files ?? [])
      .filter((file) => file.type.startsWith("image/"))
      .map((file) => URL.createObjectURL(file));
    imageUrlsRef.current = urls;
    setImagePreviews(urls);
  }

  function handleVideoChange(event: ChangeEvent<HTMLInputElement>) {
    if (videoUrlRef.current) URL.revokeObjectURL(videoUrlRef.current);
    const file = event.target.files?.[0];
    const url = file ? URL.createObjectURL(file) : null;
    videoUrlRef.current = url;
    setVideoPreview(url);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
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
    const imageFiles = (form.getAll("images") as File[]).filter(
      (file) => file instanceof File && file.size > 0,
    );
    const videoFile = form.get("video");
    const video =
      videoFile instanceof File && videoFile.size > 0 ? videoFile : null;
    const image =
      String(form.get("image") || "").trim() ||
      editing?.image ||
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=600&q=60";

    if (!title || !area || !amount || !description || !contact) {
      setError("Please complete all required fields.");
      return;
    }

    if (imageFiles.length > 8) {
      setError("You can upload up to 8 property images.");
      return;
    }
    if (imageFiles.some((file) => !file.type.startsWith("image/"))) {
      setError("All selected property images must be image files.");
      return;
    }
    if (imageFiles.some((file) => file.size > 10 * 1024 * 1024)) {
      setError("Each property image must be 10 MB or smaller.");
      return;
    }
    if (video && (!video.type.startsWith("video/") || video.size > 50 * 1024 * 1024)) {
      setError("The property video must be a video file no larger than 50 MB.");
      return;
    }

    const hasNewMedia = imageFiles.length > 0 || Boolean(video);
    const mediaId = hasNewMedia
      ? `local-media-${Date.now()}`
      : editing?.mediaId;

    const listing: PropertyListing = {
      id: editing?.id ?? `local-${Date.now()}`,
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
      if (hasNewMedia && mediaId) {
        await writeListingMedia(mediaId, { images: imageFiles, video });
      }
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
      setSubmitted(true);
      formElement.reset();
      clearPreviews();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? `Your listing could not be saved in this browser: ${saveError.message}`
          : "Your listing could not be saved in this browser.",
      );
    }
  }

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
            Listings submitted here are stored only in this browser and are not sent to Afoluxhomes.
          </p>

          {submitted ? (
            <div role="status" className="mt-8 rounded-xl bg-emerald-400/10 p-5 text-emerald-200 ring-1 ring-emerald-400/30">
              <p className="flex items-center gap-2 font-semibold">
                <CheckCircle2 size={20} />{" "}
                {savedAsEdit ? "Property updated on this device" : "Property posted on this device"}
              </p>
              <p className="mt-2 text-sm">
                {savedAsEdit
                  ? "Your changes will show on the property pages opened from this browser."
                  : "It will appear in the property pages opened from this browser."}{" "}
                Uploaded images and video remain available on this device until browser data is cleared.
              </p>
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
                <Input name="address" maxLength={160} defaultValue={editing?.address} placeholder="e.g. 12 Aare Avenue, New Bodija, Ibadan" />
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
                  <ImagePlus size={16} /> {editing ? "Replace property images (optional)" : "Upload property images"}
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
                  Up to 8 images, 10 MB each.{editing ? " Leave empty to keep current images." : ""}
                </span>
                {imagePreviews.length > 0 && (
                  <div className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {imagePreviews.map((url, index) => (
                      <div key={url} className="relative h-24 overflow-hidden rounded-lg border border-white/10 bg-black">
                        <img src={url} alt={`Property image preview ${index + 1}`} className="h-full w-full object-cover" />
                        <PhotoWatermark compact />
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
                  One video, 50 MB or smaller.{editing ? " Leave empty to keep current video." : ""}
                </span>
                {videoPreview && (
                  <div className="relative mt-1 overflow-hidden rounded-lg border border-white/10 bg-black">
                    <video src={videoPreview} controls preload="metadata" className="h-52 w-full bg-black object-contain" />
                    <PhotoWatermark compact />
                  </div>
                )}
              </div>
              <label className="grid gap-2 text-sm font-medium text-stone-300 sm:col-span-2">
                Description *
                <textarea
                  name="description"
                  required
                  maxLength={1000}
                  rows={4}
                  defaultValue={editing?.description}
                  className="rounded-md border border-[#3a3428] bg-[#121110] text-[#f3ead3] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500"
                  placeholder="Share important property details."
                />
              </label>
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
                <Button type="submit" className="bg-gradient-to-r from-amber-500 to-amber-300 text-black font-bold hover:bg-stone-800">
                  {editing ? "Save changes" : "Post property"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
