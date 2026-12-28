import { useEffect, useRef, useState } from "react";
import { CHAPTERS, PICTURES, wrapIndex, chapterOfPicture, aerisUrl } from "@/data/aeris";
import { DiveRenderer } from "./renderer";
import "./aeris.css";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const LINE_EASE = "cubic-bezier(.77,0,.18,1)";

const RULER_TICKS = Array.from({ length: 25 }, (_, n) => n * 10);

export default function AerisPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const heightRef = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const l1Ref = useRef<HTMLSpanElement>(null);
  const l2Ref = useRef<HTMLSpanElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const pushRef = useRef<(v: number) => void>(() => {});

  const [revealed, setRevealed] = useState(false);
  const [failed, setFailed] = useState(false);
  const [cardIdx, setCardIdx] = useState(wrapIndex(Math.round(4.1) + 1));
  const [hintGone, setHintGone] = useState(false);

  useEffect(() => {
    if (hintGone) hintRef.current?.classList.add("gone");
  }, [hintGone]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const S = {
      T: 4.1,
      speed: 0,
      drift: reduced ? 0 : 0.085,
      paused: false,
      ready: false,
      dragging: false,
      lastY: 0,
    };

    let renderer: DiveRenderer | null = null;
    try {
      renderer = new DiveRenderer(canvas);
    } catch {
      loaderRef.current?.classList.add("done");
      window.setTimeout(() => loaderRef.current?.remove(), 1100);
      setFailed(true);
      setRevealed(true);
      return;
    }
    const r = renderer;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };

    r.onProgress = (p) => {
      if (barRef.current) barRef.current.style.width = `${Math.round(p * 100)}%`;
    };

    let didReveal = false;
    const reveal = () => {
      if (didReveal) return;
      didReveal = true;
      S.ready = true;
      S.drift = reduced ? 0 : 0.085;
      if (loaderRef.current) {
        loaderRef.current.classList.add("done");
        later(() => loaderRef.current?.remove(), 1100);
      }
      setRevealed(true);
    };
    r.onReady = reveal;
    void r.preload().promise.then(reveal);
    later(reveal, 9000);

    // ---- input ----
    const push = (v: number) => {
      if (!S.ready || v === 0) return;
      S.speed = Math.max(-3.2, Math.min(3.2, S.speed + v));
      const base = Math.min(0.085, Math.max(0.02, Math.abs(S.drift)));
      S.drift = reduced ? 0 : v > 0 ? base : -base;
      setHintGone(true);
    };
    pushRef.current = push;

    const onWheel = (e: WheelEvent) => {
      if (!S.ready) return;
      e.preventDefault();
      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 16;
      else if (e.deltaMode === 2) dy *= window.innerHeight;
      dy = Math.max(-240, Math.min(240, dy));
      push(dy * 0.0022);
    };
    window.addEventListener("wheel", onWheel, { passive: false });

    const onDown = (e: PointerEvent) => {
      if (!S.ready || e.button !== 0 || e.pointerType === "touch") return;
      e.preventDefault();
      S.dragging = true;
      S.lastY = e.clientY;
      canvas.classList.add("dragging");
      canvas.setPointerCapture?.(e.pointerId);
      setHintGone(true);
    };
    const onMove = (e: PointerEvent) => {
      if (!S.dragging) return;
      const dy = S.lastY - e.clientY;
      S.lastY = e.clientY;
      push(dy * 0.008);
    };
    const onUp = (e: PointerEvent) => {
      S.dragging = false;
      canvas.classList.remove("dragging");
      if (canvas.hasPointerCapture?.(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    // Touch: one finger drives the dive, two fingers are left to Safari for pinch zoom.
    let activeTouch: number | null = null;
    let pinching = false;
    let lastTouchY = 0;
    const onTouchStart = (e: TouchEvent) => {
      if (!S.ready) return;
      if (e.touches.length >= 2) {
        pinching = true;
        activeTouch = null;
        S.dragging = false;
        canvas.classList.remove("dragging");
        return;
      }
      const t = e.touches[0];
      if (!t) return;
      pinching = false;
      activeTouch = t.identifier;
      lastTouchY = t.clientY;
      S.dragging = true;
      canvas.classList.add("dragging");
      setHintGone(true);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!S.ready) return;
      if (e.touches.length !== 1 || pinching || activeTouch === null) return;
      const t = e.touches[0];
      if (!t || t.identifier !== activeTouch) return;
      if (e.cancelable) e.preventDefault();
      const dy = lastTouchY - t.clientY;
      lastTouchY = t.clientY;
      push(dy * 0.008);
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length === 0) {
        pinching = false;
        activeTouch = null;
        S.dragging = false;
        canvas.classList.remove("dragging");
      } else if (pinching) {
        activeTouch = null;
      }
    };
    const onTouchCancel = () => {
      pinching = false;
      activeTouch = null;
      S.dragging = false;
      canvas.classList.remove("dragging");
    };
    canvas.addEventListener("touchstart", onTouchStart, { passive: true });
    canvas.addEventListener("touchmove", onTouchMove, { passive: false });
    canvas.addEventListener("touchend", onTouchEnd, { passive: true });
    canvas.addEventListener("touchcancel", onTouchCancel, { passive: true });

    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        push(0.9);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        push(-0.9);
      } else if (e.key === " ") {
        e.preventDefault();
        S.paused = !S.paused;
        setHintGone(true);
      }
    };
    window.addEventListener("keydown", onKey);

    const onResize = () => r.resize();
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);

    // Body must not scroll behind the fixed dive.
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // ---- loop ----
    let raf = 0;
    let last = performance.now();
    let lastCard = -1;
    let lastChapter = -1;
    let swapTimer = 0;

    const tick = (ts: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0, (ts - last) / 1000));
      last = ts;
      const target = S.paused ? 0 : S.drift;
      const rate = Math.abs(S.speed) > Math.abs(target) ? 1.6 : 0.8;
      S.speed += (target - S.speed) * (1 - Math.exp(-rate * dt));
      S.speed = Math.max(-3.2, Math.min(3.2, S.speed));
      S.T += S.speed * dt;
      r.draw(S.T, S.speed);

      const k = Math.floor(S.T);
      const f = S.T - k;
      const hA = PICTURES[wrapIndex(k)].height;
      const hB = PICTURES[wrapIndex(k + 1)].height;
      const h = hA + (hB - hA) * smooth(f);
      if (heightRef.current) heightRef.current.textContent = String(Math.round(h));
      if (dotRef.current) dotRef.current.style.bottom = `${clamp01(h / 240) * 100}%`;

      const shown = wrapIndex(Math.round(S.T));
      if (shown !== lastCard) {
        lastCard = shown;
        setCardIdx(wrapIndex(shown + 1));
      }
      const ch = chapterOfPicture(shown + 1);
      if (ch !== lastChapter) {
        lastChapter = ch;
        if (labelRef.current && l1Ref.current && l2Ref.current) {
          const label = labelRef.current;
          const l1 = l1Ref.current;
          const l2 = l2Ref.current;
          label.style.opacity = "0";
          l1.style.transition = `transform .8s ${LINE_EASE}`;
          l2.style.transition = `transform .8s ${LINE_EASE} 60ms`;
          l1.style.transform = "translateY(-110%)";
          l2.style.transform = "translateY(-110%)";
          window.clearTimeout(swapTimer);
          swapTimer = window.setTimeout(() => {
            const c = CHAPTERS[ch];
            label.textContent = c.label;
            l1.textContent = c.lines[0];
            l2.textContent = c.lines[1];
            for (const el of [l1, l2]) {
              el.style.transition = "none";
              el.style.transform = "translateY(110%)";
            }
            void l1.offsetHeight;
            l1.style.transition = `transform .8s ${LINE_EASE}`;
            l2.style.transition = `transform .8s ${LINE_EASE} 60ms`;
            l1.style.transform = "translateY(0)";
            l2.style.transform = "translateY(0)";
            label.style.opacity = "1";
          }, 820);
        }
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(swapTimer);
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("touchstart", onTouchStart);
      canvas.removeEventListener("touchmove", onTouchMove);
      canvas.removeEventListener("touchend", onTouchEnd);
      canvas.removeEventListener("touchcancel", onTouchCancel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      document.body.style.overflow = prevOverflow;
      r.dispose();
    };
  }, []);

  // A +1.5 push carries the dive about one picture further.
  const pushCard = () => pushRef.current(1.5);

  const card = PICTURES[cardIdx];
  const chapter = CHAPTERS[0];

  return (
    <div className="aeris" ref={rootRef}>
      <canvas className="aeris-canvas" ref={canvasRef} aria-label="AERIS Sky Homes — an endless dive through one ring of photographs" />
      {failed && (
        <img className="aeris-fallback" src={aerisUrl(wrapIndex(4), 1024)} alt="Infinity pool at the AERIS rooftop terrace" />
      )}
      <div className="aeris-shade top" aria-hidden="true" />
      <div className="aeris-shade bottom" aria-hidden="true" />

      <div className={`aeris-ui${revealed ? " in" : ""}`}>
        <div className="nav-wrap">
          <nav className="aeris-nav" aria-label="Main">
            <div className="nav-group">
              <button type="button" className="nav-link">Find Your Sky</button>
              <button type="button" className="nav-link">Get in Touch</button>
            </div>
            <div className="nav-group">
              <button type="button" className="nav-link">Global Residences</button>
              <button type="button" className="nav-link">View Projects</button>
            </div>
          </nav>
          <div className="aeris-mark" aria-label="AERIS Sky Homes">
            <span className="mark">AERIS</span>
            <span className="mark-sub">SKY HOMES</span>
          </div>
        </div>

        <div className="headline">
          <div className="chapter">
            <span className="hair" aria-hidden="true" />
            <span className="chapter-label" ref={labelRef}>{chapter.label}</span>
          </div>
          <h1>
            <span className="row"><span className="line" ref={l1Ref}>{chapter.lines[0]}</span></span>
            <span className="row"><span className="line line2" ref={l2Ref}>{chapter.lines[1]}</span></span>
          </h1>
        </div>

        <div className="cards">
          <button type="button" className="card card-next" onClick={pushCard} aria-label={`Dive to ${card.name}`}>
            <img className="card-thumb" src={aerisUrl(cardIdx, 512)} alt="" />
            <span className="card-text">
              <span className="card-kicker">NEXT</span>
              <span className="card-title" key={`t${cardIdx}`}>{card.name}</span>
              <span className="card-line" key={`l${cardIdx}`}>{card.line}</span>
            </span>
            <span className="card-arrow" aria-hidden="true">
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                <path d="M2.5 9.5L9.5 2.5M9.5 2.5H4.2M9.5 2.5V7.8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </button>
          <div className="card card-height">
            <span className="height-num"><span ref={heightRef}>234</span><span className="height-unit">m</span></span>
            <span className="height-sub">above sea level</span>
          </div>
        </div>

        <div className="ruler" aria-hidden="true">
          <span className="ruler-rail" />
          {RULER_TICKS.map((m) => {
            const major = m % 60 === 0;
            return (
              <span key={m} className={`ruler-tick${major ? " major" : ""}`} style={{ bottom: `${(m / 240) * 100}%` }}>
                <span className="tick-line" />
                {major && <span className="tick-label">{m} m</span>}
              </span>
            );
          })}
          <div className="ruler-dot" ref={dotRef} style={{ bottom: "88%" }} />
        </div>

        <div className={`hint${hintGone ? " gone" : ""}`} ref={hintRef}>
          <span className="mouse" aria-hidden="true"><i /></span>
          <span className="hint-text">SCROLL TO DIVE IN</span>
        </div>
      </div>

      <div className="loader" ref={loaderRef}>
        <p className="loader-mark">AERIS</p>
        <div className="loader-track"><div className="loader-bar" ref={barRef} /></div>
      </div>
    </div>
  );
}
