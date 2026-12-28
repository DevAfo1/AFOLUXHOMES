import { ArrowLeft, CheckCircle2, Facebook, KeyRound, Mail, Phone, UserRoundPlus } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isSupabaseConfigured } from "@/lib/supabaseConfig";

type ContactMethod = "email" | "phone";
type SupabaseError = { msg?: string; message?: string; error_description?: string };

function getErrorMessage(payload: SupabaseError, fallback: string) {
  return payload.msg || payload.message || payload.error_description || fallback;
}

async function saveVerifiedProfile(accessToken: string) {
  const response = await fetch("/api/users/profile", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ accessToken }),
  });
  const result = (await response.json()) as SupabaseError;
  if (!response.ok) {
    throw new Error(getErrorMessage(result, "Your verified account profile could not be saved."));
  }
}

async function getSupabase() {
  const { supabase } = await import("@/lib/supabaseClient.js");
  return supabase;
}

export default function SignUpPage({ onBack }: { onBack: () => void }) {
  const [method, setMethod] = useState<ContactMethod>("email");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pendingPhone, setPendingPhone] = useState("");
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    let active = true;
    const completeSignIn = async () => {
      if (!window.location.hash.includes("access_token=")) return;
      const supabase = await getSupabase();
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const accessToken = data.session?.access_token;
      if (!accessToken) throw new Error("Social sign-up did not return a valid session.");

      const { data: userData, error: userError } = await supabase.auth.getUser(accessToken);
      if (userError) throw userError;
      await saveVerifiedProfile(accessToken);

      window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
      if (active) {
        setVerified(true);
        const user = userData.user;
        setMessage(
          `Your account is ready${user.email ? ` for ${user.email}` : user.phone ? ` for ${user.phone}` : ""}. Your profile was saved.`,
        );
      }
    };

    completeSignIn().catch((authError: unknown) => {
      if (active) {
        setError(authError instanceof Error ? authError.message : "Social sign-up could not be completed.");
      }
    });
    return () => {
      active = false;
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!isSupabaseConfigured) {
      setError("Sign-up is not configured yet. Add the Supabase project URL and anon key to the app environment.");
      return;
    }

    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") || "");
    const fullName = String(form.get("fullName") || "").trim();
    const identifier = String(form.get("identifier") || "").trim();

    try {
      const supabase = await getSupabase();
      const result =
        method === "email"
          ? await supabase.auth.signUp({
              email: identifier,
              password,
              options: { data: { full_name: fullName } },
            })
          : await supabase.auth.signUp({
              phone: identifier,
              password,
              options: { data: { full_name: fullName } },
            });
      if (result.error) throw result.error;

      if (method === "phone" && !result.data.session) {
        setPendingPhone(identifier);
        setMessage("Enter the verification code sent to your phone to finish creating your account.");
      } else if (result.data.session) {
        await saveVerifiedProfile(result.data.session.access_token);
        setVerified(true);
        setMessage("Your account and profile have been created.");
        event.currentTarget.reset();
      } else {
        setMessage("Account request received. Check your email for the confirmation link; your profile will be saved after verification.");
        event.currentTarget.reset();
      }
    } catch (signupError: unknown) {
      setError(signupError instanceof Error ? signupError.message : "Account creation failed.");
    }
  }

  async function verifyPhone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!isSupabaseConfigured) return;

    const form = new FormData(event.currentTarget);
    const token = String(form.get("code") || "").trim();
    try {
      const supabase = await getSupabase();
      const { data, error: verifyError } = await supabase.auth.verifyOtp({
        phone: pendingPhone,
        token,
        type: "sms",
      });
      if (verifyError) throw verifyError;
      if (!data.session?.access_token) {
        throw new Error("Phone verification completed, but no sign-in session was returned. Please sign in and retry.");
      }
      await saveVerifiedProfile(data.session.access_token);
      setVerified(true);
      setPendingPhone("");
      setMessage("Your phone number is verified and your account is ready.");
    } catch (verificationError: unknown) {
      setError(verificationError instanceof Error ? verificationError.message : "Phone verification failed.");
    }
  }

  function signUpWith(provider: "google" | "facebook") {
    if (!isSupabaseConfigured) {
      setError("Social sign-up is not configured yet. Add the Supabase project URL and anon key.");
      return;
    }
    setError("");
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    void getSupabase()
      .then((supabase) => supabase.auth.signInWithOAuth({ provider, options: { redirectTo } }))
      .then(({ error: oauthError }) => {
        if (oauthError) setError(oauthError.message);
      })
      .catch((oauthError: unknown) => {
        setError(oauthError instanceof Error ? oauthError.message : "Social sign-up could not be started.");
      });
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
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <UserRoundPlus size={24} />
          </div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.3em] text-amber-600">
            Afoluxhomes account
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-stone-950">Create your account</h1>
          <p className="mt-3 text-sm leading-6 text-stone-600">
            Sign up with your email or phone number, or continue with Google or Facebook.
          </p>

          {!isSupabaseConfigured && (
            <p role="status" className="mt-5 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              Supabase setup is required to enable account sign-up. Configure
              <code className="mx-1 font-semibold">VITE_SUPABASE_URL</code> and
              <code className="mx-1 font-semibold">VITE_SUPABASE_ANON_KEY</code>.
            </p>
          )}

          {verified ? (
            <div role="status" className="mt-7 rounded-xl bg-emerald-50 p-5 text-emerald-900">
              <p className="flex items-center gap-2 font-semibold">
                <CheckCircle2 size={20} /> Account ready
              </p>
              <p className="mt-2 text-sm">{message}</p>
              <Button onClick={onBack} className="mt-4 bg-stone-950 text-amber-300">
                Return to home
              </Button>
            </div>
          ) : pendingPhone ? (
            <form onSubmit={verifyPhone} className="mt-7 grid gap-5">
              <p className="text-sm text-stone-600">Verification code sent to {pendingPhone}.</p>
              <label className="grid gap-2 text-sm font-medium text-stone-700">
                SMS verification code
                <Input name="code" required inputMode="numeric" autoComplete="one-time-code" />
              </label>
              {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
              <Button type="submit" className="bg-stone-950 text-amber-300">Verify phone</Button>
            </form>
          ) : (
            <>
              <div className="mt-7 grid grid-cols-2 gap-2 rounded-lg bg-stone-100 p-1">
                <button
                  type="button"
                  onClick={() => setMethod("email")}
                  aria-pressed={method === "email"}
                  className={`rounded-md px-3 py-2 text-sm font-semibold ${method === "email" ? "bg-white text-stone-950 shadow-sm" : "text-stone-600"}`}
                >
                  <Mail size={15} className="mr-2 inline" /> Email
                </button>
                <button
                  type="button"
                  onClick={() => setMethod("phone")}
                  aria-pressed={method === "phone"}
                  className={`rounded-md px-3 py-2 text-sm font-semibold ${method === "phone" ? "bg-white text-stone-950 shadow-sm" : "text-stone-600"}`}
                >
                  <Phone size={15} className="mr-2 inline" /> Phone
                </button>
              </div>
              <form onSubmit={submit} className="mt-5 grid gap-5">
                <label className="grid gap-2 text-sm font-medium text-stone-700">
                  Full name
                  <Input name="fullName" autoComplete="name" maxLength={100} />
                </label>
                <label className="grid gap-2 text-sm font-medium text-stone-700">
                  {method === "email" ? "Email address" : "Phone number"}
                  <Input
                    name="identifier"
                    type={method === "email" ? "email" : "tel"}
                    required
                    autoComplete={method === "email" ? "email" : "tel"}
                    placeholder={method === "phone" ? "+234…" : "you@example.com"}
                  />
                </label>
                <label className="grid gap-2 text-sm font-medium text-stone-700">
                  Password
                  <Input name="password" type="password" required minLength={8} autoComplete="new-password" />
                  <span className="text-xs font-normal text-stone-500">Use at least 8 characters.</span>
                </label>
                {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
                {message && <p role="status" className="text-sm text-emerald-800">{message}</p>}
                <Button type="submit" disabled={!isSupabaseConfigured} className="bg-stone-950 text-amber-300">
                  Create account
                </Button>
              </form>

              <div className="my-6 flex items-center gap-3 text-xs text-stone-400">
                <span className="h-px flex-1 bg-stone-200" />
                OR SIGN UP WITH
                <span className="h-px flex-1 bg-stone-200" />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Button type="button" variant="outline" disabled={!isSupabaseConfigured} onClick={() => signUpWith("google")}>
                  <span aria-hidden="true" className="mr-2 font-bold text-base">G</span> Google
                </Button>
                <Button type="button" variant="outline" disabled={!isSupabaseConfigured} onClick={() => signUpWith("facebook")}>
                  <Facebook size={16} className="mr-2 text-blue-700" /> Facebook
                </Button>
              </div>

              <div className="mt-5 rounded-lg border border-stone-200 bg-stone-50 p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-stone-800">
                  <KeyRound size={16} /> Passkey
                </p>
                <p className="mt-1 text-xs leading-5 text-stone-600">
                  Passkey sign-up is not available until a passkey authentication service is configured for this project.
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
