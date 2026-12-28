const ITEMS = ["Bodija", "Jericho GRA", "Akobo", "Oluyole Estate", "Alalubosa GRA", "Verified listings", "Honest pricing", "Local agents"];

export default function Marquee() {
  return (
    <>
      {/* Phones: static location chips. No moving strip, so it cannot blink or jump. */}
      <div className="border-y border-amber-400/20 bg-[#0c0b09] px-4 py-3 sm:hidden">
        <div className="flex flex-wrap justify-center gap-x-3 gap-y-1.5">
          {ITEMS.map((t) => (
            <span key={t} className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-300/80">
              {t}<span className="text-amber-500/80">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* Laptop and larger screens: smooth, seamless ticker with two equal groups. */}
      <div aria-hidden className="relative hidden overflow-hidden border-y border-amber-400/20 bg-[#0c0b09] py-3.5 sm:block">
        <div className="marquee-track flex w-max animate-[marquee_32s_linear_infinite]">
          {[0, 1].map((group) => (
            <div key={group} className="flex shrink-0 items-center gap-10 pr-10">
              {ITEMS.map((t) => (
                <span key={`${group}-${t}`} className="flex items-center gap-10 whitespace-nowrap text-xs font-bold uppercase tracking-[0.3em] text-amber-300/70">
                  {t}<span className="text-amber-500">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
