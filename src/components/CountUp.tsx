import { useEffect, useRef, useState } from "react";
export default function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null); const [v, setV] = useState(0);
  useEffect(() => { const el = ref.current; if (!el) return; let raf = 0;
    const o = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; o.disconnect();
      const t0 = performance.now(); const tick = (t: number) => { const p = Math.min(1, (t - t0) / 1600); setV(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 }); o.observe(el); return () => { o.disconnect(); cancelAnimationFrame(raf); }; }, [to]);
  return <span ref={ref}>{v.toLocaleString()}{suffix}</span>;
}
