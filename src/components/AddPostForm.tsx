import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { PropertyListing, PropertyType } from "@/data/listings";
import { readLocalList, writeLocalList } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AddPostForm({ onBack }: { onBack: () => void }) {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const type = String(form.get("type")) as PropertyType;
    const title = String(form.get("title") || "").trim();
    const area = String(form.get("area") || "").trim();
    const price = String(form.get("price") || "").trim();
    const beds = Number(form.get("beds") || 0);
    const baths = Number(form.get("baths") || 0);
    const description = String(form.get("description") || "").trim();
    const contact = String(form.get("contact") || "").trim();
    const image =
      String(form.get("image") || "").trim() ||
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=900&q=80";

    if (!title || !area || !price || !description || !contact) {
      setError("Please complete all required fields.");
      return;
    }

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
      const current = readLocalList<PropertyListing>("afoluxhomes.properties");
      writeLocalList("afoluxhomes.properties", [listing, ...current]);
      setSubmitted(true);
      event.currentTarget.reset();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? `Your listing could not be saved in this browser: ${saveError.message}`
          : "Your listing could not be saved in this browser.",
      );
    }
  }

  return (
    <main className="min-h-[75vh] bg-stone-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <button
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-amber-700"
        >
          <ArrowLeft size={16} /> Back to home
        </button>
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-9">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-600">
            Property listing
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-stone-950">
            List your property
          </h1>
          <p className="mt-3 text-sm leading-6 text-stone-600">
            Add the property details and a contact number so interested visitors can reach you.
            Listings submitted here are stored only in this browser and are not sent to Afoluxhomes.
          </p>

          {submitted ? (
            <div role="status" className="mt-8 rounded-xl bg-emerald-50 p-5 text-emerald-900">
              <p className="flex items-center gap-2 font-semibold">
                <CheckCircle2 size={20} /> Listing saved on this device
              </p>
              <p className="mt-2 text-sm">
                It will appear in the property pages opened from this browser. Contact the office
                directly to have your property reviewed for the public website.
              </p>
              <Button onClick={onBack} className="mt-4 bg-stone-950 text-amber-300">
                Return to home
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-8 grid gap-5 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-medium text-stone-700">
                Listing title *
                <Input name="title" required maxLength={100} placeholder="e.g. 3-bedroom duplex" />
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-700">
                Property type *
                <select
                  name="type"
                  className="h-10 rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-amber-500"
                  defaultValue="sale"
                >
                  <option value="sale">For sale</option>
                  <option value="rent">For rent</option>
                  <option value="shortlet">Short-let</option>
                  <option value="land">Land & plots</option>
                  <option value="commercial">Commercial</option>
                </select>
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-700">
                Area / neighbourhood *
                <Input name="area" required maxLength={80} placeholder="Bodija, Ibadan" />
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-700">
                Price *
                <Input name="price" required maxLength={40} placeholder="₦95,000,000" />
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-700">
                Bedrooms
                <Input name="beds" type="number" min="0" max="30" defaultValue="0" />
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-700">
                Bathrooms
                <Input name="baths" type="number" min="0" max="30" defaultValue="0" />
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-700 sm:col-span-2">
                Image URL
                <Input name="image" type="url" placeholder="https://…" />
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-700 sm:col-span-2">
                Description *
                <textarea
                  name="description"
                  required
                  maxLength={1000}
                  rows={4}
                  className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500"
                  placeholder="Share important property details."
                />
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-700 sm:col-span-2">
                Contact phone *
                <Input name="contact" type="tel" required maxLength={24} placeholder="+234…" />
              </label>
              {error && (
                <p role="alert" className="text-sm text-red-700 sm:col-span-2">
                  {error}
                </p>
              )}
              <div className="sm:col-span-2">
                <Button type="submit" className="bg-stone-950 text-amber-300 hover:bg-stone-800">
                  Save listing on this device
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
