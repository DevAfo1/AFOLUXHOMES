const ITEMS = ["Bodija", "Jericho GRA", "Akobo", "Oluyole Estate", "Alalubosa GRA", "Verified listings", "Honest pricing", "Local agents"];
export default function Marquee() {
  return (
    <div aria-hidden className="relative overflow-hidden border-y border-amber-400/20 bg-[#0c0b09] py-3.5">
      <div className="flex w-max animate-[marquee_28s_linear_infinite] gap-10 whitespace-nowrap">
        {[...ITEMS, ...ITEMS, ...ITEMS, ...ITEMS].map((t, i) => (
          <span key={i} className="flex items-center gap-10 text-xs font-bold uppercase tracking-[0.3em] text-amber-300/70">{t}<span className="text-amber-500">✦</span></span>
        ))}
      </div>
    </div>
  );
}
