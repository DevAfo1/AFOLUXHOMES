import { useState, type FormEvent } from "react";
import { BellRing, CheckCircle2 } from "lucide-react";

export default function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setError("Please enter a valid email address.");
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: clean }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.saved) {
        setError("We could not save your email. Please try again.");
        return;
      }
      if (data.alreadySubscribed) {
        setMessage("You are already on the list. We will keep you posted.");
      } else {
        setMessage("You are on the list. Afoluxhomes updates will come to your email.");
      }
      setEmail("");
    } catch {
      setError("We could not save your email. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-amber-400/20 bg-gradient-to-r from-amber-400/[0.08] via-white/[0.02] to-transparent p-5 sm:p-7">
        <div className="grid items-center gap-5 lg:grid-cols-[1fr_minmax(360px,460px)]">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.26em] text-amber-400">
              <BellRing size={14} /> Afoluxhomes newsletter
            </p>
            <h2 className="mt-2 font-serif text-2xl font-bold text-white">Get company updates and new listings</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-stone-400">
              Add your email to receive Afoluxhomes news, new property alerts and housing updates.
            </p>
          </div>
          <form onSubmit={subscribe} data-analytics-form="newsletter" className="grid gap-2">
            <label htmlFor="newsletter-email" className="sr-only">Email address</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="h-11 w-full rounded-full border border-[#3a3428] bg-[#121110] px-4 text-sm text-[#f3ead3] outline-none placeholder:text-stone-500 focus:ring-2 focus:ring-amber-500"
              />
              <button
                type="submit"
                disabled={saving}
                className="h-11 shrink-0 rounded-full bg-gradient-to-r from-amber-500 to-amber-300 px-5 text-sm font-bold text-black transition hover:brightness-110 disabled:opacity-60"
              >
                {saving ? "Subscribing…" : "Subscribe"}
              </button>
            </div>
            {error && <p role="alert" className="text-xs text-red-300">{error}</p>}
            {message && (
              <p role="status" className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                <CheckCircle2 size={14} /> {message}
              </p>
            )}
            <p className="text-xs leading-5 text-stone-400">
              You can also follow our updates with{" "}
              <a href="/rss.xml" className="font-semibold text-amber-300 underline-offset-4 transition hover:text-amber-100 hover:underline">RSS</a>.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
