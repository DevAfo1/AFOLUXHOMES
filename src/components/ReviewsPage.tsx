import { ArrowLeft, Star } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { readLocalList, writeLocalList } from "@/lib/utils";
import { sanitizeText, sanitizeName } from "@/lib/security";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Review = {
  id: string;
  name: string;
  rating: number;
  message: string;
  createdAt: string;
};

const STORAGE_KEY = "afoluxhomes.reviews";

export default function ReviewsPage({ onBack }: { onBack: () => void }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      setReviews(readLocalList<Review>(STORAGE_KEY));
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? `Saved reviews could not be loaded: ${loadError.message}`
          : "Saved reviews could not be loaded.",
      );
    }
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const trimmedName = sanitizeName(name);
    const trimmedMessage = sanitizeText(message, 1000);
    if (!trimmedName || trimmedMessage.length < 10) {
      setError("Enter your name and a review of at least 10 characters.");
      return;
    }

    const review: Review = {
      id: `review-${Date.now()}`,
      name: trimmedName,
      rating,
      message: trimmedMessage,
      createdAt: new Date().toISOString(),
    };
    const nextReviews = [review, ...reviews];
    try {
      writeLocalList(STORAGE_KEY, nextReviews);
      setReviews(nextReviews);
      setName("");
      setMessage("");
      setRating(5);
      setNotice("Your review was saved in this browser.");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? `Your review could not be saved: ${saveError.message}`
          : "Your review could not be saved.",
      );
    }
  }

  return (
    <main className="min-h-[75vh] bg-[#080707] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <button
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-stone-300 hover:text-amber-300"
        >
          <ArrowLeft size={16} /> Return to home
        </button>
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <section>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-400">
              Client feedback
            </p>
            <h1 className="mt-3 font-serif text-3xl font-bold text-white sm:text-5xl">
              Reviews
            </h1>
            <p className="mt-3 max-w-xl text-stone-300">
              Reviews posted here are stored only in this browser; they are not published or
              submitted to Afoluxhomes.
            </p>
            <div className="mt-8 space-y-4">
              {reviews.length ? (
                reviews.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-2xl border border-amber-400/15 bg-[#12100c] p-5 shadow-sm"
                  >
                    <div className="flex items-center gap-1 text-amber-500" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: review.rating }, (_, index) => (
                        <Star key={index} size={16} className="fill-current" />
                      ))}
                    </div>
                    <p className="mt-3 leading-7 text-stone-300">{review.message}</p>
                    <p className="mt-4 text-sm font-semibold text-white">{review.name}</p>
                    <time className="mt-1 block text-xs text-stone-300" dateTime={review.createdAt}>
                      {new Date(review.createdAt).toLocaleDateString()}
                    </time>
                  </article>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-[#3a3428] bg-[#121110] text-[#f3ead3] p-8 text-center">
                  <Star className="mx-auto text-amber-500" />
                  <h2 className="mt-3 font-serif text-xl font-bold text-white">
                    Be the first to share feedback
                  </h2>
                  <p className="mt-2 text-sm text-stone-300">
                    No browser-saved reviews are available yet.
                  </p>
                </div>
              )}
            </div>
          </section>

          <aside className="h-fit rounded-2xl border border-amber-400/15 bg-[#12100c] p-6 shadow-sm sm:p-8">
            <h2 className="font-serif text-2xl font-bold text-white">Write a review</h2>
            <form onSubmit={submit} className="mt-6 grid gap-5">
              <label className="grid gap-2 text-sm font-medium text-stone-300">
                Your name
                <Input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                  maxLength={100}
                />
              </label>
              <fieldset>
                <legend className="mb-2 text-sm font-medium text-stone-300">
                  Your rating
                </legend>
                <div className="flex gap-1">
                  {Array.from({ length: 5 }, (_, index) => {
                    const value = index + 1;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        aria-label={`${value} star${value === 1 ? "" : "s"}`}
                        aria-pressed={rating === value}
                        className="rounded p-1 text-amber-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                      >
                        <Star
                          size={24}
                          className={value <= rating ? "fill-current" : ""}
                        />
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <label className="grid gap-2 text-sm font-medium text-stone-300">
                Your experience
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  required
                  minLength={10}
                  maxLength={1000}
                  rows={5}
                  className="rounded-md border border-[#3a3428] bg-[#121110] text-[#f3ead3] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500"
                  placeholder="Tell others about your experience."
                />
              </label>
              {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
              {notice && <p role="status" className="text-sm text-emerald-300">{notice}</p>}
              <Button type="submit" className="w-fit bg-gradient-to-r from-amber-500 to-amber-300 text-black font-bold">
                Submit review
              </Button>
            </form>
          </aside>
        </div>
      </div>
    </main>
  );
}
