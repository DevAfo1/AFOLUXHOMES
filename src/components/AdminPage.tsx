import { ArrowLeft, LogOut, ShieldCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isAdminEmail } from "@/lib/admin";

type Props = {
  onBack: () => void;
  onOpenList: () => void;
  onAdminChange: (isAdmin: boolean) => void;
  notice?: string;
};

async function getSupabase() {
  const { supabase } = await import("@/lib/supabaseClient.js");
  return supabase;
}

export default function AdminPage({ onBack, onOpenList, onAdminChange, notice = "" }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [signedIn, setSignedIn] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getSupabase()
      .then((supabase) => supabase.auth.getSession())
      .then(({ data }) => {
        const userEmail = data.session?.user?.email;
        if (active && isAdminEmail(userEmail)) {
          setSignedIn(userEmail ?? null);
          onAdminChange(true);
        }
      })
      .catch(() => {
        if (active) setError("Admin sign-in is not available right now. Please try again.");
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const supabase = await getSupabase();
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) throw authError;
      const userEmail = data.user?.email ?? null;
      if (!isAdminEmail(userEmail)) {
        await supabase.auth.signOut();
        onAdminChange(false);
        setError("This account is not the owner account. Only the Afoluxhomes owner can list or edit properties.");
        return;
      }
      setSignedIn(userEmail);
      setPassword("");
      onAdminChange(true);
    } catch (authError: unknown) {
      const message = authError instanceof Error ? authError.message : "";
      setError(
        /invalid login credentials/i.test(message)
          ? "The email or password is not correct."
          : message || "Admin sign-in failed. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    try {
      const supabase = await getSupabase();
      await supabase.auth.signOut();
    } catch {
      // The local admin state is still cleared below.
    }
    setSignedIn(null);
    setPassword("");
    onAdminChange(false);
  }

  return (
    <main className="min-h-[75vh] bg-[#080707] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl">
        <button
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-stone-300 hover:text-amber-300"
        >
          <ArrowLeft size={16} /> Back to home
        </button>
        <section className="rounded-2xl border border-amber-400/15 bg-[#12100c] p-6 shadow-sm sm:p-9">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/30">
            <ShieldCheck size={24} />
          </div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.3em] text-amber-400">
            Afoluxhomes owner area
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-white">Admin sign in</h1>
          <p className="mt-3 text-sm leading-6 text-stone-300">
            Only the Afoluxhomes owner account can upload, list or edit a property. Other visitors can sign up as normal members and use the reviews, community, newsletter and other visitor features.
          </p>

          {notice && !signedIn && (
            <p role="status" className="mt-5 rounded-lg bg-amber-400/10 p-3 text-sm text-amber-200 ring-1 ring-amber-400/25">
              {notice}
            </p>
          )}

          {signedIn ? (
            <div className="mt-7 rounded-xl bg-emerald-400/10 p-5 text-emerald-200 ring-1 ring-emerald-400/30">
              <p className="flex items-center gap-2 font-semibold">
                <ShieldCheck size={20} /> Admin signed in
              </p>
              <p className="mt-2 text-sm">{signedIn}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button type="button" onClick={onOpenList} className="bg-gradient-to-r from-amber-500 to-amber-300 font-bold text-black">
                  List or edit a property
                </Button>
                <Button type="button" variant="outline" onClick={() => void signOut()}>
                  <LogOut size={15} className="mr-2" /> Sign out
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-7 grid gap-5">
              <label className="grid gap-2 text-sm font-medium text-stone-300">
                Admin email
                <Input
                  type="email"
                  required
                  autoComplete="username"
                  placeholder="Owner email address"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
              <label className="grid gap-2 text-sm font-medium text-stone-300">
                Password
                <Input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </label>
              {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
              <Button type="submit" disabled={busy} className="bg-gradient-to-r from-amber-500 to-amber-300 font-bold text-black">
                {busy ? "Signing in..." : "Sign in as admin"}
              </Button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
