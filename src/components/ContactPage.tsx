import { ArrowLeft, ExternalLink, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GOOGLE_BUSINESS_URL } from "@/lib/companyLinks";

type Props = {
  onBack: () => void;
  propertyTitle?: string | null;
};

const PHONE_DISPLAY = "+234 816 548 5698";
const PHONE_TEL = "+2348165485698";
const WHATSAPP = "2348165485698";

export default function ContactPage({ onBack, propertyTitle }: Props) {
  const whatsappText = encodeURIComponent(
    propertyTitle
      ? `Hello Afoluxhomes, I want to ask about this property: ${propertyTitle}`
      : "Hello Afoluxhomes, I want to ask about a property.",
  );
  const mailSubject = encodeURIComponent(
    propertyTitle ? `Property enquiry: ${propertyTitle}` : "Property enquiry",
  );

  return (
    <main className="min-h-[75vh] bg-[#080707] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <button
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-stone-300 hover:text-amber-300"
        >
          <ArrowLeft size={16} /> Back to home
        </button>

        <div className="rounded-2xl border border-amber-400/15 bg-[#12100c] p-6 sm:p-9">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-500">
            Afoluxhomes
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-white sm:text-4xl">
            Contact us
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-300">
            {propertyTitle
              ? `Ask us about “${propertyTitle}”. Call, send a WhatsApp message or email our team.`
              : "Call, send a WhatsApp message or email our team. We are happy to help you buy, rent or sell a property."}
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <a
              href={`https://wa.me/${WHATSAPP}?text=${whatsappText}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-xl bg-[#25D366] px-5 py-4 font-bold text-black transition hover:brightness-95"
            >
              <MessageCircle size={20} /> WhatsApp us
            </a>
            <a
              href={`tel:${PHONE_TEL}`}
              className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-300 px-5 py-4 font-bold text-black transition hover:brightness-110"
            >
              <Phone size={20} /> Call {PHONE_DISPLAY}
            </a>
            <a
              href={`mailto:afoluxhomes@gmail.com?subject=${mailSubject}`}
              className="flex items-center gap-3 rounded-xl border border-amber-400/25 bg-white/[0.03] px-5 py-4 text-sm font-semibold text-stone-100 transition hover:border-amber-400/60"
            >
              <Mail size={18} className="shrink-0 text-amber-300" />
              <span className="break-all">afoluxhomes@gmail.com</span>
            </a>
            <div className="flex flex-col gap-2">
              <div className="flex items-start gap-3 rounded-xl border border-amber-400/25 bg-white/[0.03] px-5 py-4 text-sm leading-6 text-stone-200">
                <MapPin size={18} className="mt-0.5 shrink-0 text-amber-300" />
                <span>7 Aare Ave, opposite Stanbic IBTC, Old Bodija, Ibadan 234110, Oyo State, Nigeria</span>
              </div>
              <a
                href={GOOGLE_BUSINESS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 self-start pl-1 text-xs font-semibold text-amber-300 underline-offset-4 transition hover:text-amber-100 hover:underline"
              >
                Find us on Google <ExternalLink size={12} />
              </a>
            </div>
          </div>

          <div className="mt-8">
            <Button onClick={onBack} variant="outline">
              Return to home
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
