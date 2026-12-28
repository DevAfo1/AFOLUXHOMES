import { useEffect, useState } from "react";
export default function CookieConsent({ onOpenCookies }: { onOpenCookies: () => void }) {
  const [show, setShow] = useState(false);
  useEffect(() => { try { if (!localStorage.getItem("afoluxhomes.consent")) setShow(true); } catch { setShow(true); } }, []);
  if (!show) return null;
  const save = (v: string) => { try { localStorage.setItem("afoluxhomes.consent", v); } catch {} setShow(false); };
  return (
    <div role="dialog" aria-label="Cookie consent" className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-xl rounded-2xl border border-amber-400/30 bg-[#12100c]/95 p-4 shadow-2xl backdrop-blur sm:inset-x-auto sm:right-5 sm:w-96">
      <p className="text-sm font-bold text-white">We value your privacy</p>
      <p className="mt-1 text-xs leading-5 text-stone-300">We use only necessary browser storage (your language choice and data you save for yourself) — no advertising trackers or session replay. <button onClick={onOpenCookies} className="font-semibold text-amber-300 underline underline-offset-2">Cookie policy</button></p>
      <div className="mt-3 flex gap-2">
        <button onClick={() => save("essential")} className="flex-1 rounded-full bg-gradient-to-r from-amber-500 to-amber-300 px-3 py-2 text-xs font-bold text-black">Accept essential only</button>
        <button onClick={() => save("rejected")} className="flex-1 rounded-full border border-stone-600 px-3 py-2 text-xs font-bold text-stone-200 hover:border-stone-400">Reject non-essential</button>
      </div>
    </div>
  );
}
