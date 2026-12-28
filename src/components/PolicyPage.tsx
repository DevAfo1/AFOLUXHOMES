import { ArrowLeft } from "lucide-react";
export type PolicyKind = "privacy" | "terms" | "cookies" | "refund" | "dmca";
const CONTENT: Record<PolicyKind, { title: string; body: string[] }> = {
  privacy: { title: "Privacy policy", body: [
    "Afoluxhomes (No 7 Aare Avenue, opposite Stanbic IBTC, New Bodija, Ibadan, Oyo State, Nigeria) collects only the information needed to run your enquiry, listing or account: your name, contact details, property details you submit, and the photos you upload.",
    "We use this information to respond to enquiries, publish listings you ask us to list, and operate your account. We do not sell your personal data.",
    "Reviews submitted on this site are stored in your own browser and are not sent to us. Listings you post are stored in your browser until account sync is enabled.",
    "You may ask us to correct or delete your personal data, and to unsubscribe from marketing messages, by emailing afoluxhomes@gmail.com. Marketing emails include our physical address above and an unsubscribe link (CAN-SPAM).",
    "Passwords are never stored by this website — account authentication is handled by our provider (Supabase Auth) using secure hashing. We never store card details on this site.",
  ]},
  terms: { title: "Terms & conditions", body: [
    "By using Afoluxhomes you agree to these terms. Listings, prices and availability are provided by sellers/landlords and may change without notice; please confirm details with an agent before paying any deposit.",
    "You must be 18 or older to create an account or submit a listing. You are responsible for the accuracy of information and photos you submit, and for holding the rights to any images you upload.",
    "Afoluxhomes acts as an intermediary/agent and is not a party to any tenancy or purchase agreement between buyers, tenants and sellers and landlords. Always inspect a property and verify title documents independently.",
    "We may remove listings or accounts that are fraudulent, misleading or unlawful. Our liability is limited to the maximum extent permitted by Nigerian law.",
    "Any recurring charges (where offered) will show the renewal price and terms next to the payment button before you confirm; you can cancel before renewal.",
  ]},
  cookies: { title: "Cookie policy", body: [
    "This site uses only strictly-necessary storage: your chosen language, and data you yourself save in your browser (your reviews and listings) stay on your device in local storage.",
    "We do not run advertising cookies, third-party trackers or session-replay tools on this site.",
    "You can clear all site data at any time from your browser settings; the site will continue to work, and your saved reviews/listings in this browser will be removed.",
  ]},
  refund: { title: "Refund policy", body: [
    "Inspection and enquiry services are free unless a paid service is clearly agreed in writing before you pay.",
    "Where you pay for a specific service (for example a paid featured listing or valuation) and we do not deliver it, contact afoluxhomes@gmail.com within 7 days and we will refund or re-provide the service.",
    "Deposits and rents paid to a landlord/seller are governed by your agreement with them, not by Afoluxhomes; refunds of those sums are at the landlord/seller's discretion under Nigerian law.",
  ]},
  dmca: { title: "DMCA & copyright", body: [
    "Afoluxhomes respects copyright. Listing photos are either our own, provided by the property owner/agent with permission, or credited stock imagery.",
    "If you believe any image on this site infringes your copyright, email afoluxhomes@gmail.com with the page URL, a description of the work and proof of ownership. Our designated DMCA agent will review and remove infringing material promptly.",
    "DMCA agent filing (copyright.gov): the registered agent service costs $6 per filing period and must be completed by the business owner — it cannot be completed inside this website.",
  ]},
};
export default function PolicyPage({ kind, onBack }: { kind: PolicyKind; onBack: () => void }) {
  const c = CONTENT[kind];
  return (
    <main className="min-h-[75vh] bg-[#080707] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <button onClick={onBack} className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-stone-300 hover:text-amber-300"><ArrowLeft size={16} /> Back to home</button>
        <h1 className="font-serif text-3xl font-bold text-white sm:text-5xl">{c.title}</h1>
        <p className="mt-2 text-sm text-stone-400">Last updated: {new Date().getFullYear()} · Afoluxhomes, New Bodija, Ibadan · afoluxhomes@gmail.com · +234 816 548 5698</p>
        <div className="mt-8 space-y-5 text-[15px] leading-7 text-stone-300">{c.body.map((p, i) => <p key={i}>{p}</p>)}</div>
      </div>
    </main>
  );
}
