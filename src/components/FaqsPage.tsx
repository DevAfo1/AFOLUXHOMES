import { ArrowLeft, ChevronDown, ExternalLink, MessageCircle } from "lucide-react";
import { GOOGLE_BUSINESS_URL, whatsappLink } from "@/lib/companyLinks";

type Props = {
  onBack: () => void;
};

const FAQ_GROUPS = [
  {
    heading: "Buying a property",
    items: [
      {
        q: "Are the properties on this site verified?",
        a: "We list properties from owners and agents we work with. We check the papers we are given. Always ask for the title documents and do your own checks before you pay. We help you do that.",
      },
      {
        q: "Can I see a property before I pay?",
        a: "Yes. We arrange an inspection at a time that suits you. Never pay for a property you have not seen.",
      },
      {
        q: "Do you help with documentation?",
        a: "Yes. We guide you through the papers, the checks and the handover. We explain each step in plain words.",
      },
      {
        q: "Do you offer payment plans?",
        a: "Some sellers accept a payment plan. We write down the terms before you pay any money. Always read that paper first.",
      },
    ],
  },
  {
    heading: "Renting a property",
    items: [
      {
        q: "How do I book an inspection?",
        a: "Call or send a WhatsApp message with the property name. We book a time for you.",
      },
      {
        q: "What should I check before I rent?",
        a: "Check who owns the building, read the tenancy agreement and get a receipt for every payment.",
      },
    ],
  },
  {
    heading: "Selling or listing a property",
    items: [
      {
        q: "How do I list my property with you?",
        a: "Contact us with the property details and photos. We visit, confirm the details and list it for you.",
      },
      {
        q: "How much does it cost to sell?",
        a: "Our fee is agreed in writing before we start. Ask us for a written quote for your property.",
      },
    ],
  },
  {
    heading: "About AfoLuxHomes",
    items: [
      {
        q: "Where is your office?",
        a: "7 Aare Ave, opposite Stanbic IBTC, Old Bodija, Ibadan 234110, Oyo State, Nigeria.",
      },
      {
        q: "What are your opening hours?",
        a: "Monday to Friday, 8:00 AM to 6:00 PM. Saturday, 10:00 AM to 6:00 PM. We are closed on Sunday.",
      },
      {
        q: "Do you work outside Ibadan?",
        a: "Our office is in Ibadan. Talk to us about property in other parts of Nigeria. We tell you clearly when we can help and when we cannot.",
      },
    ],
  },
];

export default function FaqsPage({ onBack }: Props) {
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
            Frequently asked questions
          </h1>
          <p className="mt-4 max-w-2xl text-stone-300">
            Answers to the questions we hear most often. If your question is
            not here, call, send a WhatsApp message or visit our office.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="space-y-10">
          {FAQ_GROUPS.map((group) => (
            <div key={group.heading}>
              <h2 className="font-serif text-2xl font-bold text-white">
                {group.heading}
              </h2>
              <div className="mt-4 space-y-3">
                {group.items.map((item) => (
                  <details
                    key={item.q}
                    className="group rounded-2xl border border-amber-400/15 bg-[#12100c] px-5 py-4"
                  >
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-sm font-semibold leading-7 text-stone-100 marker:hidden [&::-webkit-details-marker]:hidden">
                      <span>{item.q}</span>
                      <ChevronDown
                        size={18}
                        className="mt-1 shrink-0 text-amber-300 transition-transform group-open:rotate-180"
                      />
                    </summary>
                    <p className="mt-3 border-t border-white/[0.07] pt-3 text-sm leading-7 text-stone-300">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-[1.6rem] border border-amber-400/20 bg-[#12100c] p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-white">
            Still have a question?
          </h2>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <a
              href={whatsappLink(
                "Hello Afoluxhomes, I have a question from your FAQs page.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-bold text-black transition hover:brightness-95"
            >
              <MessageCircle size={16} /> Chat on WhatsApp
            </a>
            <a
              href={GOOGLE_BUSINESS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-300 underline-offset-4 transition hover:text-amber-100 hover:underline"
            >
              <ExternalLink size={15} /> See our Google Business profile
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
