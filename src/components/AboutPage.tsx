import { ArrowLeft, CheckCircle2, ChevronRight } from "lucide-react";
import { useState } from "react";

type Props = {
  onBack: () => void;
};

const ABOUT_PARAGRAPHS = [
  "AfoLuxHomes is a trusted real estate, property development, and construction company in Nigeria providing professional solutions in property sales, land acquisition, luxury homes, property management, valuation, construction, and real estate consultancy.",
  "We help individuals, businesses, and investors buy, sell, lease, develop, and manage residential and commercial properties with transparency, professionalism, and expert market knowledge.",
  "Our services include property purchase and sales, land investment opportunities, building construction, project supervision, property development, facility management, valuation and appraisal, and real estate consultation.",
  "We specialize in genuine properties with verified documentation etc.",
];

const SERVICES = [
  "Property purchase and sales",
  "Land investment opportunities",
  "Building construction",
  "Project supervision",
  "Property development",
  "Facility management",
  "Valuation and appraisal",
  "Real estate consultation",
];

export default function AboutPage({ onBack }: Props) {
  const [photoFailed, setPhotoFailed] = useState(false);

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
            About Afoluxhomes
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold sm:text-5xl">
            AfoLuxHomes
          </h1>
          <p className="mt-4 max-w-2xl text-stone-300">
            Trusted real estate, property development, and construction in Nigeria.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.34em] text-amber-400">
              Who we are
            </p>
            <h2 className="mt-3 font-serif text-2xl font-bold text-white sm:text-3xl">
              About AfoLuxHomes
            </h2>
            <div className="mt-6 space-y-5 text-base leading-8 text-stone-300">
              {ABOUT_PARAGRAPHS.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>

          <aside className="rounded-[1.6rem] border border-amber-400/20 bg-[#12100c] p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-400">
              Our services
            </p>
            <ul className="mt-5 space-y-3.5 text-sm text-stone-200">
              {SERVICES.map((service) => (
                <li key={service} className="flex items-start gap-3">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-amber-400" />
                  <span>{service}</span>
                </li>
              ))}
            </ul>
            <a
              href="#/about-ceo"
              onClick={(event) => {
                event.preventDefault();
                document.getElementById("ceo")?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="mt-7 inline-flex items-center gap-1 text-sm font-bold text-amber-300 transition hover:text-amber-100"
            >
              Meet our CEO <ChevronRight size={16} />
            </a>
          </aside>
        </div>
      </section>

      <section id="ceo" className="border-t border-amber-400/15 bg-black">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.34em] text-amber-400">
            Leadership
          </p>
          <h2 className="mt-3 font-serif text-2xl font-bold text-white sm:text-4xl">
            Meet the CEO
          </h2>

          <div className="mt-8 flex flex-col gap-7 sm:flex-row sm:items-center">
            <div className="relative w-full max-w-[260px] shrink-0 sm:max-w-[300px]">
              {photoFailed ? (
                <div
                  role="img"
                  aria-label="Afolayan Tobi Samuel, CEO of AfoLuxHomes"
                  className="flex aspect-[4/5] w-full flex-col items-center justify-center rounded-[1.6rem] bg-gradient-to-br from-[#1a1610] via-black to-[#12100c] shadow-[0_24px_60px_rgba(0,0,0,.55)] ring-1 ring-amber-400/30"
                >
                  <span className="font-serif text-6xl font-bold text-amber-300 sm:text-7xl">ATS</span>
                  <span className="mt-3 text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">AfoLuxHomes</span>
                </div>
              ) : (
                <img
                  src="/ceo/afolayan-tobi-samuel.jpg"
                  alt="Afolayan Tobi Samuel, CEO of AfoLuxHomes"
                  width={1000}
                  height={1250}
                  loading="lazy"
                  decoding="async"
                  onError={() => setPhotoFailed(true)}
                  className="aspect-[4/5] w-full rounded-[1.6rem] object-cover object-top shadow-[0_24px_60px_rgba(0,0,0,.55)] ring-1 ring-amber-400/30"
                />
              )}
              <div
                aria-hidden
                className="pointer-events-none absolute -bottom-3 -right-3 h-24 w-24 rounded-br-[1.6rem] border-b-2 border-r-2 border-amber-400/50"
              />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-400">
                CEO
              </p>
              <h3 className="mt-2 font-serif text-2xl font-bold text-white sm:text-4xl">
                Afolayan Tobi Samuel
              </h3>
              <p className="mt-2 text-sm font-semibold text-amber-200">
                Chief Executive Officer · AfoLuxHomes
              </p>
              <div className="mt-4 h-px w-20 bg-gradient-to-r from-amber-400 to-transparent" />
              <p className="mt-4 max-w-md text-sm leading-7 text-stone-400">
                Leading AfoLuxHomes with a focus on genuine properties, verified
                documentation, and transparent service for every client.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
