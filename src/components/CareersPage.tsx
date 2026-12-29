import {
  ArrowLeft,
  CheckCircle2,
  Mail,
  MessageCircle,
  Phone,
} from "lucide-react";
import {
  EMAIL,
  PHONE_DISPLAY,
  PHONE_TEL,
  whatsappLink,
} from "@/lib/companyLinks";

type Props = {
  onBack: () => void;
};

const ROLES = [
  "Property consultants and sales agents",
  "Site engineers and site supervisors",
  "Quantity surveyors and architects",
  "Customer service and office administrators",
  "Digital marketing and content staff",
  "Interns and graduate trainees",
];

const OFFERS = [
  "Training in property sales, documentation and client care",
  "Clear pay with a written agreement before you start",
  "The chance to work on real homes, land and building projects across Ibadan",
  "A growing company where good work is seen",
];

const STEPS = [
  "Send your CV to afoluxhomes@gmail.com.",
  'Put the role you want in the subject line, for example "Application: Property consultant".',
  "We read every application. If your CV fits, we call you for a short talk.",
  "If the talk goes well, we invite you to an interview at our Ibadan office.",
];

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition";

export default function CareersPage({ onBack }: Props) {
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
            Careers at AfoLuxHomes
          </h1>
          <p className="mt-4 max-w-3xl text-stone-300">
            AfoLuxHomes is a real estate, property development and construction
            company in Ibadan. We look for honest, hard-working people who love
            property and care about clients. If that sounds like you, we want
            to hear from you.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
          <div className="rounded-[1.6rem] border border-amber-400/20 bg-[#12100c] p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-400">
              Who we look for
            </p>
            <ul className="mt-5 space-y-3.5 text-sm leading-7 text-stone-200">
              {ROLES.map((role) => (
                <li key={role} className="flex items-start gap-3">
                  <CheckCircle2
                    size={17}
                    className="mt-1 shrink-0 text-amber-400"
                  />
                  <span>{role}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[1.6rem] border border-amber-400/20 bg-[#12100c] p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-400">
              What we offer
            </p>
            <ul className="mt-5 space-y-3.5 text-sm leading-7 text-stone-200">
              {OFFERS.map((offer) => (
                <li key={offer} className="flex items-start gap-3">
                  <CheckCircle2
                    size={17}
                    className="mt-1 shrink-0 text-amber-400"
                  />
                  <span>{offer}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10">
          <h2 className="font-serif text-2xl font-bold text-white sm:text-3xl">
            How to apply
          </h2>
          <ol className="mt-5 space-y-4">
            {STEPS.map((step, index) => (
              <li
                key={step}
                className="flex items-start gap-4 rounded-2xl border border-amber-400/15 bg-white/[0.03] p-5 text-sm leading-7 text-stone-200"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-amber-500 to-amber-300 font-bold text-black">
                  {index + 1}
                </span>
                <span className="min-w-0 break-words">{step}</span>
              </li>
            ))}
          </ol>

          <p className="mt-6 text-base leading-8 text-stone-300">
            We accept applications all year, even when no role is open right
            now. We keep good CVs on file for six months.
          </p>
          <p className="mt-5 flex items-start gap-2 text-sm leading-7 text-stone-300">
            <Phone size={16} className="mt-1 shrink-0 text-amber-300" />
            <span>
              Questions about a role? Call or send a WhatsApp message to{" "}
              <a
                href={PHONE_TEL}
                className="font-semibold text-amber-300 underline-offset-4 hover:underline"
              >
                {PHONE_DISPLAY}
              </a>
              .
            </span>
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={`mailto:${EMAIL}?subject=Application`}
              className={`${buttonBase} bg-gradient-to-r from-amber-500 to-amber-300 text-black hover:brightness-110`}
            >
              <Mail size={16} /> Email your CV
            </a>
            <a
              href={whatsappLink(
                "Hello Afoluxhomes, I have a question about a role.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className={`${buttonBase} bg-[#25D366] text-black hover:brightness-95`}
            >
              <MessageCircle size={16} /> Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
