import { useState } from "react";
import { ExternalLink, Map, X } from "lucide-react";

type Props = {
  address: string;
  title: string;
  mapType?: "satellite" | "map";
  zoom?: number;
  triggerLabel?: string;
  panelLabel?: string;
  className?: string;
};

export default function PropertyMap({
  address,
  title,
  mapType = "satellite",
  zoom = 16,
  triggerLabel = "View satellite map",
  panelLabel = "Satellite location",
  className = "mt-4",
}: Props) {
  const [open, setOpen] = useState(false);
  const query = encodeURIComponent(address);
  const mapKind = mapType === "satellite" ? "k" : "m";
  const embedSrc = `https://maps.google.com/maps?q=${query}&t=${mapKind}&z=${zoom}&ie=UTF8&iwloc=&output=embed`;
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${query}`;

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`${className} inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-2 text-xs font-bold text-amber-200 transition hover:bg-amber-400 hover:text-black`}
      >
        <Map size={14} /> {triggerLabel}
      </button>
    );
  }

  return (
    <div className={`${className} overflow-hidden rounded-xl border border-amber-400/20 bg-black`}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs">
        <span className="flex items-center gap-1.5 font-semibold text-stone-300">
          <Map size={13} className="text-amber-400" /> {panelLabel}
        </span>
        <div className="flex items-center gap-2">
          <a
            href={mapLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-amber-300 hover:text-amber-100"
          >
            Open in Google Maps <ExternalLink size={11} />
          </a>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={`Close ${panelLabel.toLowerCase()}`}
            className="rounded-full p-1 text-stone-400 hover:bg-white/10 hover:text-white"
          >
            <X size={14} />
          </button>
        </div>
      </div>
      <iframe
        title={`${panelLabel} of ${title}`}
        src={embedSrc}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="h-52 w-full border-0"
      />
    </div>
  );
}
