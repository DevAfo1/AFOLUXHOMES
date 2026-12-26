import { motion } from "framer-motion";

const ITEMS = [
  "Luxury Duplexes",
  "Serviced Apartments",
  "Land & Plots",
  "Commercial Space",
  "Short-lets",
  "Gated Estates",
  "Verified Titles",
  "Diaspora Services",
];

export default function Marquee() {
  const row = [...ITEMS, ...ITEMS];
  return (
    <div className="overflow-hidden border-y border-stone-800 bg-stone-950 py-5">
      <motion.div
        className="flex w-max items-center gap-10"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
      >
        {row.map((item, i) => (
          <span key={`${item}-${i}`} className="flex items-center gap-10">
            <span className="font-serif text-2xl font-bold text-stone-500 transition-colors hover:text-amber-400 sm:text-3xl">
              {item}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          </span>
        ))}
      </motion.div>
    </div>
  );
}
