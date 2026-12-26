import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  Search,
  Sparkles,
  MapPin,
  ArrowUpRight,
  Play,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  query: string;
  setQuery: (v: string) => void;
  onSearch: () => void;
  onArea: (area: string) => void;
  onList: () => void;
};

const AREAS = ["Bodija", "Jericho GRA", "Akobo", "Oluyole Estate"];

const SLIDES = [
  {
    img: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1600&q=80",
    label: "Jericho GRA",
    price: "₦95,000,000",
  },
  {
    img: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80",
    label: "Alalubosa GRA",
    price: "₦140,000,000",
  },
  {
    img: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=80",
    label: "Oluyole Estate",
    price: "₦58,000,000",
  },
];

const WORDS = ["Buy.", "Rent.", "Sell.", "Invest."];

export default function Hero3D({
  query,
  setQuery,
  onSearch,
  onArea,
  onList,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 50, damping: 20 });
  const sy = useSpring(my, { stiffness: 50, damping: 20 });

  const imgX = useTransform(sx, [-0.5, 0.5], [24, -24]);
  const imgY = useTransform(sy, [-0.5, 0.5], [16, -16]);
  const textX = useTransform(sx, [-0.5, 0.5], [-14, 14]);

  const [slide, setSlide] = useState(0);
  const [word, setWord] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 5200);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setWord((w) => (w + 1) % WORDS.length), 2400);
    return () => clearInterval(t);
  }, []);

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }

  function onLeave() {
    mx.set(0);
    my.set(0);
  }

  return (
    <section
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="relative min-h-screen overflow-hidden bg-stone-950"
    >
      <motion.div
        className="absolute inset-0"
        style={{ x: imgX, y: imgY, scale: 1.12 }}
      >
        {SLIDES.map((s, i) => (
          <motion.img
            key={s.img}
            src={s.img}
            alt={s.label}
            className="absolute inset-0 h-full w-full object-cover"
            initial={false}
            animate={{
              opacity: slide === i ? 1 : 0,
              scale: slide === i ? 1.06 : 1.14,
            }}
            transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
          />
        ))}
      </motion.div>

      <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/70 to-stone-950/40" />
      <div className="absolute inset-0 bg-gradient-to-r from-stone-950/90 via-stone-950/30 to-transparent" />

      <motion.div
        style={{ x: textX }}
        className="relative mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-4 py-24 sm:px-6 lg:px-8"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-amber-300 backdrop-blur"
        >
          <MapPin size={13} /> Ibadan · Oyo State · Nigeria
        </motion.div>

        <h1 className="mt-6 max-w-4xl font-serif text-5xl font-bold leading-[1.05] text-white sm:text-7xl lg:text-8xl">
          <motion.span
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="block"
          >
            Find a home
          </motion.span>
          <span className="mt-2 flex flex-wrap items-baseline gap-x-4">
            <motion.span
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="text-stone-400"
            >
              you'll love to
            </motion.span>
            <span className="relative inline-block h-[1.1em] overflow-hidden align-bottom">
              {WORDS.map((w, i) => (
                <motion.span
                  key={w}
                  className="absolute left-0 top-0 bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent"
                  initial={false}
                  animate={{
                    y: word === i ? "0%" : word > i ? "-110%" : "110%",
                    opacity: word === i ? 1 : 0,
                  }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                >
                  {w}
                </motion.span>
              ))}
            </span>
          </span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-6 max-w-xl text-lg text-stone-300"
        >
          Verified listings, honest pricing and local agents who know every
          street in Ibadan. Buy, rent or sell with confidence.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.55 }}
          className="mt-9 max-w-2xl"
        >
          <form
            onSubmit={(event) => {
              event.preventDefault();
              onSearch();
            }}
            className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/95 p-2 shadow-2xl backdrop-blur sm:flex-row"
          >
            <div className="flex flex-1 items-center gap-2 px-3">
              <Search size={18} className="text-stone-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by area, e.g. Bodija, Jericho GRA…"
                className="border-0 shadow-none focus-visible:ring-0"
              />
            </div>
            <Button
              type="submit"
              className="bg-stone-950 text-amber-300 transition-transform hover:scale-105 hover:bg-stone-800"
            >
              <Sparkles size={16} className="mr-2" />
              Search
            </Button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <motion.button
              whileHover={{ y: -3, scale: 1.04 }}
              onClick={onList}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-stone-950 shadow-lg transition-colors hover:bg-amber-400"
            >
              List a property
              <ArrowUpRight size={16} />
            </motion.button>
            <button
              onClick={() => onArea("Jericho GRA")}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/10"
            >
              <Play size={14} className="fill-white" />
              Watch tour
            </button>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {AREAS.map((a, i) => (
              <motion.button
                key={a}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + i * 0.08 }}
                whileHover={{ y: -3 }}
                onClick={() => onArea(a)}
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-sm text-stone-200 backdrop-blur transition-colors hover:border-amber-400/50 hover:text-amber-300"
              >
                {a}
              </motion.button>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.85 }}
          className="mt-14 flex flex-wrap items-center gap-6"
        >
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500 text-stone-950">
              <Star size={18} className="fill-stone-950" />
            </span>
            <div>
              <p className="font-serif text-xl font-bold text-white">4.8 / 5</p>
              <p className="text-xs text-stone-400">320+ client reviews</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {SLIDES.map((s, i) => (
              <button
                key={s.label}
                onClick={() => setSlide(i)}
                className="group flex items-center gap-2"
                aria-label={`Show ${s.label}`}
              >
                <span
                  className={`h-1 rounded-full transition-all duration-500 ${
                    slide === i
                      ? "w-10 bg-amber-400"
                      : "w-4 bg-white/30 group-hover:bg-white/60"
                  }`}
                />
                <span
                  className={`text-xs font-medium transition-colors ${
                    slide === i ? "text-amber-300" : "text-stone-500"
                  }`}
                >
                  {s.label}
                </span>
              </button>
            ))}
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-6 right-6 hidden items-center gap-3 rounded-2xl border border-white/10 bg-stone-950/70 px-5 py-4 backdrop-blur lg:flex"
      >
        <div>
          <p className="text-xs uppercase tracking-wide text-stone-400">
            Featured now
          </p>
          <p className="font-serif text-lg font-bold text-white">
            {SLIDES[slide].label}
          </p>
        </div>
        <span className="h-10 w-px bg-white/10" />
        <p className="font-serif text-lg font-bold text-amber-400">
          {SLIDES[slide].price}
        </p>
      </motion.div>
    </section>
  );
}