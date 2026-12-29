import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
} from "lucide-react";
import {
  EMAIL,
  GOOGLE_BUSINESS_URL,
  OFFICE_ADDRESS,
  PHONE_DISPLAY,
  PHONE_TEL,
  whatsappLink,
} from "@/lib/companyLinks";
import PropertyMap from "@/components/PropertyMap";

type Props = {
  onBack: () => void;
};

const HOURS = [
  { days: "Monday to Friday", time: "8:00 AM to 6:00 PM" },
  { days: "Saturday", time: "10:00 AM to 6:00 PM" },
  { days: "Sunday", time: "Closed" },
];

const DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  OFFICE_ADDRESS,
)}`;

const OFFICE_COORDS = "7.4231701, 3.9119007";

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition";

export default function OurOfficePage({ onBack }: Props) {
  return (
    <main className="min-h-[70vh] bg-[#080707]">
      <section className="relative overflow-hidden bg-black text-white">
        <img
          aria-hidden
          src="/logo/afolux-logo.jpg"
          alt=""
          className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full object-cover opacity-10"
        />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBack}
            className="mb-6 inline-flex items-center gap-2 text-sm text-stone-300 transition-colors hover:text-amber-300"
          >
            <ArrowLeft size={16} /> Back to home
          </button>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-400">
            Afoluxhomes
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold sm:text-5xl">
            Our office
          </h1>
          <p className="mt-4 max-w-2xl text-stone-300">
            Visit us, call us or send a message. We are happy to talk about
            buying, renting, selling or building.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.34em] text-amber-400">
              Office details
            </p>
            <h2 className="mt-3 font-serif text-2xl font-bold text-white sm:text-3xl">
              Reach us
            </h2>

            <ul className="mt-6 space-y-4 text-sm leading-7 text-stone-200">
              <li className="flex items-start gap-3 rounded-2xl border border-amber-400/20 bg-[#12100c] p-5">
                <MapPin size={18} className="mt-1 shrink-0 text-amber-300" />
                <span>
                  <span className="block text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
                    Address
                  </span>
                  {OFFICE_ADDRESS}
                </span>
              </li>
              <li className="flex items-start gap-3 rounded-2xl border border-amber-400/20 bg-[#12100c] p-5">
                <Phone size={18} className="mt-1 shrink-0 text-amber-300" />
                <span>
                  <span className="block text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
                    Phone and WhatsApp
                  </span>
                  {PHONE_DISPLAY}
                </span>
              </li>
              <li className="flex items-start gap-3 rounded-2xl border border-amber-400/20 bg-[#12100c] p-5">
                <Mail size={18} className="mt-1 shrink-0 text-amber-300" />
                <span className="min-w-0">
                  <span className="block text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
                    Email
                  </span>
                  <span className="break-all">{EMAIL}</span>
                </span>
              </li>
            </ul>

            <div className="mt-10 flex flex-wrap gap-3">
              <a
                href={DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`${buttonBase} bg-gradient-to-r from-amber-500 to-amber-300 text-black hover:brightness-110`}
              >
                <Navigation size={16} /> Get directions
              </a>
              <a
                href={PHONE_TEL}
                className={`${buttonBase} border border-amber-400/40 bg-amber-400/10 text-amber-200 hover:bg-amber-400 hover:text-black`}
              >
                <Phone size={16} /> Call us
              </a>
              <a
                href={whatsappLink(
                  "Hello Afoluxhomes, I have a question from your Our office page.",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className={`${buttonBase} bg-[#25D366] text-black hover:brightness-95`}
              >
                <MessageCircle size={16} /> Chat on WhatsApp
              </a>
            </div>

            <div className="mt-8">
              <a
                href={GOOGLE_BUSINESS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`${buttonBase} border border-amber-400/40 bg-amber-400/10 text-amber-200 hover:bg-amber-400 hover:text-black`}
              >
                <ExternalLink size={16} /> See our Google Business profile
              </a>
              <p className="mt-3 text-sm text-stone-400">
                Read our reviews and photos on Google.
              </p>
            </div>

            <div className="mt-10 space-y-6">
              <div>
                <h2 className="font-serif text-2xl font-bold text-white">
                  How to find us
                </h2>
                <p className="mt-3 text-base leading-8 text-stone-300">
                  Use the Google Maps link on this page for live directions.
                  Aare Avenue is off the main Bodija road. Look for the Stanbic
                  IBTC bank. Our office is on the opposite side of the road.
                </p>
                <PropertyMap
                  address={OFFICE_COORDS}
                  title="Afoluxhomes office, 7 Aare Avenue, Old Bodija, Ibadan"
                  mapType="map"
                  zoom={17}
                  triggerLabel="View office map"
                  panelLabel="Office location"
                />
              </div>
              <div>
                <h2 className="font-serif text-2xl font-bold text-white">
                  When you visit
                </h2>
                <p className="mt-3 text-base leading-8 text-stone-300">
                  Call or send a WhatsApp message before you come. We will make
                  sure the right person is free to see you. Bring any property
                  papers you want us to look at.
                </p>
              </div>
            </div>
          </div>

          <aside className="rounded-[1.6rem] border border-amber-400/20 bg-[#12100c] p-6 sm:p-8">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.3em] text-amber-400">
              <Clock size={15} /> Opening hours
            </p>
            <ul className="mt-5 space-y-3.5 text-sm text-stone-200">
              {HOURS.map((row) => (
                <li
                  key={row.days}
                  className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-white/[0.07] pb-3.5 last:border-b-0 last:pb-0"
                >
                  <span className="font-semibold text-stone-100">{row.days}</span>
                  <span className="text-stone-300">{row.time}</span>
                </li>
              ))}
            </ul>
            <a
              href={GOOGLE_BUSINESS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-1 text-sm font-bold text-amber-300 transition hover:text-amber-100"
            >
              Find us on Google <ArrowUpRight size={15} />
            </a>
          </aside>
        </div>
      </section>
    </main>
  );
}
