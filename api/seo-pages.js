// Extra area, service, diaspora, guide and legal pages for the server-rendered site.
// Business facts only. General guidance is not legal advice.

export const extraAreas = [
  { slug: "new-bodija", name: "New Bodija", match: ["new bodija"], blurb: "New Bodija is a planned residential area beside Old Bodija in Ibadan. It has quiet streets, schools and easy access to the city centre. Ikolaba Estate sits in this part of Ibadan. Families and returning Nigerians look at New Bodija for houses, duplexes and land." },
  { slug: "kolapo-ishola-gra", name: "Kolapo Ishola GRA", match: ["kolapo", "ishola"], blurb: "Kolapo Ishola GRA is a government reserved area in Ibadan. It is planned and quiet, with wide roads and larger plots. It suits families, companies and investors who want a GRA address." },
  { slug: "samonda", name: "Samonda", match: ["samonda"], blurb: "Samonda is a busy and growing area of Ibadan close to Aerodrome GRA and the university area. It has shops, schools and good road links. Buyers can find houses, flats and plots around Samonda." },
];

const SERVICES = [
  { label: "Property management", href: "/property-management" },
  { label: "Property development", href: "/property-development" },
  { label: "Property valuation", href: "/property-valuation" },
  { label: "Real estate consulting", href: "/real-estate-consulting" },
  { label: "Book an inspection", href: "/book-property-inspection" },
  { label: "Diaspora investment", href: "/diaspora-property-investment" },
];
const GUIDES = [
  { label: "Property buying guide", href: "/property-buying-guide" },
  { label: "Property verification guide", href: "/property-verification-guide" },
  { label: "Buy property in Ibadan", href: "/buy-property-in-ibadan" },
  { label: "Land for sale in Ibadan", href: "/land-for-sale-in-ibadan" },
  { label: "Frequently asked questions", href: "/faq" },
];
const LEGAL = [
  { label: "Privacy policy", href: "/privacy-policy" },
  { label: "Terms and conditions", href: "/terms-and-conditions" },
  { label: "Book an inspection", href: "/book-property-inspection" },
  { label: "Diaspora property investment", href: "/diaspora-property-investment" },
];

export const EXTRA_PAGES = {
  "book-property-inspection": {
    kind: "service",
    parent: null,
    title: "Book a Property Inspection in Ibadan | Afolux Homes",
    h1: "Book a Property Inspection in Ibadan",
    description: "Book a safe property or land inspection in Ibadan with Afolux Homes. Call or WhatsApp +234 816 548 5698 and tell us which property you want to see.",
    intro: [
      "It is wise to see a property or plot in person before you pay any money. Afolux Homes plans safe inspections for buyers, tenants and diaspora clients in Ibadan and Oyo State.",
      "Booking an inspection is free unless a paid service is agreed in writing before you pay. You can visit with our agent, or ask a trusted person to inspect for you if you live abroad.",
    ],
    sections: [
      { h2: "How to book", ps: ["Call or WhatsApp +234 816 548 5698. Send the property link or listing reference, your name and the day you want to visit. Our office is open Monday to Friday from 8 AM to 6 PM and Saturday from 10 AM to 6 PM. The office is closed on Sunday.", "We will confirm a time with the owner or caretaker. Bring the listing details, a valid ID and, for land, a copy of the survey plan if one is available."] },
      { h2: "What to check on site", ps: ["Check the physical boundary, access road, drainage and neighbours. For a building, check the roof, walls, water supply, power and security. For land, check the beacons and compare them with the survey plan.", "Ask for the title documents and confirm them with a lawyer or the land registry before you pay. Our team can guide you on the checks to make. We do not give legal advice."] },
      { h2: "If you live outside Nigeria", ps: ["You can book a video inspection or ask a trusted relative or friend to visit with our agent. We can share clear pictures and video on WhatsApp so you can see the property before you travel or pay."] },
    ],
    faqs: [
      { q: "How much does a property inspection cost?", a: "Booking an inspection is free unless a paid service is agreed in writing before you pay." },
      { q: "Can I inspect a property from abroad?", a: "Yes. We can arrange a video inspection or a visit by a trusted person you choose." },
    ],
    links: [...SERVICES, ...GUIDES],
  },
  "property-management": {
    kind: "service",
    parent: null,
    title: "Property Management in Ibadan | Afolux Homes",
    h1: "Property Management in Ibadan",
    description: "Property management in Ibadan by Afolux Homes: tenant management, rent collection, maintenance coordination and regular reports for owners in Nigeria and abroad.",
    intro: [
      "Owners who live in another city or country need someone they can reach in Ibadan. Afolux Homes helps owners manage houses, flats and commercial space in Ibadan and Oyo State.",
      "We agree the scope of work and our terms with you in writing before we start. We do not promise a fixed rent or a fixed return.",
    ],
    sections: [
      { h2: "What we can handle", ps: ["Finding and screening tenants. Preparing and checking tenancy papers. Collecting rent and keeping clear records. Arranging repairs and maintenance with trusted workers. Checking the property from time to time and sending pictures and a short report.", "We can also advise on rent review and on how to get a property ready for the market."] },
      { h2: "For owners living abroad", ps: ["You can reach us on WhatsApp and email from your own time zone. We can send pictures, video and a simple report after each visit. You can also ask a trusted person in Nigeria to visit with us.", "All owners remain responsible for tax and legal duties that apply to their property. We can point you to the right questions to ask a lawyer or tax adviser."] },
      { h2: "How to start", ps: ["Call or WhatsApp +234 816 548 5698 or email afoluxhomes@gmail.com. Tell us the property address, type and what you need help with. We will review it and send you a written scope and terms."] },
    ],
    faqs: [
      { q: "Do you manage property for people in the diaspora?", a: "Yes. We work with owners abroad by WhatsApp, email and video calls, and can visit the property with a person you trust." },
      { q: "How are your fees set?", a: "The scope of work and fees are agreed in writing with you before work starts." },
    ],
    links: [...SERVICES, ...GUIDES],
  },
  "property-development": {
    kind: "service",
    parent: null,
    title: "Property Development in Ibadan | Afolux Homes",
    h1: "Property Development in Ibadan",
    description: "Property development and construction support in Ibadan and Oyo State by Afolux Homes. Land review, building plans, contractor coordination and progress checks.",
    intro: [
      "AfoLux Homes works in property development and construction in Ibadan and Oyo State. We help owners and investors turn a plot or an old building into a useful home or rental property.",
      "Every project is different. We agree the scope, cost plan and timeline with you in writing before work starts. Costs and timelines are estimates until the scope is fixed.",
    ],
    sections: [
      { h2: "What we can help with", ps: ["Reviewing a plot for building and access. Working with your architect, engineer and other professionals. Planning the build stages and checking progress on site. Sourcing and comparing materials and workers. Planning the finished property for sale or rent in Ibadan."] },
      { h2: "Permits and professionals", ps: ["Building in Oyo State needs the right permits and approved drawings. We advise you to use qualified professionals and to confirm the current approval steps with the right government office before you start.", "We do not promise a fixed profit, rent or sale price for any development."] },
      { h2: "Start a project", ps: ["Call or WhatsApp +234 816 548 5698 or email afoluxhomes@gmail.com. Share the land details, your goal and your budget range. We will tell you what the next step is and set up a visit."] },
    ],
    faqs: [
      { q: "Can you develop land I already own?", a: "Yes. Send us the land details and your goal. We will review the plot and agree the scope with you in writing." },
      { q: "Do you manage projects for owners abroad?", a: "Yes. We can share progress pictures, video and short reports with you by WhatsApp or email." },
    ],
    links: [...SERVICES, ...GUIDES],
  },
  "property-valuation": {
    kind: "service",
    parent: null,
    title: "Property Valuation & Appraisal in Ibadan | Afolux Homes",
    h1: "Property Valuation and Appraisal",
    description: "Property valuation and appraisal support in Ibadan, Oyo State. Afolux Homes helps owners, buyers and landlords understand what a property is worth.",
    intro: [
      "A property is worth what a ready buyer will pay for it on the day. Afolux Homes provides property appraisal support for owners, buyers, landlords and investors in Ibadan.",
      "Our appraisal is based on the property details you share and local checks. It is an opinion for your planning. It is not a formal bank or court valuation.",
    ],
    sections: [
      { h2: "When an appraisal helps", ps: ["Before you list a property for sale or rent. Before you make an offer on a house or plot. When you review rent for a tenant. When you compare two properties in Ibadan."] },
      { h2: "How it works", ps: ["Share the address, size, property type, pictures and title details with us. We review the property and compare it with what is on the market in the area. We can visit the property if the work needs it.", "We agree the scope and fee in writing before work starts. For a formal valuation that a bank, insurer or court needs, a registered valuer is required. We can tell you what to ask for."] },
      { h2: "Get started", ps: ["Call or WhatsApp +234 816 548 5698 or email afoluxhomes@gmail.com with the property details."] },
    ],
    faqs: [
      { q: "Can I use your appraisal for a bank loan?", a: "No. A bank or court usually needs a formal valuation from a registered valuer. We can advise on the questions to ask." },
      { q: "Do you visit the property?", a: "We visit when the scope of work needs it. We agree this with you before work starts." },
    ],
    links: [...SERVICES, ...GUIDES],
  },
  "real-estate-consulting": {
    kind: "service",
    parent: null,
    title: "Real Estate Consulting in Ibadan | Afolux Homes",
    h1: "Real Estate Consulting in Ibadan",
    description: "Real estate consulting in Ibadan by Afolux Homes. Advice on buying, renting, selling, land checks and investment planning in Oyo State.",
    intro: [
      "Property decisions are easier when you understand the local market. Afolux Homes gives practical real estate advice to buyers, sellers, landlords and investors in Ibadan and Oyo State.",
      "We do not promise returns or guaranteed results. We help you ask the right questions and see the facts before you commit.",
    ],
    sections: [
      { h2: "What we advise on", ps: ["Choosing the right area of Ibadan for your budget and plan. Understanding prices, rents and what affects them. The steps to buy, rent or sell safely. What to check before you pay for land or a house. How to prepare a property for the market."] },
      { h2: "Working with clients abroad", ps: ["We work by WhatsApp, email and video call with Nigerians and international investors outside Nigeria. We can plan inspections, share clear pictures and video, and explain each step before money changes hands.", "For legal, tax and foreign exchange questions, please use a qualified lawyer or adviser in the right country."] },
      { h2: "Start a conversation", ps: ["Call or WhatsApp +234 816 548 5698 or email afoluxhomes@gmail.com. Tell us your goal and your budget range. We will set out the next steps honestly."] },
    ],
    faqs: [
      { q: "Do you give legal advice?", a: "No. We advise on property steps and local market facts. Use a qualified lawyer for legal work and title searches." },
      { q: "Do you work with clients outside Nigeria?", a: "Yes. We work by WhatsApp, email and video call. Our office is in Ibadan and we do not claim offices abroad." },
    ],
    links: [...SERVICES, ...GUIDES],
  },
  "property-buying-guide": {
    kind: "guide",
    parent: null,
    title: "How to Buy Property in Ibadan: Step by Step | Afolux Homes",
    h1: "How to Buy Property in Ibadan",
    description: "A simple guide to buying a house or land in Ibadan, Oyo State: budget, title checks, inspection, negotiation, payment and documents.",
    intro: [
      "Buying a home or plot in Ibadan can be clear and safe when you follow the steps in order. This short guide explains what to do before you pay any money. It is general information, not legal advice.",
    ],
    sections: [
      { h2: "1. Set your budget", ps: ["Know the top price you can pay. Add the costs of legal checks, paperwork and any repairs. Prices are set in Nigerian Naira (NGN). If you pay from another country, your bank will use its own exchange rate."] },
      { h2: "2. Choose the area", ps: ["Compare the area, access roads, schools, water, power and security. See our area pages for Old Bodija, Ikolaba GRA, Iyaganku GRA, Akobo, Jericho and other parts of Ibadan."] },
      { h2: "3. Check the title first", ps: ["Ask for the title documents and survey plan. Confirm them with a lawyer and the right government office before you pay. Read our property verification guide for the checks to make."] },
      { h2: "4. Inspect the property", ps: ["See the house or land in person, or ask a trusted person to visit with our agent. Check the boundary, the building, the roads and the neighbours. Do not pay from pictures alone."] },
      { h2: "5. Agree the price and terms in writing", ps: ["Write down the price, the payment steps, the date for handover and what each side must do. Keep receipts for every payment. Pay through a bank channel so there is a record."] },
      { h2: "6. Complete the documents", ps: ["Work with a lawyer to prepare and check the Deed of Assignment and other papers. For land, confirm the survey and the consent steps that apply. Keep all original documents in a safe place."] },
    ],
    faqs: [
      { q: "Do I need a lawyer to buy property in Ibadan?", a: "We advise you to use a qualified lawyer for title checks and the sale documents. A lawyer can confirm the process that applies to your purchase." },
      { q: "Can I buy property in Ibadan from abroad?", a: "Yes. You can work with a local agent, plan a video or in-person inspection and use a lawyer for checks. See our diaspora property investment page." },
    ],
    links: [...GUIDES, ...SERVICES],
  },
  "property-verification-guide": {
    kind: "guide",
    parent: null,
    title: "How to Verify Land and Property Documents in Nigeria | Afolux Homes",
    h1: "How to Verify Land and Property Documents",
    description: "A simple checklist to verify land titles and property documents in Oyo State and Nigeria before you pay. Confirm every paper with a lawyer and the right office.",
    intro: [
      "Many property problems in Nigeria start with a title that no one checked. Before you pay for land or a house, confirm the seller, the paper and the land itself. This guide is general information, not legal advice.",
    ],
    sections: [
      { h2: "Who is the seller?", ps: ["Ask who owns the property and check their ID. If the land belongs to a family, ask who is allowed to sell it and see the family papers. If an agent is selling, ask for a written authority. Do not pay cash to a person you cannot trace."] },
      { h2: "What title is claimed?", ps: ["Common papers in Nigeria include a Certificate of Occupancy (C of O), a registered Deed of Assignment, a Governor's Consent and a survey plan. Ask what paper the seller has and let a lawyer confirm what it covers. A survey plan shows the shape and size of the land. Check that the beacons on the ground match the plan."] },
      { h2: "Check with the right office", ps: ["A lawyer can do a search at the land registry and confirm whether the land is under government acquisition, has a court case or has another claim. The steps and fees can change, so confirm the current process with the Oyo State lands office or a lawyer."] },
      { h2: "Check the land itself", ps: ["Visit the plot. Check the boundary, access road, drainage and neighbours. Ask local people about the land. Confirm that no one else is building on it or claiming it."] },
      { h2: "Pay safely", ps: ["Put the price and payment steps in writing. Pay through a bank channel and keep receipts. Do not pay the full price before the checks and documents are clear. Use a lawyer for the final papers."] },
    ],
    faqs: [
      { q: "What is a Certificate of Occupancy?", a: "It is a document issued by a state government that shows a right to use and occupy land for a set term. A lawyer should confirm that the paper is valid and covers the plot you want." },
      { q: "Can Afolux Homes check my land title for me?", a: "We can guide you on the checks to make and help you contact the right people. Legal checks and searches should be done by a qualified lawyer." },
    ],
    links: [...GUIDES, ...SERVICES],
  },
  "diaspora-property-investment": {
    kind: "diaspora",
    parent: null,
    title: "Diaspora Property Investment in Ibadan, Nigeria | Afolux Homes",
    h1: "Diaspora Property Investment in Ibadan",
    description: "Buy, rent out or manage property in Ibadan from abroad with Afolux Homes. Clear steps, video inspections, title checks and local support in Oyo State.",
    intro: [
      "Many Nigerians abroad want a home or an investment in Ibadan but worry about fraud and distance. Afolux Homes helps diaspora clients buy, rent out and manage property in Ibadan and Oyo State.",
      "We are one office in Old Bodija, Ibadan. We do not claim offices in other countries. We work with you by WhatsApp, email and video calls.",
    ],
    sections: [
      { h2: "How remote buying works", ps: ["Tell us your goal, budget range and preferred area in Ibadan. We share real listings with clear Naira prices. You can book a video inspection or send a trusted person to visit with our agent. We introduce the property and the owner's details, and you use your own lawyer for title checks.", "After the checks, you agree the terms in writing and pay through bank channels. You or your lawyer receive the documents."] },
      { h2: "Check before you pay", ps: ["Ask for the title papers and survey plan. Confirm them with a lawyer and the right government office. See the property by video or through a person you trust. Keep every payment on record. If an offer sounds too good to be true, slow down."] },
      { h2: "Own it from abroad", ps: ["If you rent the property out, we can help with tenant management, rent records, maintenance visits and short reports. If you live abroad, a family member or friend can also visit with us."] },
      { h2: "Money and rules", ps: ["Prices are set in Nigerian Naira (NGN). Your bank's exchange rate applies when you send money. Tax, legal and foreign exchange rules differ by country. Speak to a qualified lawyer or tax adviser where you live and in Nigeria."] },
    ],
    faqs: [
      { q: "Can I buy property in Ibadan without travelling to Nigeria?", a: "Yes. Many clients choose a property after a video inspection, send a trusted person to visit, and use a lawyer for title checks and documents." },
      { q: "Do you have offices abroad?", a: "No. Our office is at 7 Aare Avenue, Old Bodija, Ibadan. We work with clients abroad by WhatsApp, email and video call." },
      { q: "How do I pay from abroad?", a: "You agree the terms in writing and pay through bank channels. Keep receipts. Prices are in Naira and your bank sets the exchange rate." },
    ],
    links: [
      { label: "For clients in the UK", href: "/diaspora-property-investment/uk" },
      { label: "For clients in the USA", href: "/diaspora-property-investment/usa" },
      { label: "For clients in Canada", href: "/diaspora-property-investment/canada" },
      ...GUIDES, ...SERVICES,
    ],
  },
  "diaspora-property-investment/uk": {
    kind: "diaspora",
    parent: "diaspora-property-investment",
    title: "Buy or Manage Property in Ibadan From the UK | Afolux Homes",
    h1: "Buying Property in Ibadan From the UK",
    description: "For Nigerians in the UK: how to buy, rent out or manage property in Ibadan, Oyo State with Afolux Homes. Video inspections, title checks and clear Naira prices.",
    intro: [
      "If you live in the UK and want a home, a rental property or land in Ibadan, distance should not stop you from checking the facts. Afolux Homes helps UK-based clients work through each step from Ibadan.",
      "Our office is in Old Bodija, Ibadan. We do not claim an office in the UK. We work with you by WhatsApp, email and video calls from your time zone.",
    ],
    sections: [
      { h2: "Steps for UK-based buyers", ps: ["Share your budget range in Naira and the areas of Ibadan you like. Compare real listings with clear prices. Book a video inspection or ask a trusted person in Nigeria to visit with our agent. Use your own lawyer in Nigeria for title checks and documents.", "Agree the terms in writing before you pay. Pay through bank channels and keep receipts. Prices are in NGN; your UK bank sets the exchange rate and may charge a transfer fee."] },
      { h2: "Renting it out or keeping it", ps: ["If you will not live in the property now, we can help you find tenants, collect rent, arrange repairs and send pictures and a short report. Some UK residents also plan a home in Ibadan for family or for a future move back. We can tell you what to check before you commit."] },
      { h2: "Tax and legal questions", ps: ["Rules on tax, foreign exchange and property ownership can differ between the UK and Nigeria. Ask a qualified lawyer and tax adviser in both countries before you buy. This page is general information, not legal or tax advice."] },
    ],
    faqs: [
      { q: "Can I inspect a property in Ibadan from London?", a: "Yes. We can arrange a video inspection or a visit by a trusted person you choose." },
      { q: "Can you manage my Ibadan property while I live in the UK?", a: "Yes. We can help with tenants, rent records, repairs and regular reports, with terms agreed in writing." },
    ],
    links: [
      { label: "Diaspora property investment", href: "/diaspora-property-investment" },
      { label: "For clients in the USA", href: "/diaspora-property-investment/usa" },
      { label: "For clients in Canada", href: "/diaspora-property-investment/canada" },
      ...GUIDES, ...SERVICES,
    ],
  },
  "diaspora-property-investment/usa": {
    kind: "diaspora",
    parent: "diaspora-property-investment",
    title: "Buy or Manage Property in Ibadan From the USA | Afolux Homes",
    h1: "Buying Property in Ibadan From the USA",
    description: "For Nigerians in the USA: how to buy, rent out or manage property in Ibadan, Oyo State with Afolux Homes. Video inspections, title checks and clear Naira prices.",
    intro: [
      "If you live in the USA and want a family home, a rental property or land in Ibadan, you can do the checks from abroad. Afolux Homes helps USA-based clients step through the process from our office in Old Bodija, Ibadan.",
      "We do not claim an office in the USA. We work with you by WhatsApp, email and video calls across time zones.",
    ],
    sections: [
      { h2: "Steps for USA-based buyers", ps: ["Share your budget range in Naira and your preferred areas of Ibadan. Review real listings with clear Naira prices. Book a video inspection or ask a trusted person in Nigeria to visit with our agent. Use your own lawyer in Nigeria for title checks and documents.", "Agree the terms in writing before you pay. Pay through bank channels and keep receipts. Prices are in NGN. Your US bank sets the exchange rate and may charge a transfer fee."] },
      { h2: "Renting it out or keeping it", ps: ["If you will not live in the property now, we can help you find tenants, collect rent, arrange repairs and send pictures and a short report. Some clients plan for a future move back or for family use. We can tell you what to check before you commit."] },
      { h2: "Tax and legal questions", ps: ["Rules on tax, foreign exchange and property ownership can differ between the USA and Nigeria. Ask a qualified lawyer and tax adviser in both countries before you buy. This page is general information, not legal or tax advice."] },
    ],
    faqs: [
      { q: "Can I inspect a property in Ibadan from the USA?", a: "Yes. We can arrange a video inspection or a visit by a trusted person you choose." },
      { q: "Can you manage my Ibadan property while I live in the USA?", a: "Yes. We can help with tenants, rent records, repairs and regular reports, with terms agreed in writing." },
    ],
    links: [
      { label: "Diaspora property investment", href: "/diaspora-property-investment" },
      { label: "For clients in the UK", href: "/diaspora-property-investment/uk" },
      { label: "For clients in Canada", href: "/diaspora-property-investment/canada" },
      ...GUIDES, ...SERVICES,
    ],
  },
  "diaspora-property-investment/canada": {
    kind: "diaspora",
    parent: "diaspora-property-investment",
    title: "Buy or Manage Property in Ibadan From Canada | Afolux Homes",
    h1: "Buying Property in Ibadan From Canada",
    description: "For Nigerians in Canada: how to buy, rent out or manage property in Ibadan, Oyo State with Afolux Homes. Video inspections, title checks and clear Naira prices.",
    intro: [
      "If you live in Canada and want a home, a rental property or land in Ibadan, you can check the property and the papers from abroad. Afolux Homes helps Canada-based clients work through the steps from our office in Old Bodija, Ibadan.",
      "We do not claim an office in Canada. We work with you by WhatsApp, email and video calls across time zones.",
    ],
    sections: [
      { h2: "Steps for Canada-based buyers", ps: ["Share your budget range in Naira and the areas of Ibadan you like. Compare real listings with clear prices. Book a video inspection or ask a trusted person in Nigeria to visit with our agent. Use your own lawyer in Nigeria for title checks and documents.", "Agree the terms in writing before you pay. Pay through bank channels and keep receipts. Prices are in NGN. Your Canadian bank sets the exchange rate and may charge a transfer fee."] },
      { h2: "Renting it out or keeping it", ps: ["If you will not live in the property now, we can help you find tenants, collect rent, arrange repairs and send pictures and a short report. Some clients plan for family use or for a future move back. We can tell you what to check before you commit."] },
      { h2: "Tax and legal questions", ps: ["Rules on tax, foreign exchange and property ownership can differ between Canada and Nigeria. Ask a qualified lawyer and tax adviser in both countries before you buy. This page is general information, not legal or tax advice."] },
    ],
    faqs: [
      { q: "Can I inspect a property in Ibadan from Canada?", a: "Yes. We can arrange a video inspection or a visit by a trusted person you choose." },
      { q: "Can you manage my Ibadan property while I live in Canada?", a: "Yes. We can help with tenants, rent records, repairs and regular reports, with terms agreed in writing." },
    ],
    links: [
      { label: "Diaspora property investment", href: "/diaspora-property-investment" },
      { label: "For clients in the UK", href: "/diaspora-property-investment/uk" },
      { label: "For clients in the USA", href: "/diaspora-property-investment/usa" },
      ...GUIDES, ...SERVICES,
    ],
  },
  "privacy-policy": {
    kind: "legal",
    parent: null,
    title: "Privacy Policy | Afolux Homes Ibadan",
    h1: "Privacy Policy",
    description: "How Afolux Homes collects and uses personal data from enquiries, listings, newsletter sign-ups and site use. Contact afoluxhomes@gmail.com to ask for changes or deletion.",
    intro: ["Afolux Homes (7 Aare Ave, opposite Stanbic IBTC, Old Bodija, Ibadan 234110, Oyo State, Nigeria) collects only the information needed to run your enquiry, listing or account."],
    sections: [
      { h2: "What we collect", ps: ["Your name, contact details, property details you submit, photos you upload and messages you send by form, email or WhatsApp. If you sign up for the newsletter, we store your email address. If you create an account, authentication is handled by our provider (Supabase Auth) and we do not store your password."] },
      { h2: "How we use it", ps: ["To answer enquiries, publish listings you ask us to list, send the newsletter you asked for and operate your account. We do not sell your personal data."] },
      { h2: "Storage on your device", ps: ["Your chosen currency and other preferences, reviews and saved listings stay in your browser storage. We do not run advertising cookies, third-party trackers or session-replay tools on this site."] },
      { h2: "Your choices", ps: ["You may ask us to correct or delete your personal data, and to stop marketing messages, by emailing afoluxhomes@gmail.com. Marketing emails include our physical address and an unsubscribe link. You can clear site data at any time from your browser settings."] },
    ],
    faqs: [],
    links: [{ label: "Terms and conditions", href: "/terms-and-conditions" }, { label: "Contact us", href: "/contact" }, { label: "Home", href: "/" }],
  },
  "terms-and-conditions": {
    kind: "legal",
    parent: null,
    title: "Terms and Conditions | Afolux Homes Ibadan",
    h1: "Terms and Conditions",
    description: "Terms for using the Afolux Homes website and services: listings and prices, accounts, inspections, documents and liability.",
    intro: ["By using the Afolux Homes website you agree to these terms. Please read them before you send an enquiry or pay any money."],
    sections: [
      { h2: "Listings and prices", ps: ["Listings, prices and availability are provided by sellers and landlords and may change without notice. Always confirm the current details with our agent, inspect the property and verify the title documents before you pay a deposit or full price."] },
      { h2: "Your account and content", ps: ["You must be 18 or older to create an account or submit a listing. You are responsible for the accuracy of the information and photos you submit, and you must hold the rights to any images you upload."] },
      { h2: "Our role", ps: ["Afolux Homes acts as an intermediary and agent. We are not a party to any tenancy or purchase agreement between buyers, tenants, sellers and landlords. You should inspect a property and verify title documents independently, with a lawyer where needed."] },
      { h2: "Removal and liability", ps: ["We may remove listings or accounts that are fraudulent, misleading or unlawful. Our liability is limited to the maximum extent permitted by Nigerian law."] },
      { h2: "Charges", ps: ["Any recurring charges, where offered, will show the renewal price and terms before you confirm, and you can cancel before renewal. Inspection and enquiry services are free unless a paid service is agreed in writing before you pay."] },
    ],
    faqs: [],
    links: [{ label: "Privacy policy", href: "/privacy-policy" }, { label: "Contact us", href: "/contact" }, { label: "Home", href: "/" }],
  },
};

export const EXTRA_PAGE_SLUGS = Object.keys(EXTRA_PAGES);
export const PAGE_LINKS = [...SERVICES, ...GUIDES, ...LEGAL];
