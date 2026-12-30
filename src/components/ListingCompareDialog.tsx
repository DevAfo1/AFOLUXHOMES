import { Trash2, X } from "lucide-react";
import type { PropertyListing, PropertyType } from "@/data/listings";

type Props = {
  open: boolean;
  onClose: () => void;
  listings: PropertyListing[];
  maxCompare: number;
  fallbackImage: string;
  typeLabels: Record<PropertyType, string>;
  coverImage: (listing: PropertyListing) => string;
  onRemove: (id: string) => void;
};

/** Side-by-side table of the chosen listings. */
export default function ListingCompareDialog({
  open,
  onClose,
  listings,
  maxCompare,
  fallbackImage,
  typeLabels,
  coverImage,
  onRemove,
}: Props) {
  if (!open) return null;
  return (
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Compare listings"
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <div className="my-6 w-full max-w-5xl rounded-2xl border border-amber-400/25 bg-[#12100c] p-4 shadow-2xl sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-serif text-xl font-bold text-white">Compare listings</h2>
              <button
                type="button"
                onClick={() => onClose()}
                aria-label="Close compare table"
                className="rounded-full border border-white/20 p-2 text-stone-200 transition hover:border-amber-300 hover:text-amber-200"
              >
                <X size={16} />
              </button>
            </div>
            {listings.length === 0 ? (
              <p className="text-sm text-stone-400">Tick the Compare box on up to {maxCompare} listings to compare them here.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                  <tbody>
                    <tr>
                      <th scope="row" className="w-24 align-top p-2 text-xs font-semibold uppercase tracking-wide text-stone-500">
                        Listing
                      </th>
                      {listings.map((listing) => (
                        <td key={listing.id} className="align-top p-2">
                          <img
                            src={coverImage(listing)}
                            alt={`${listing.title || "Listing"} photo`}
                            className="h-28 w-full rounded-xl object-cover"
                            onError={(event) => {
                              event.currentTarget.src = fallbackImage;
                            }}
                          />
                          <p className="mt-2 font-semibold text-stone-100">{listing.title || "Untitled listing"}</p>
                          <button
                            type="button"
                            onClick={() => onRemove(listing.id)}
                            aria-label={`Remove ${listing.title || "listing"} from compare`}
                            className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-red-400/35 bg-red-500/10 px-3.5 py-2 text-xs font-bold text-red-200 transition hover:bg-red-500 hover:text-black"
                          >
                            <Trash2 size={12} /> Remove
                          </button>
                        </td>
                      ))}
                    </tr>
                    <tr className="border-t border-white/[0.07]">
                      <th scope="row" className="p-2 align-top text-xs font-semibold uppercase tracking-wide text-stone-500">Price</th>
                      {listings.map((listing) => (
                        <td key={listing.id} className="p-2 font-serif font-bold text-white">{listing.price || "—"}</td>
                      ))}
                    </tr>
                    <tr className="border-t border-white/[0.07]">
                      <th scope="row" className="p-2 align-top text-xs font-semibold uppercase tracking-wide text-stone-500">Area</th>
                      {listings.map((listing) => (
                        <td key={listing.id} className="p-2 text-stone-300">{listing.area || "—"}</td>
                      ))}
                    </tr>
                    <tr className="border-t border-white/[0.07]">
                      <th scope="row" className="p-2 align-top text-xs font-semibold uppercase tracking-wide text-stone-500">Beds</th>
                      {listings.map((listing) => (
                        <td key={listing.id} className="p-2 text-stone-300">{(listing.beds ?? 0) > 0 ? listing.beds : "—"}</td>
                      ))}
                    </tr>
                    <tr className="border-t border-white/[0.07]">
                      <th scope="row" className="p-2 align-top text-xs font-semibold uppercase tracking-wide text-stone-500">Baths</th>
                      {listings.map((listing) => (
                        <td key={listing.id} className="p-2 text-stone-300">{(listing.baths ?? 0) > 0 ? listing.baths : "—"}</td>
                      ))}
                    </tr>
                    <tr className="border-t border-white/[0.07]">
                      <th scope="row" className="p-2 align-top text-xs font-semibold uppercase tracking-wide text-stone-500">Type</th>
                      {listings.map((listing) => (
                        <td key={listing.id} className="p-2 text-stone-300">{typeLabels[listing.type] ?? listing.type ?? "—"}</td>
                      ))}
                    </tr>
                    <tr className="border-t border-white/[0.07]">
                      <th scope="row" className="p-2 align-top text-xs font-semibold uppercase tracking-wide text-stone-500">Description</th>
                      {listings.map((listing) => (
                        <td key={listing.id} className="p-2 align-top text-xs leading-5 text-stone-400">
                          {listing.description || "No description"}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
  );
}
