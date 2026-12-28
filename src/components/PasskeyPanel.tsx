import { Fingerprint, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

type PasskeyItem = {
  id: string;
  friendly_name?: string;
  created_at?: string;
  last_used_at?: string;
};

type Props = {
  onAuthChange?: (email: string | null) => void;
};

async function getSupabase() {
  const { supabase } = await import("@/lib/supabaseClient.js");
  return supabase;
}

function describePasskeyError(error: unknown) {
  const raw = error as { name?: string; message?: string; code?: string; error_code?: string };
  const message = raw?.message || "";
  const code = `${raw?.error_code || ""} ${raw?.code || ""} ${message}`.toLowerCase();
  if (raw?.name === "NotAllowedError" || /cancel|abort|timed out|timeout/.test(code)) {
    return "The passkey request was canceled or timed out. Please try again.";
  }
  if (code.includes("passkey_disabled")) {
    return "Passkey sign-in is not enabled for this site yet.";
  }
  if (code.includes("webauthn_credential_exists")) {
    return "This device already has a passkey for this account.";
  }
  if (code.includes("webauthn_credential_not_found")) {
    return "No passkey was found for this site. Sign in with your email first, then create a passkey.";
  }
  if (code.includes("webauthn_challenge_expired")) {
    return "The passkey request expired. Please try again.";
  }
  if (code.includes("too_many_passkeys")) {
    return "This account has reached the passkey limit.";
  }
  if (code.includes("email_not_confirmed") || code.includes("phone_not_confirmed")) {
    return "Confirm your email address first, then create a passkey.";
  }
  return message || "Passkey request failed. Please try again.";
}

export default function PasskeyPanel({ onAuthChange }: Props) {
  const [supported, setSupported] = useState(true);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState<string | null>(null);
  const [passkeys, setPasskeys] = useState<PasskeyItem[]>([]);
  const [busy, setBusy] = useState<"signin" | "register" | "delete" | "signout" | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (typeof window === "undefined" || !("PublicKeyCredential" in window) || !navigator.credentials) {
      setSupported(false);
      setLoading(false);
      return;
    }

    let active = true;
    let subscription: { unsubscribe: () => void } | undefined;

    const refresh = async () => {
      try {
        const supabase = await getSupabase();
        const { data, error: listError } = await supabase.auth.passkey.list();
        if (!listError && active) setPasskeys(Array.isArray(data) ? data : []);
      } catch {
        // The account can still sign in even if the list cannot be loaded.
      }
    };

    (async () => {
      try {
        const supabase = await getSupabase();
        const { data } = await supabase.auth.getSession();
        const currentEmail = data.session?.user?.email ?? null;
        if (active) {
          setEmail(currentEmail);
          if (currentEmail) await refresh();
        }
        const listener = supabase.auth.onAuthStateChange((_event, session) => {
          if (!active) return;
          const nextEmail = session?.user?.email ?? null;
          setEmail(nextEmail);
          if (nextEmail) void refresh();
          else setPasskeys([]);
        });
        subscription = listener.data.subscription;
      } catch {
        if (active) setError("Passkey sign-in is not available right now. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, []);

  async function refreshPasskeys() {
    try {
      const supabase = await getSupabase();
      const { data, error: listError } = await supabase.auth.passkey.list();
      if (!listError) setPasskeys(Array.isArray(data) ? data : []);
    } catch {
      // Keep the current list if refresh fails.
    }
  }

  async function signInWithPasskey() {
    setError("");
    setStatus("");
    setBusy("signin");
    try {
      const supabase = await getSupabase();
      const { data, error: authError } = await supabase.auth.signInWithPasskey();
      if (authError) throw authError;
      const nextEmail = data.user?.email ?? null;
      setEmail(nextEmail);
      setStatus(nextEmail ? `Signed in as ${nextEmail}.` : "You are signed in with a passkey.");
      onAuthChange?.(nextEmail);
      await refreshPasskeys();
    } catch (authError: unknown) {
      setError(describePasskeyError(authError));
    } finally {
      setBusy(null);
    }
  }

  async function registerPasskey() {
    setError("");
    setStatus("");
    setBusy("register");
    try {
      const supabase = await getSupabase();
      const { data, error: authError } = await supabase.auth.registerPasskey();
      if (authError) throw authError;
      setStatus(
        `Passkey created${data?.friendly_name ? `: ${data.friendly_name}` : ""}. Use it next time to sign in without a password.`,
      );
      await refreshPasskeys();
    } catch (authError: unknown) {
      setError(describePasskeyError(authError));
    } finally {
      setBusy(null);
    }
  }

  async function deletePasskey(passkeyId: string) {
    setError("");
    setStatus("");
    setBusy("delete");
    try {
      const supabase = await getSupabase();
      const { error: authError } = await supabase.auth.passkey.delete({ passkeyId });
      if (authError) throw authError;
      setStatus("Passkey removed.");
      await refreshPasskeys();
    } catch (authError: unknown) {
      setError(describePasskeyError(authError));
    } finally {
      setBusy(null);
    }
  }

  async function signOut() {
    setError("");
    setStatus("");
    setBusy("signout");
    try {
      const supabase = await getSupabase();
      await supabase.auth.signOut();
      setEmail(null);
      setPasskeys([]);
      setStatus("Signed out.");
      onAuthChange?.(null);
    } catch (authError: unknown) {
      setError(describePasskeyError(authError));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mt-6 rounded-xl border border-amber-400/20 bg-[#080707] p-5">
      <p className="flex items-center gap-2 text-sm font-semibold text-stone-100">
        <Fingerprint size={18} className="text-amber-300" /> Sign in with a passkey
      </p>
      <p className="mt-2 text-xs leading-5 text-stone-300">
        Use your fingerprint, face, screen lock, Windows Hello, or a hardware security key. A passkey lets you sign in without typing a password.
      </p>

      {!supported ? (
        <p className="mt-4 rounded-lg bg-amber-400/10 p-3 text-xs leading-5 text-amber-200 ring-1 ring-amber-400/25">
          This browser does not support passkeys. Try a current phone browser, Windows Hello, a Mac, or a security key.
        </p>
      ) : loading ? (
        <p className="mt-4 text-xs text-stone-400">Checking passkey support...</p>
      ) : email ? (
        <div className="mt-4 grid gap-3">
          <p className="text-xs text-emerald-300">Signed in as {email}</p>
          {passkeys.length > 0 && (
            <ul className="grid gap-2">
              {passkeys.map((passkey) => (
                <li
                  key={passkey.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-stone-300"
                >
                  <span className="min-w-0 truncate">
                    {passkey.friendly_name || "Passkey"}
                    {passkey.last_used_at ? " (used before)" : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => void deletePasskey(passkey.id)}
                    disabled={busy !== null}
                    aria-label={`Remove ${passkey.friendly_name || "passkey"}`}
                    className="shrink-0 rounded-full p-1.5 text-stone-400 transition hover:bg-red-500/15 hover:text-red-300 disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={() => void registerPasskey()}
              disabled={busy !== null}
              className="bg-gradient-to-r from-amber-500 to-amber-300 font-bold text-black"
            >
              <Plus size={15} className="mr-1.5" />
              {busy === "register" ? "Waiting for your device..." : "Create a passkey"}
            </Button>
            <Button type="button" variant="outline" onClick={() => void signOut()} disabled={busy !== null}>
              Sign out
            </Button>
          </div>
        </div>
      ) : (
        <Button
          type="button"
          onClick={() => void signInWithPasskey()}
          disabled={busy !== null}
          className="mt-4 bg-gradient-to-r from-amber-500 to-amber-300 font-bold text-black"
        >
          <Fingerprint size={15} className="mr-1.5" />
          {busy === "signin" ? "Waiting for your device..." : "Sign in with a passkey"}
        </Button>
      )}

      {error && <p role="alert" className="mt-3 text-xs leading-5 text-red-300">{error}</p>}
      {status && <p role="status" className="mt-3 text-xs leading-5 text-emerald-300">{status}</p>}
    </div>
  );
}
