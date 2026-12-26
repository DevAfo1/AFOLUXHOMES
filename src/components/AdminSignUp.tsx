import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { readLocalList, writeLocalList } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type AdminRequest = {
  id: string;
  name: string;
  email: string;
  phone: string;
  requestedAt: string;
};

export default function AdminSignUp({ onBack }: { onBack: () => void }) {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const values = new FormData(event.currentTarget);
    const request: AdminRequest = {
      id: `request-${Date.now()}`,
      name: String(values.get("name") || "").trim(),
      email: String(values.get("email") || "").trim(),
      phone: String(values.get("phone") || "").trim(),
      requestedAt: new Date().toISOString(),
    };

    try {
      const current = readLocalList<AdminRequest>("afoluxhomes.adminRequests");
      writeLocalList("afoluxhomes.adminRequests", [request, ...current]);
      setSubmitted(true);
      event.currentTarget.reset();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? `The request could not be saved: ${saveError.message}`
          : "The request could not be saved.",
      );
    }
  }

  return (
    <main className="min-h-[75vh] bg-stone-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl">
        <button
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-amber-700"
        >
          <ArrowLeft size={16} /> Back to home
        </button>
        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-9">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-600">
            Afoluxhomes
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-stone-950">
            Request admin access
          </h1>
          <p className="mt-3 text-sm leading-6 text-stone-600">
            Submit your contact details for follow-up. This demo has no account server: requests
            stay in this browser and do not grant access or notify the Afoluxhomes team.
          </p>
          {submitted ? (
            <div role="status" className="mt-7 rounded-xl bg-emerald-50 p-5 text-emerald-900">
              <p className="flex items-center gap-2 font-semibold">
                <CheckCircle2 size={20} /> Request saved on this device
              </p>
              <p className="mt-2 text-sm">
                Contact Afoluxhomes directly to complete an actual admin registration.
              </p>
              <a
                href="mailto:afoluxhomes@gmail.com"
                className="mt-4 inline-block text-sm font-semibold underline"
              >
                Email the Afoluxhomes team
              </a>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-7 grid gap-5">
              <label className="grid gap-2 text-sm font-medium text-stone-700">
                Full name *
                <Input name="name" required maxLength={100} autoComplete="name" />
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-700">
                Email address *
                <Input name="email" type="email" required maxLength={254} autoComplete="email" />
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-700">
                Phone number *
                <Input name="phone" type="tel" required maxLength={24} autoComplete="tel" />
              </label>
              {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
              <Button type="submit" className="w-fit bg-stone-950 text-amber-300">
                Save access request
              </Button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
