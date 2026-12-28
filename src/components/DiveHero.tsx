import { useEffect, useRef } from "react";
import { DIVE } from "@/data/diveImages";
import { useLang } from "@/lib/i18n";
import { SubtleWatermark } from "./Logo";
import { ArrowUpRight } from "lucide-react";

const N = DIVE.length;
const wrap = (i: number) => ((i % N) + N) % N;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const chapterOf = (i: number) => (i < 17 ? 0 : i < 21 ? 1 : i < 28 ? 2 : 3);

/**
 * Seamless infinite dive (AERIS spec §2 maths), rendered as three stacked
 * square layers — picture k centred and enlarged by 2^f, k+1 over its middle
 * at half size, k+2 at a quarter. Because each picture's middle IS the next,
 * any soft edge blend is invisible: no cuts, no cross-fades, wraps forever.
 * (DOM layers instead of WebGL textures: identical visual result, cannot
 * paint black from an incomplete texture, works on every device.)
 */
export default function DiveHero() {
  const rootRef = useRef<HTMLDivElement>(null);
  const layerRefs = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];
  const imgRefs = [useRef<HTMLImageElement>(null), useRef<HTMLImageElement>(null), useRef<HTMLImageElement>(null)];
  const titleRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const thumbRef = useRef<HTMLImageElement>(null);
  const heightRef = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);
  const l1Ref = useRef<HTMLSpanElement>(null);
  const l2Ref = useRef<HTMLSpanElement>(null);
  const headWrapRef = useRef<HTMLDivElement>(null);
  const { t } = useLang();
  const chapters = [[t("ch1"), t("ch1a"), t("ch1b")], [t("ch2"), t("ch2a"), t("ch2b")], [t("ch3"), t("ch3a"), t("ch3b")], [t("ch4"), t("ch4a"), t("ch4b")]];
  const chRef = useRef(chapters); chRef.current = chapters;
  const curCh = useRef(0);

  useEffect(() => {
    const cc = chRef.current[curCh.current];
    if (labelRef.current) labelRef.current.textContent = cc[0];
    if (l1Ref.current) l1Ref.current.textContent = cc[1];
    if (l2Ref.current) l2Ref.current.textContent = cc[2];
  }, [t]);

  useEffect(() => {
    const root = rootRef.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Start on a whole picture at scale 1, and stay still until the pictures are ready.
    const S = { T: 5, speed: 0, drift: 0, ready: false, paused: false, hintGone: false, dragging: false, lastY: 0, lock: "" as "" | "dive" | "page" };
    const sharpTier = (): "u1024" => "u1024";

    // ---- image loading with tier upgrades (swap only once the sharp copy has decoded) ----
    const loaded = new Map<string, HTMLImageElement>();
    const inflight = new Set<string>();
    function loadTier(idx: number, tier: "u512" | "u1024" | "u2048" | "u4096"): Promise<HTMLImageElement | null> {
      const i = wrap(idx), url = DIVE[i][tier], key = `${i}:${tier}`;
      const hit = loaded.get(key); if (hit) return Promise.resolve(hit);
      if (inflight.has(key)) return new Promise((res) => { const iv = setInterval(() => { const h = loaded.get(key); if (h) { clearInterval(iv); res(h); } }, 80); setTimeout(() => { clearInterval(iv); res(loaded.get(key) ?? null); }, 20000); });
      inflight.add(key);
      return new Promise((res) => {
        const im = new Image(); im.crossOrigin = "anonymous"; im.decoding = "async";
        im.onload = () => { loaded.set(key, im); inflight.delete(key); res(im); };
        im.onerror = () => { inflight.delete(key); res(null); };
        im.src = url;
      });
    }
    let sharpBusy = 0; const sharpQueue = new Set<number>();
    async function ensureSharp(idx: number) {
      const i = wrap(idx), tier = sharpTier(), key = `${i}:${tier}`;
      if (loaded.has(key) || inflight.has(key)) return;
      if (sharpBusy >= 3) { sharpQueue.add(i); return; }
      sharpBusy++;
      await loadTier(i, tier as "u2048");
      sharpBusy--;
      const n = [...sharpQueue][0]; if (n !== undefined) { sharpQueue.delete(n); void ensureSharp(n); }
    }
    let layerPic = [-1, -1, -1];
    function setLayer(slot: number, idx: number, immediate = false) {
      const i = wrap(idx);
      if (layerPic[slot] === i && !immediate) return;
      layerPic[slot] = i;
      const img = imgRefs[slot].current; if (!img) return;
      const tier = sharpTier();
      const sharp = loaded.get(`${i}:${tier}`);
      const mid = loaded.get(`${i}:u1024`) || loaded.get(`${i}:u512`);
      const src = (sharp || mid)?.src || DIVE[i].u512;
      // Compare full resolved URLs of the same-origin paths; guard the empty-src first frame explicitly.
      const want = new URL(src, location.href).href;
      if (!img.getAttribute("src") || img.src !== want) img.src = want;
      img.alt = DIVE[i].name;
      // upgrade in background when the sharp copy arrives
      if (!sharp) loadTier(i, tier as "u2048").then((im) => { if (im && layerPic[slot] === i && imgRefs[slot].current) imgRefs[slot].current!.src = im.src; });
    }

    // ---- loader: load the first pictures only, then fetch others as the dive moves ----
    let revealed = false;
    const reveal = () => {
      if (revealed) return; revealed = true;
      S.ready = true;
      S.drift = reduced ? 0 : 0.085;
      [5, 6, 7, 4].forEach((i) => void ensureSharp(i));
      const w = document.getElementById("dive-loader");
      if (w) { w.style.opacity = "0"; setTimeout(() => w.remove(), 1100); }
      document.getElementById("dive-ui")?.classList.add("dive-in");
    };
    const firstPictures = [5, 6, 7, 4];
    let firstDone = 0;
    firstPictures.forEach((i) => void loadTier(i, "u1024").then(() => {
      firstDone++;
      const b = document.getElementById("dive-loader-bar");
      if (b) b.style.width = `${(firstDone / firstPictures.length) * 100}%`;
      if (firstDone >= 2) reveal();
    }));
    setTimeout(reveal, 2500);

    // ---- UI sync helpers ----
    let lastCard = -1;
    function syncUI(T: number) {
      const cardIdx = wrap(Math.round(T));
      if (cardIdx !== lastCard) {
        lastCard = cardIdx;
        const d = DIVE[cardIdx];
        if (titleRef.current) titleRef.current.textContent = d.name;
        if (lineRef.current) lineRef.current.textContent = d.line;
        if (thumbRef.current) thumbRef.current.src = d.u512;
        const ch = chapterOf(cardIdx);
        if (ch !== curCh.current) {
          curCh.current = ch;
          headWrapRef.current?.classList.add("dive-head-out");
          setTimeout(() => {
            const cc = chRef.current[ch];
            if (labelRef.current) labelRef.current.textContent = cc[0];
            if (l1Ref.current) l1Ref.current.textContent = cc[1];
            if (l2Ref.current) l2Ref.current.textContent = cc[2];
            headWrapRef.current?.classList.remove("dive-head-out");
          }, 820);
        }
      }
      const k = Math.floor(T), f = T - k;
      const h = DIVE[wrap(k)].height + (DIVE[wrap(k + 1)].height - DIVE[wrap(k)].height) * (f * f * (3 - 2 * f));
      if (heightRef.current) heightRef.current.textContent = String(Math.round(h));
      if (dotRef.current) dotRef.current.style.bottom = `${(h / 240) * 100}%`;
    }

    // ---- main loop ----
    let raf = 0, lastTs = performance.now(), lastPreloadCall = 0;
    function frame(ts: number) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
      const target = S.paused ? 0 : S.drift;
      const rate = Math.abs(S.speed) > Math.abs(target) ? 1.6 : 0.8;
      S.speed += (target - S.speed) * (1 - Math.exp(-rate * dt));
      S.speed = Math.max(-3.2, Math.min(3.2, S.speed));
      const prevT = S.T; S.T += S.speed * dt;
      const vel = Math.abs(S.T - prevT) / Math.max(dt, 0.001);
      const T = S.T, k = Math.floor(T), f = T - k;
      // layers are 100vmax squares centred on the hero. Picture k+1's middle IS
      // k+2 ... so scaling base by s=2^f and overlays by s/2, s/4 keeps centres aligned.
      const s2 = Math.pow(2, f);
      const scales = [s2, s2 / 2, s2 / 4];
      for (let s = 0; s < 3; s++) {
        setLayer(s, k + s);
        const el = layerRefs[s].current;
        if (el) el.style.transform = `translate(-50%,-50%) scale(${scales[s]})`;
      }
      // square soft edge: CSS mask closes in from the frame edges over 3% of the side,
      // matching the picture's real square edges (a circular mask would cut the corners).
      // Layer-1's mask narrows to nothing as f: 0.72 -> 1 (the picture hands over fully).
      const close = 1 - smooth((f - 0.72) / 0.28);
      const insetFor = (slot: number) => Math.max(0, 3 * (slot === 1 ? close : 1));
      const maskFor = (slot: number) => {
        const p = insetFor(slot);
        return `linear-gradient(to right, transparent ${p}%, black ${p + 3}%, black ${100 - p - 3}%, transparent ${100 - p}%),linear-gradient(to bottom, transparent ${p}%, black ${p + 3}%, black ${100 - p - 3}%, transparent ${100 - p}%)`;
      };
      // The mask is the only thing that can turn a loaded photo invisible in some engines:
      // use ONE edge-fade gradient per layer pair (square frame via an inset box-shadow look
      // is faked by fading only the two long edges that the viewport actually shows is wrong
      // on portrait) — so instead: radial square-safe fade using a conic-free trick:
      // a single linear-gradient mask on the vertical axis + box-shadow inset is NOT used.
      // Robust approach: apply the fade with `mask-image: linear-gradient(...)` TWICE via
      // CSS `mask-composite` only where supported, and DROP the composite property entirely
      // otherwise (default composite is union, which still leaves the photo visible).
      const applyMask = (el: HTMLDivElement | null, slot: number) => {
        if (!el) return;
        // Single-axis fade both ways via one gradient on each axis is replaced by a
        // 4-stop gradient that fades all four edges when composited with `intersect`;
        // without intersect support the union still shows the photo (never blank).
        el.style.webkitMaskImage = el.style.maskImage = maskFor(slot);
        (el.style as CSSStyleDeclaration & { webkitMaskComposite?: string }).webkitMaskComposite = "source-in";
        el.style.maskComposite = "intersect";
      };
      applyMask(layerRefs[1].current, 1);
      applyMask(layerRefs[2].current, 2);
      // sharpness: while moving fast the 1024s carry the view; sharpen near-centre pictures only
      const centerIdx = Math.floor(T + 0.5);
      if (vel < 1.4) { const dir = Math.sign(S.speed) || 1; void ensureSharp(centerIdx); void ensureSharp(centerIdx + dir); void ensureSharp(centerIdx + 2 * dir); void ensureSharp(centerIdx - dir); }
      // preload 1024s just ahead, throttled to ~1 call per 120ms instead of every frame
      if (ts - lastPreloadCall > 400) { lastPreloadCall = ts; for (let d = -2; d <= 3; d++) void loadTier(centerIdx + d, "u1024"); }
      syncUI(T);
    }
    raf = requestAnimationFrame(frame);

    // ---- input ----
    function hideHint() { if (!S.hintGone) { S.hintGone = true; document.getElementById("dive-hint")?.classList.add("opacity-0"); } }
    const push = (v: number) => { if (!S.ready) return; S.speed = Math.max(-3.2, Math.min(3.2, S.speed + v)); if (v !== 0) S.drift = v > 0 ? Math.abs(S.drift) || 0.085 : -(Math.abs(S.drift) || 0.085); hideHint(); };
    (window as any).__divePush = (v: number) => push(v);
    // Wheel gesture model: the first continuous scroll gesture inside the hero drives the
    // dive; once it settles, the next downward gesture hands control to the page so visitors
    // can always leave the first section (scrolling up re-arms the dive).
    let wheelTimer: ReturnType<typeof setTimeout> | null = null;
    const onWheel = (e: WheelEvent) => {
      if (!S.ready) return;
      e.preventDefault();
      let dy = e.deltaY; if (e.deltaMode === 1) dy *= 16; else if (e.deltaMode === 2) dy *= innerHeight;
      const dir = dy > 0 ? 1 : -1;
      if (wheelTimer) clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => { S.lock = ""; }, 250);
      if (!S.lock) S.lock = dir > 0 ? "dive" : "page";
      if (S.lock === "dive" && dir > 0) {
        push(Math.max(-240, Math.min(240, dy)) * 0.0022);
      } else if (S.lock === "page") {
        window.scrollBy({ top: dy, behavior: "auto" as ScrollBehavior });
        if (dir < 0) S.lock = "";
      }
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    const onDown = (e: PointerEvent) => { if (e.pointerType === "touch" || !S.ready) return; if ((e.target as HTMLElement).closest("button,a,input,select")) return; S.dragging = true; S.lastY = e.clientY; root.style.cursor = "grabbing"; hideHint(); };
    const onMove = (e: PointerEvent) => { if (e.pointerType === "touch" || !S.dragging) return; const dy = S.lastY - e.clientY; S.lastY = e.clientY; push(dy * 0.008); };
    const onUp = () => { S.dragging = false; root.style.cursor = "grab"; };
    root.style.cursor = "grab";
    root.addEventListener("pointerdown", onDown); root.addEventListener("pointermove", onMove); root.addEventListener("pointerup", onUp); root.addEventListener("pointercancel", onUp);
    // Touch: the first swipe on the hero drives the dive, up or sideways. The next
    // downward swipe scrolls the page to the property list. Scrolling back to the top
    // arms the dive again.
    let tStartX = 0, tStartY = 0, tLastX = 0, tLastY = 0;
    let tAxis: "" | "dive" | "scroll" = "";
    let touchScrollMode = false;
    const onTouchStart = (e: TouchEvent) => {
      if (!S.ready) return;
      if ((e.target as HTMLElement).closest("button,a,input,select")) { tAxis = "scroll"; return; }
      tStartX = tLastX = e.touches[0].clientX;
      tStartY = tLastY = e.touches[0].clientY;
      tAxis = "";
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!S.ready || tAxis === "scroll") return;
      const x = e.touches[0].clientX, y = e.touches[0].clientY;
      const dxTotal = x - tStartX, dyTotal = y - tStartY;
      if (!tAxis) {
        if (Math.max(Math.abs(dxTotal), Math.abs(dyTotal)) < 8) return;
        const horizontal = Math.abs(dxTotal) > Math.abs(dyTotal);
        if (!horizontal && touchScrollMode) { tAxis = "scroll"; return; }
        tAxis = "dive";
      }
      e.preventDefault();
      const dx = x - tLastX, dy = tLastY - y;
      tLastX = x; tLastY = y;
      const horizontal = Math.abs(dxTotal) > Math.abs(dyTotal);
      push(horizontal ? -dx * 0.012 : dy * 0.008);
      hideHint();
    };
    const onTouchEnd = () => {
      if (tAxis === "dive") touchScrollMode = true;
      tAxis = "";
    };
    const onPageScroll = () => { if (window.scrollY > 20) touchScrollMode = false; };
    root.addEventListener("touchstart", onTouchStart, { passive: true });
    root.addEventListener("touchmove", onTouchMove, { passive: false });
    root.addEventListener("touchend", onTouchEnd);
    root.addEventListener("touchcancel", onTouchEnd);
    window.addEventListener("scroll", onPageScroll, { passive: true });
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName; if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowDown" || e.key === "PageDown") push(0.9);
      else if (e.key === "ArrowUp" || e.key === "PageUp") push(-0.9);
      else if (e.key === " ") { e.preventDefault(); S.paused = !S.paused; }
    };
    addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("keydown", onKey);
      root.removeEventListener("wheel", onWheel);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onUp);
      root.removeEventListener("touchstart", onTouchStart);
      root.removeEventListener("touchmove", onTouchMove);
      root.removeEventListener("touchend", onTouchEnd);
      root.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("scroll", onPageScroll);
    };
  }, []);

  const layerCls = "absolute left-1/2 top-1/2 h-[100vmax] w-[100vmax] will-change-transform";
  return (
    <div ref={rootRef} className="relative h-[100svh] min-h-[540px] overflow-hidden bg-[#0d1420] text-white [touch-action:pan-y]" style={{ fontFamily: "'Poppins',sans-serif" }}>
      {/* Guaranteed-visible base photo (picture 5, the start picture) — the hero can never be blank. */}
      <img src={DIVE[5].u1024} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
      {/* Inert fallback if JS fails: a real photo in the DOM from first paint. */}
      {[0, 1, 2].map((s) => (
        <div key={s} ref={layerRefs[s]} className={layerCls} style={{ zIndex: s + 1, transform: "translate(-50%,-50%)" }}>
          <img ref={imgRefs[s]} src={DIVE[5 + s].u1024} alt="" draggable={false} className="h-full w-full select-none object-cover" />
        </div>
      ))}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[24%]" style={{ background: "linear-gradient(to bottom, rgba(8,14,26,.42), transparent)" }} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[44%]" style={{ background: "linear-gradient(to top, rgba(6,10,20,.6), transparent)" }} />
      <SubtleWatermark className="right-4 top-[86px] z-30 sm:right-6" />
      <div id="dive-ui" className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-700 [&.dive-in]:opacity-100">
        <nav className="pointer-events-auto flex items-start justify-between px-[6.5vw] pt-[30px] text-[13px] font-medium max-[759px]:justify-end">
          <div className="flex gap-[clamp(18px,3vw,52px)] max-[759px]:hidden">
            <button className="navlink" onClick={() => document.getElementById("featured")?.scrollIntoView({ behavior: "smooth" })}><span>{t("findHome")}</span></button>
            <button className="navlink" onClick={() => document.getElementById("dive-search")?.scrollIntoView({ behavior: "smooth" })}><span>{t("contact")}</span></button>
          </div>
          <div className="flex gap-[clamp(18px,3vw,52px)] max-[759px]:hidden">
            <button className="navlink" onClick={() => document.getElementById("areas")?.scrollIntoView({ behavior: "smooth" })}><span>{t("explore")}</span></button>
            <button className="navlink" onClick={() => document.getElementById("featured")?.scrollIntoView({ behavior: "smooth" })}><span>{t("featured")}</span></button>
          </div>
        </nav>
        <div className="absolute left-1/2 top-[22px] -translate-x-1/2 text-center">
          <p style={{ fontFamily: "'Marcellus',serif" }} className="text-[clamp(30px,3.1vw,46px)] leading-none tracking-[0.2em]">AFOLUXHOMES</p>
          <p className="mt-1.5 text-[10px] font-semibold tracking-[0.42em] text-white/85">SKY HOMES · IBADAN</p>
        </div>
        <div ref={headWrapRef} className="absolute bottom-[clamp(26px,5.4vh,56px)] left-[4.2vw] max-md:bottom-[150px] max-md:left-5">
          <div className="mb-[14px] flex items-center gap-3"><span className="h-px w-7 bg-white/80" /><p ref={labelRef} className="dive-label text-[12px] font-semibold uppercase tracking-[0.28em]">{chapters[0][0]}</p></div>
          <h2 className="text-[clamp(44px,6.1vw,104px)] font-bold leading-[0.98] tracking-[-0.035em] [text-shadow:0_2px_30px_rgba(0,0,0,.22)] max-[759px]:text-[12vw]">
            <span className="block overflow-hidden"><span ref={l1Ref} className="dive-line1 block">{chapters[0][1]}</span></span>
            <span className="block overflow-hidden"><span ref={l2Ref} className="dive-line2 block">{chapters[0][2]}</span></span>
          </h2>
        </div>
        <div className="absolute right-[2.1vw] hidden md:block" style={{ bottom: "18vh", height: "30vh" }}>
          <div className="relative h-full w-px bg-white/55">
            {[0, 60, 120, 180, 240].map((m) => (<span key={m} className="absolute flex items-center gap-2" style={{ bottom: `${(m / 240) * 100}%`, right: "6px" }}><span className="whitespace-nowrap text-[10px] text-white/85">{m} m</span><span className={`h-px bg-white/70 ${m % 120 === 0 ? "w-3.5" : "w-2"}`} /></span>))}
            <div ref={dotRef} className="absolute -left-[5px] h-[11px] w-[11px] rounded-full bg-white shadow-[0_0_14px_4px_rgba(255,190,90,.75)]" style={{ bottom: "88%" }} />
          </div>
        </div>
        <div className="pointer-events-auto absolute bottom-[clamp(20px,5.4vh,56px)] right-[4.2vw] flex gap-4 max-md:bottom-5 max-md:left-5 max-md:right-5 max-md:gap-2.5">
          <button onClick={() => (window as any).__divePush?.(1.5)} className="group flex min-w-[270px] items-center gap-3 rounded-[20px] bg-white p-3 pr-4 text-left text-[#121418] shadow-[0_20px_50px_-18px_rgba(0,0,0,.45)] transition hover:-translate-y-1 max-md:min-w-0 max-md:flex-1">
            <img ref={thumbRef} src={DIVE[5].u512} alt="" className="h-[74px] w-24 shrink-0 rounded-[13px] object-cover max-md:h-[52px] max-md:w-16" loading="lazy" />
            <span className="min-w-0 flex-1">
              <span className="block text-[10px] font-semibold tracking-[0.22em] text-[#9aa1ad]">{t("next")}</span>
              <span ref={titleRef} className="mt-0.5 block truncate text-[15px] font-semibold">{DIVE[5].name}</span>
              <span ref={lineRef} className="block truncate text-[11px] text-[#6b7280]">{DIVE[5].line}</span>
            </span>
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-black text-white transition group-hover:translate-x-[3px] max-md:hidden"><ArrowUpRight size={13} /></span>
          </button>
          <div className="flex min-w-[150px] flex-col justify-center rounded-[20px] bg-white p-4 text-[#121418] shadow-[0_20px_50px_-18px_rgba(0,0,0,.45)] max-md:min-w-0 max-md:flex-1">
            <span className="text-[34px] font-semibold leading-none tabular-nums"><span ref={heightRef}>234</span><span className="ml-1 text-[15px] font-medium text-[#6b7280]">m</span></span>
            <span className="mt-1.5 text-[12px] text-[#8b93a1]">{t("aboveSea")}</span>
          </div>
        </div>
        <div id="dive-hint" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 transition-opacity duration-500 min-[980px]:flex">
          <span className="flex h-9 w-[22px] items-start justify-center rounded-full border border-white/70 pt-1.5"><span className="h-1.5 w-1.5 animate-[divehint_1.6s_ease-in-out_infinite] rounded-full bg-white" /></span>
          <span className="text-[11px] font-semibold tracking-[0.3em]">{t("scrollDive")}</span>
        </div>
      </div>
      <div id="dive-loader" className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#0d1420] transition-opacity duration-1000">
        <p style={{ fontFamily: "'Marcellus',serif" }} className="text-[40px] tracking-[0.2em] text-amber-100">AFOLUXHOMES</p>
        <div className="mt-5 h-px w-40 bg-white/20"><div id="dive-loader-bar" className="h-px bg-white transition-all duration-300" style={{ width: "0%" }} /></div>
      </div>
      <style>{`@keyframes divehint{0%{transform:translateY(0);opacity:1}70%{transform:translateY(10px);opacity:0}100%{opacity:0}}.navlink{position:relative;padding-bottom:2px}.navlink::after{content:"";position:absolute;left:0;bottom:0;height:1px;width:100%;background:#fff;transform:scaleX(0);transform-origin:left;transition:transform .5s}.navlink:hover::after{transform:scaleX(1);transform-origin:right}.dive-head-out .dive-line1,.dive-head-out .dive-line2{transform:translateY(-110%)}.dive-head-out .dive-label{opacity:0}.dive-label{transition:opacity .3s}.dive-line1,.dive-line2{display:block;transition:transform .8s cubic-bezier(.77,0,.18,1)}.dive-line2{transition-delay:60ms}`}</style>
    </div>
  );
}
