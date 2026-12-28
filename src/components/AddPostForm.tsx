import { ArrowLeft, CheckCircle2, ImagePlus, Video } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { PropertyListing, PropertyType } from "@/data/listings";
import { readLocalList, writeListingMedia, writeLocalList } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AddPostForm({ onBack }: { onBack: () => void }) {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const type = String(form.get("type")) as PropertyType;
    const title = String(form.get("title") || "").trim();
    const area = String(form.get("area") || "").trim();
    const price = String(form.get("price") || "").trim();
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
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=900&q=80";

    if (!title || !area || !price || !description || !contact) {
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

    const mediaId =
      imageFiles.length || video ? `local-media-${Date.now()}` : undefined;

    const listing: PropertyListing = {
      id: `local-${Date.now()}`,
      title,
      area,
      price,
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
      if (mediaId) {
        await writeListingMedia(mediaId, { images: imageFiles, video });
      }
      const current = readLocalList<PropertyListing>("afoluxhomes.properties");
      writeLocalList("afoluxhomes.properties", [listing, ...current]);
      setSubmitted(true);
      formElement.reset();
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
            List your property
          </h1>
          <p className="mt-3 text-sm leading-6 text-stone-300">
            Add the property details and a contact number so interested visitors can reach you.
            Listings submitted here are stored only in this browser and are not sent to Afoluxhomes.
          </p>

          {submitted ? (
            <div role="status" className="mt-8 rounded-xl bg-emerald-400/10 p-5 text-emerald-200 ring-1 ring-emerald-400/30">
              <p className="flex items-center gap-2 font-semibold">
                <CheckCircle2 size={20} /> Property posted on this device
              </p>
              <p className="mt-2 text-sm">
                It will appear in the property pages opened from this browser. Uploaded images and
                video remain available on this device until browser data is cleared.
              </p>
              <Button onClick={onBack} className="mt-4 bg-gradient-to-r from-amber-500 to-amber-300 text-black font-bold">
                Return to home
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-8 grid gap-5 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-medium text-stone-300">
                Listing title *
                <Input name="title" required maxLength={100} placeholder="e.g. 3-bedroom duplex" />
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-300">
                Property type *
                <select
                  name="type"
                  className="h-10 rounded-md border border-[#3a3428] bg-[#121110] text-[#f3ead3] px-3 text-sm outline-none focus:ring-2 focus:ring-amber-500"
                  defaultValue="sale"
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
                <Input name="area" required maxLength={80} placeholder="Bodija, Ibadan" />
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-300">
                Price *
                <Input name="price" required maxLength={40} placeholder="₦95,000,000" />
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-300">
                Bedrooms
                <Input name="beds" type="number" min="0" max="30" defaultValue="0" />
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-300">
                Bathrooms
                <Input name="baths" type="number" min="0" max="30" defaultValue="0" />
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-300 sm:col-span-2">
                Image URL (optional)
                <Input name="image" type="url" placeholder="https://example.com/photo.jpg" />
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-300 sm:col-span-2">
                <span className="flex items-center gap-2">
                  <ImagePlus size={16} /> Upload property images
                </span>
                <input
                  name="images"
                  type="file"
                  accept="image/*"
                  multiple
                  className="block w-full rounded-md border border-[#3a3428] bg-[#121110] text-[#f3ead3] px-3 py-2 text-sm file:mr-3 file:border-0 file:bg-amber-400 file:px-3 file:py-1 file:font-bold file:text-black"
                />
                <span className="text-xs font-normal text-stone-300">
                  Up to 8 images, 10 MB each.
                </span>
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-300 sm:col-span-2">
                <span className="flex items-center gap-2">
                  <Video size={16} /> Upload property video
                </span>
                <input
                  name="video"
                  type="file"
                  accept="video/*"
                  className="block w-full rounded-md border border-[#3a3428] bg-[#121110] text-[#f3ead3] px-3 py-2 text-sm file:mr-3 file:border-0 file:bg-amber-400 file:px-3 file:py-1 file:font-bold file:text-black"
                />
                <span className="text-xs font-normal text-stone-300">
                  One video, 50 MB or smaller.
                </span>
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-300 sm:col-span-2">
                Description *
                <textarea
                  name="description"
                  required
                  maxLength={1000}
                  rows={4}
                  className="rounded-md border border-[#3a3428] bg-[#121110] text-[#f3ead3] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500"
                  placeholder="Share important property details."
                />
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-300 sm:col-span-2">
                Contact phone *
                <Input name="contact" type="tel" required maxLength={24} placeholder="+234 800 000 0000" />
              </label>
              {error && (
                <p role="alert" className="text-sm text-red-300 sm:col-span-2">
                  {error}
                </p>
              )}
              <div className="sm:col-span-2">
                <Button type="submit" className="bg-gradient-to-r from-amber-500 to-amber-300 text-black font-bold hover:bg-stone-800">
                  Post property
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
