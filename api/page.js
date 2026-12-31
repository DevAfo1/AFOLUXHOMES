// Server-rendered HTML pages for search engines, social share bots and landing pages.
// Live listings are read from /api/listings so new properties get pages without a rebuild.

const SITE = "https://afoluxhomes.vercel.app";
const LOGO = `${SITE}/logo/afolux-logo.jpg`;
const PHONE = "+2348165485698";
const PHONE_TEXT = "+234 816 548 5698";
const EMAIL = "afoluxhomes@gmail.com";
const MAP = "https://maps.app.goo.gl/ZwecQQktDKDUSZiP8?g_st=ic";
const ADDRESS = "7 Aare Ave, opposite Stanbic IBTC, Old Bodija, Ibadan 234110, Oyo State, Nigeria";
const GEO = { lat: 7.4231701, lng: 3.9119007 };
const SOCIAL = ["https://maps.app.goo.gl/ZwecQQktDKDUSZiP8?g_st=ic", "https://www.facebook.com/emmanuel.tobisamuel", "https://www.instagram.com/iama.t.s", "https://x.com/afoluxhomes1", "https://www.linkedin.com/in/tobi-afolayan-bb5775456"];

const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;");
const absolute = (url) => (!url ? LOGO : /^https?:\/\//.test(url) ? url : `${SITE}${url}`);
const clean = (v, n = 160) => { const s = String(v ?? "").replace(/\s+/g, " ").trim(); return s.length > n ? `${s.slice(0, n - 1).trim()}…` : s; };
const firstImage = (l) => absolute(l?.media?.images?.[0] ?? l?.media?.videoThumbnail ?? l?.image);

const AREAS = [
  { slug: "old-bodija", name: "Old Bodija", match: ["old bodija"], blurb: "Old Bodija is a mature, central neighbourhood in Ibadan. It has wide roads, shops, offices, banks and our own office at 7 Aare Avenue, opposite Stanbic IBTC. Families and companies look here for houses to rent or buy close to the city centre." },
  { slug: "bodija", name: "Bodija", match: ["bodija"], blurb: "Bodija is one of the best known residential and business areas in Ibadan. It sits close to the main roads, markets, schools and offices. You can find family houses, serviced apartments, shops and plots for sale in Bodija." },
  { slug: "ikolaba-gra", name: "Ikolaba GRA", match: ["ikolaba"], blurb: "Ikolaba GRA is a planned government reserved area in Ibadan. It is quiet and secure, with good roads and large plots. Luxury homes and modern detached duplexes are common here." },
  { slug: "iyaganku-gra", name: "Iyaganku GRA", match: ["iyaganku"], blurb: "Iyaganku GRA is a central, well planned area of Ibadan near the government offices and old toll gate. It suits companies and families that want a good address and easy access to the rest of the city." },
  { slug: "aerodrome-gra-phase-3", name: "Aerodrome GRA (Phase 3)", match: ["aerodrome"], blurb: "Aerodrome GRA Phase 3 is a developing estate area close to Samonda in Ibadan. It offers plots and new homes in a planned layout with security and tarred roads. It is a good place for land buyers and investors." },
  { slug: "jericho", name: "Jericho", match: ["jericho"], blurb: "Jericho and Jericho GRA are popular with families and workers in Ibadan. The area has schools, hospitals, markets and easy road links. Detached houses, terraces and flats for rent and sale are found here." },
  { slug: "akobo", name: "Akobo", match: ["akobo"], blurb: "Akobo is a fast growing residential area in Ibadan with many new estates. It offers bungalows, duplexes and land at fair prices. It suits first time buyers and families that want a quiet home." },
  { slug: "apata", name: "Apata", match: ["apata"], blurb: "Apata is a busy residential and commercial area in Ibadan. It has a large market, good road access and many family homes. Buyers can find affordable houses, shops and plots in Apata." },
  { slug: "oluyole", name: "Oluyole", match: ["oluyole"], blurb: "Oluyole and Oluyole Estate are planned residential areas in Ibadan. They have wide roads, estates and new developments. You can find flats, terraces, duplexes and land here." },
  { slug: "alalubosa", name: "Alalubosa GRA", match: ["alalubosa"], blurb: "Alalubosa GRA is a quiet government reserved area in Ibadan. It is known for large plots and executive homes. It suits luxury home buyers and companies that need a calm address." },
  { slug: "agodi", name: "Agodi", match: ["agodi"], blurb: "Agodi is a central Ibadan area near Agodi Gardens and the government secretariat. It gives quick access to offices, schools and hospitals. Houses, flats and land are available around Agodi." },
  { slug: "ring-road", name: "Ring Road", match: ["ring road"], blurb: "Ring Road is a major road and business area in Ibadan. Its position helps you reach most parts of the city with ease. You can find shops, offices and family homes around Ring Road." },
  { slug: "challenge", name: "Challenge", match: ["challenge"], blurb: "Challenge is a busy area in Ibadan with markets and road links to Lagos and other cities. It offers affordable homes and commercial space for traders and investors." },
  { slug: "moniya", name: "Moniya", match: ["moniya"], blurb: "Moniya is a growing area in Ibadan near the railway and the road to Oyo town. Land and new homes here are often cheaper than in the city centre. It is good for buyers and investors with a longer plan." },
  { slug: "iwo-road", name: "Iwo Road", match: ["iwo road"], blurb: "Iwo Road is a major transport and business hub in Ibadan. It has large markets, motor parks and busy roads. Shops, offices and homes for rent can be found in and around Iwo Road." },
];

const FAQS = [
  { q: "Where is Afolux Homes located?", a: `Afolux Homes is at ${ADDRESS}. We are the office opposite Stanbic IBTC in Old Bodija, Ibadan.` },
  { q: "What are Afolux Homes opening hours?", a: "The office is open Monday to Friday from 8 AM to 6 PM, and Saturday from 10 AM to 6 PM. The office is closed on Sunday. You can also send a WhatsApp message at any time." },
  { q: "How do I book a property inspection in Ibadan?", a: `Call or WhatsApp Afolux Homes on ${PHONE_TEXT}. Tell us the property you like. Our agent will plan a safe visit with you.` },
  { q: "Which areas of Ibadan does Afolux Homes serve?", a: "We serve Old Bodija, Bodija, Ikolaba GRA, Iyaganku GRA, Aerodrome GRA Phase 3, Jericho, Akobo, Apata, Oluyole, Alalubosa, Agodi, Ring Road, Challenge, Moniya, Iwo Road and other parts of Ibadan and Oyo State." },
  { q: "Do you help buyers check land titles in Oyo State?", a: "Yes. We advise every buyer to check the title documents and survey before paying any money. Our team can guide you on the checks to make before you buy land or a house in Ibadan." },
  { q: "How do I list my property with Afolux Homes?", a: `Contact our team on ${PHONE_TEXT} or email ${EMAIL}. Share the property details, pictures and your price. We will guide you on the next steps.` },
];

const LANDINGS = [
  {
    slug: "buy-property-in-ibadan",
    title: "Buy Property in Ibadan, Oyo State | Afolux Homes",
    h1: "Buy Property in Ibadan",
    description: "Looking to buy property in Ibadan? Afolux Homes helps you find houses, duplexes, bungalows, land and commercial property with clear prices and safe title checks.",
    intro: ["Buying property in Ibadan is a big step. Prices change from street to street, and the title history matters as much as the building. Afolux Homes is a local agent in Old Bodija. We help buyers see real listings with honest prices.", "We serve Old Bodija, Ikolaba GRA, Iyaganku GRA, Jericho GRA, Akobo, Oluyole, Alalubosa GRA and other parts of Oyo State. Check the current listings below, then call or WhatsApp us to plan a safe inspection."],
    pick: (l) => l.type === "sale" || l.type === "land",
  },
  {
    slug: "rent-property-in-ibadan",
    title: "Rent Property in Ibadan | Houses & Apartments | Afolux Homes",
    h1: "Rent Property in Ibadan",
    description: "Find houses, apartments and commercial space to rent in Ibadan. Afolux Homes lists real rents and helps you avoid hidden fees.",
    intro: ["Renting in Ibadan can be simple when the price and the terms are clear. Afolux Homes lists houses, flats, short lets and commercial space with the rent written plainly.", "Our office is in Old Bodija. We help tenants and companies find property in Bodija, Jericho, Akobo, Oluyole, Iyaganku GRA and other areas of Ibadan."],
    pick: (l) => l.type === "rent" || l.type === "shortlet" || l.type === "commercial",
  },
  {
    slug: "luxury-homes-in-ibadan",
    title: "Luxury Homes & Executive Property in Ibadan | Afolux Homes",
    h1: "Luxury Homes in Ibadan",
    description: "Explore luxury homes and executive property in Ibadan: detached duplexes, large family homes and premium plots in Ikolaba GRA, Iyaganku GRA, Alalubosa and Old Bodija.",
    intro: ["Ibadan has quiet, well planned areas for premium homes, such as Ikolaba GRA, Iyaganku GRA, Alalubosa GRA, Old Bodija and Jericho GRA. These areas suit families, companies and people who want space and privacy.", "Afolux Homes helps buyers and tenants compare real luxury listings with clear prices. We can guide you on inspection, title checks and payment steps before you commit."],
    pick: (l) => /gra|bodija|jericho|kolaba|iyaganku|alalubosa/i.test(`${l.area} ${l.address ?? ""}`) || /duplex|executive|luxury|home/i.test(`${l.title} ${l.description}`),
  },
  {
    slug: "land-for-sale-in-ibadan",
    title: "Land for Sale in Ibadan, Oyo State | Afolux Homes",
    h1: "Land for Sale in Ibadan",
    description: "Buy land in Ibadan with Afolux Homes. See plots in Aerodrome GRA Phase 3, Akobo, Moniya and other areas, with simple advice on title checks before you pay.",
    intro: ["Land is a popular investment in Ibadan and across Oyo State. Before you pay, always check the title, the survey plan and the physical boundary of the plot. Ask if the land has any government acquisition or family dispute.", "Afolux Homes shows real land listings with the price per plot or per square metre. Our team can guide you through the steps to buy land safely."],
    pick: (l) => l.type === "land" || /land|plot/i.test(`${l.title} ${l.tag}`),
  },
  {
    slug: "houses-in-ibadan-gra",
    title: "Houses in Ibadan GRA Areas | Ikolaba, Iyaganku, Alalubosa | Afolux Homes",
    h1: "Houses in Ibadan GRA",
    description: "Browse houses in Ibadan GRA areas such as Ikolaba GRA, Iyaganku GRA, Alalubosa GRA and Aerodrome GRA Phase 3. Afolux Homes gives clear prices and local guidance.",
    intro: ["The GRA areas of Ibadan are planned and quiet. They include Ikolaba GRA, Iyaganku GRA, Alalubosa GRA and Aerodrome GRA Phase 3. These neighbourhoods have wider roads, larger plots and steady demand.", "Afolux Homes lists houses and plots in Ibadan GRA areas when owners give us real details and pictures. See current listings below, or contact us for a specific street."],
    pick: (l) => /gra|aerodrome|kolaba|iyaganku|alalubosa/i.test(`${l.area} ${l.address ?? ""}`),
  },
];

const STATIC_PAGES = {
  about: { title: "About Afolux Homes | Real Estate Agent in Ibadan", h1: "About Afolux Homes", description: "Learn about Afolux Homes, a real estate agent in Ibadan, Oyo State, led by CEO Afolayan Tobi Samuel.", paras: ["Afolux Homes is a real estate agent in Ibadan, Oyo State, Nigeria. Our office is at 7 Aare Avenue, opposite Stanbic IBTC, Old Bodija, Ibadan. Afolayan Tobi Samuel is the Chief Executive Officer.", "We help people buy, rent and sell houses, luxury homes, land and commercial property. We focus on verified listings, honest pricing and local knowledge of Ibadan streets.", "Buying or renting a home should be clear and safe. Our team guides you from the first call to the key handover."] },
  contact: { title: "Contact Afolux Homes Ibadan | Phone, WhatsApp, Office", h1: "Contact Afolux Homes", description: "Reach Afolux Homes in Old Bodija, Ibadan. Call or WhatsApp +234 816 548 5698, email afoluxhomes@gmail.com or visit our office.", paras: [] },
  faq: { title: "Frequently Asked Questions | Afolux Homes Ibadan", h1: "Frequently Asked Questions", description: "Answers about buying, renting, selling and inspecting property with Afolux Homes in Ibadan, Oyo State.", paras: [] },
  careers: { title: "Careers at Afolux Homes Ibadan", h1: "Careers at Afolux Homes", description: "Work with Afolux Homes in Ibadan. Send your CV and details to afoluxhomes@gmail.com.", paras: ["Afolux Homes is growing in Ibadan and Oyo State. We welcome hardworking people who know property and care about clients.", "To apply, send your CV and a short note about yourself to afoluxhomes@gmail.com. Tell us which role interests you, for example sales agent, property manager or marketing support."] },
  office: { title: "Our Office in Old Bodija, Ibadan | Afolux Homes", h1: "Visit Our Office in Ibadan", description: "Visit Afolux Homes at 7 Aare Ave, opposite Stanbic IBTC, Old Bodija, Ibadan 234110. Open Mon-Fri 8 AM-6 PM and Sat 10 AM-6 PM.", paras: ["Our office is easy to find on Aare Avenue, directly opposite Stanbic IBTC in Old Bodija, Ibadan. You can meet an agent here to discuss buying, renting or selling property.", "Walk-in visitors are welcome during opening hours. Call or WhatsApp ahead if you want to see a specific property on the same day."] },
};

function organizationLd() {
  return { "@type": "RealEstateAgent", "@id": `${SITE}/#organization`, name: "Afolux Homes", alternateName: "Afoluxhomes", url: `${SITE}/`, logo: LOGO, image: LOGO, description: "Real estate agent in Ibadan, Oyo State, Nigeria. Buy, rent or sell houses, luxury homes, land and commercial property.", telephone: PHONE, email: EMAIL, priceRange: "₦₦", founder: { "@type": "Person", name: "Afolayan Tobi Samuel", jobTitle: "Chief Executive Officer" }, address: { "@type": "PostalAddress", streetAddress: "7 Aare Ave, opposite Stanbic IBTC, Old Bodija", addressLocality: "Ibadan", addressRegion: "Oyo State", postalCode: "234110", addressCountry: "NG" }, geo: { "@type": "GeoCoordinates", latitude: GEO.lat, longitude: GEO.lng }, hasMap: MAP, sameAs: SOCIAL, openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "18:00" }, { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "10:00", closes: "18:00" }, { "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "00:00", closes: "00:00" }], areaServed: ["Ibadan", "Oyo State", ...AREAS.map((a) => a.name)] };
}

function breadcrumbLd(items) {
  return { "@type": "BreadcrumbList", itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${SITE}${it.path}` })) };
}

function listingLd(l, url) {
  const num = String(l.price ?? "").replace(/[^0-9.]/g, "");
  const images = (l.media?.images?.length ? l.media.images.map(absolute) : [firstImage(l)]).slice(0, 20);
  const kind = l.type === "land" ? "Place" : l.type === "commercial" ? "CommercialProperty" : l.type === "rent" || l.type === "shortlet" ? "Apartment" : "SingleFamilyResidence";
  return {
    "@type": "RealEstateListing", "@id": url, url, name: l.title, description: clean(l.description, 500),
    datePosted: l.updatedAt ? new Date(Number(l.updatedAt)).toISOString() : undefined,
    image: images,
    about: { "@type": kind, name: l.title },
    address: { "@type": "PostalAddress", streetAddress: l.address || l.area, addressLocality: "Ibadan", addressRegion: "Oyo State", postalCode: "234110", addressCountry: "NG" },
    geo: { "@type": "GeoCoordinates", latitude: GEO.lat, longitude: GEO.lng },
    offers: { "@type": "Offer", url, priceCurrency: l.currency || "NGN", price: num || undefined, availability: "https://schema.org/InStock", seller: { "@id": `${SITE}/#organization` } },
  };
}

async function fetchListings(host) {
  try {
    const r = await fetch(`https://${host}/api/listings`, { headers: { accept: "application/json" } });
    if (!r.ok) return [];
    const data = await r.json();
    return Array.isArray(data?.listings) ? data.listings : [];
  } catch { return []; }
}

async function fetchPosts(host) {
  try {
    const r = await fetch(`https://${host}/rss-feed.xml`);
    if (!r.ok) return [];
    const xml = await r.text();
    const un = (v) => v.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
    const pick = (b, t) => { const m = b.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)<\\/${t}>`)); return m ? un(m[1].trim()) : ""; };
    return Array.from(xml.matchAll(/<item>([\s\S]*?)<\/item>/g)).map((m) => ({ title: pick(m[1], "title"), link: pick(m[1], "link"), description: pick(m[1], "description"), date: pick(m[1], "pubDate") })).filter((p) => p.link.includes("/blog")).map((p) => ({ ...p, id: decodeURIComponent((p.link.split("post=")[1] || "").split("&")[0]) })).filter((p) => p.id);
  } catch { return []; }
}

function layout({ title, description, canonical, image, robots, jsonld, body }) {
  const ld = JSON.stringify({ "@context": "https://schema.org", "@graph": [organizationLd(), ...jsonld] }).replace(/</g, "\\u003c");
  return `<!doctype html><html lang="en-NG"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><title>${esc(title)}</title><meta name="description" content="${esc(description)}"/><meta name="robots" content="${robots || "index, follow, max-image-preview:large"}"/><link rel="canonical" href="${esc(canonical)}"/><meta name="geo.region" content="NG-OY"/><meta name="geo.placename" content="Ibadan, Oyo State, Nigeria"/><meta name="geo.position" content="${GEO.lat};${GEO.lng}"/><meta property="og:type" content="website"/><meta property="og:site_name" content="Afolux Homes"/><meta property="og:locale" content="en_NG"/><meta property="og:title" content="${esc(title)}"/><meta property="og:description" content="${esc(description)}"/><meta property="og:url" content="${esc(canonical)}"/><meta property="og:image" content="${esc(image || LOGO)}"/><meta name="twitter:card" content="summary_large_image"/><meta name="twitter:title" content="${esc(title)}"/><meta name="twitter:description" content="${esc(description)}"/><meta name="twitter:image" content="${esc(image || LOGO)}"/><link rel="icon" type="image/jpeg" href="/logo/afolux-logo.jpg"/><style>body{margin:0;background:#080707;color:#e7e5e4;font:16px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}a{color:#fcd34d}img{max-width:100%;height:auto;display:block}.wrap{max-width:1000px;margin:0 auto;padding:16px}header{border-bottom:1px solid rgba(251,191,36,.2);padding:14px 0;margin-bottom:18px}header .wrap{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;justify-content:space-between}.brand{font-weight:800;letter-spacing:.12em;color:#fcd34d;text-decoration:none}nav a{margin-right:12px;font-size:14px;text-decoration:none;color:#d6d3d1}h1{font-family:Georgia,"Times New Roman",serif;font-size:30px;line-height:1.2;color:#fff;margin:8px 0 12px}h2{font-family:Georgia,serif;color:#fff;margin-top:28px;font-size:22px}.lead{color:#a8a29e}.grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));margin:18px 0}.card{border:1px solid rgba(251,191,36,.2);background:#12100c;border-radius:16px;overflow:hidden;text-decoration:none;color:inherit}.card img{width:100%;aspect-ratio:4/3;object-fit:cover}.card .b{padding:12px 14px}.price{color:#fcd34d;font-weight:700}.muted{color:#a8a29e;font-size:14px}.btn{display:inline-block;background:#fbbf24;color:#000;font-weight:700;padding:10px 18px;border-radius:999px;text-decoration:none;margin:6px 8px 6px 0}.btn2{display:inline-block;border:1px solid rgba(251,191,36,.5);color:#fde68a;padding:10px 18px;border-radius:999px;text-decoration:none;margin:6px 8px 6px 0}.chips{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.chips a{border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:6px 12px;font-size:13px;text-decoration:none;color:#e7e5e4}footer{border-top:1px solid rgba(251,191,36,.2);margin-top:36px;padding:20px 0 32px;color:#a8a29e;font-size:14px}.imgs{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));margin:16px 0}.imgs img{border-radius:12px;width:100%;aspect-ratio:4/3;object-fit:cover}details{border-bottom:1px solid rgba(255,255,255,.08);padding:10px 0}summary{cursor:pointer;color:#fff;font-weight:600}@media(max-width:480px){h1{font-size:25px}.wrap{padding:12px}}</style><script type="application/ld+json">${ld}</script></head><body><header><div class="wrap"><a class="brand" href="/">AFOLUX HOMES · IBADAN</a><nav aria-label="Main"><a href="/">Home</a><a href="/buy-property-in-ibadan">Buy</a><a href="/rent-property-in-ibadan">Rent</a><a href="/land-for-sale-in-ibadan">Land</a><a href="/about">About</a><a href="/contact">Contact</a></nav></div></header><main><div class="wrap">${body}</div></main><footer><div class="wrap"><p><strong>Afolux Homes</strong> — real estate agent in Ibadan, Oyo State.<br/>${esc(ADDRESS)}<br/>Phone / WhatsApp: <a href="tel:${PHONE}">${PHONE_TEXT}</a> · Email: <a href="mailto:${EMAIL}">${EMAIL}</a><br/>Hours: Mon–Fri 8 AM–6 PM, Sat 10 AM–6 PM, Sun closed · <a href="${MAP}" target="_blank" rel="noopener">Find us on Google</a></p><p><a href="/">Home</a> · <a href="/buy-property-in-ibadan">Buy property in Ibadan</a> · <a href="/rent-property-in-ibadan">Rent in Ibadan</a> · <a href="/luxury-homes-in-ibadan">Luxury homes</a> · <a href="/land-for-sale-in-ibadan">Land for sale</a> · <a href="/houses-in-ibadan-gra">Ibadan GRA houses</a> · <a href="/faq">FAQ</a> · <a href="/office">Office</a> · <a href="/sitemap.xml">Sitemap</a></p><p class="chips" aria-label="Afolux Homes on social media"><a href="https://www.facebook.com/emmanuel.tobisamuel" target="_blank" rel="noopener me" aria-label="Afolux Homes on Facebook">Facebook</a><a href="https://www.instagram.com/iama.t.s" target="_blank" rel="noopener me" aria-label="Afolux Homes on Instagram">Instagram</a><a href="https://x.com/afoluxhomes1" target="_blank" rel="noopener me" aria-label="Afolux Homes on X (Twitter)">X</a><a href="https://www.linkedin.com/in/tobi-afolayan-bb5775456" target="_blank" rel="noopener me" aria-label="Afolux Homes on LinkedIn">LinkedIn</a></p></div></footer></body></html>`;
}

function areaLinks(exclude) {
  return `<div class="chips">${AREAS.filter((a) => a.slug !== exclude).map((a) => `<a href="/area/${a.slug}">${esc(a.name)}</a>`).join("")}</div>`;
}

function listingCards(listings) {
  if (!listings.length) return "<p class=\"muted\">No live listing in this group right now. Call or WhatsApp us for current options.</p>";
  return `<div class="grid">${listings.map((l) => `<a class="card" href="/property/${encodeURIComponent(l.id)}"><img src="${esc(firstImage(l))}" alt="${esc(l.title)} in ${esc(l.area)}, Ibadan" loading="lazy" decoding="async" width="600" height="450"/><div class="b"><div class="price">${esc(l.price)}</div><div>${esc(l.title)}</div><div class="muted">${esc(l.area)}</div></div></a>`).join("")}</div>`;
}

function contactBlock() {
  return `<p><a class="btn" href="https://wa.me/${PHONE.replace("+", "")}?text=${encodeURIComponent("Hello Afolux Homes, I want to ask about a property in Ibadan.")}" target="_blank" rel="noopener">Chat on WhatsApp</a><a class="btn2" href="tel:${PHONE}">Call ${PHONE_TEXT}</a><a class="btn2" href="${MAP}" target="_blank" rel="noopener">Get directions</a></p>`;
}

async function renderHome(host) {
  const listings = await fetchListings(host);
  const body = `<h1>Real Estate and Luxury Property in Ibadan, Oyo State</h1><p class="lead">Afolux Homes is a trusted real estate agent in Ibadan. Buy, rent or sell houses, luxury homes, land and commercial property with clear prices and local guidance.</p><p>Our office is at 7 Aare Avenue, opposite Stanbic IBTC, Old Bodija, Ibadan. We serve Old Bodija, Bodija, Ikolaba GRA, Iyaganku GRA, Aerodrome GRA Phase 3, Jericho, Akobo, Apata, Oluyole, Alalubosa, Agodi, Ring Road, Challenge, Moniya and Iwo Road.</p>${contactBlock()}<h2>Latest property listings in Ibadan</h2>${listingCards(listings.slice(0, 12))}<p><a class="btn2" href="/buy-property-in-ibadan">Buy property in Ibadan</a><a class="btn2" href="/rent-property-in-ibadan">Rent property in Ibadan</a><a class="btn2" href="/luxury-homes-in-ibadan">Luxury homes in Ibadan</a><a class="btn2" href="/land-for-sale-in-ibadan">Land for sale in Ibadan</a><a class="btn2" href="/houses-in-ibadan-gra">Houses in Ibadan GRA</a></p><h2>Explore areas of Ibadan</h2>${areaLinks()}<p class="muted">Opening hours: Mon–Fri 8 AM–6 PM, Sat 10 AM–6 PM, Sun closed. Phone and WhatsApp: <a href="tel:${PHONE}">${PHONE_TEXT}</a>. CEO: Afolayan Tobi Samuel.</p>`;
  return layout({ title: "Afolux Homes | Real Estate & Luxury Property in Ibadan, Oyo State", description: "Afolux Homes is a trusted real estate agent in Ibadan, Oyo State. Buy, rent or sell luxury homes, land and commercial property. Call +234 816 548 5698.", canonical: `${SITE}/`, jsonld: [{ "@type": "WebSite", name: "Afolux Homes", url: `${SITE}/`, inLanguage: "en-NG", publisher: { "@id": `${SITE}/#organization` }, potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${SITE}/?s={search_term_string}` }, "query-input": "required name=search_term_string" } }], body });
}

async function renderProperty(host, id) {
  const listings = await fetchListings(host);
  const l = listings.find((item) => item.id === id);
  if (!l) return null;
  const url = `${SITE}/property/${encodeURIComponent(l.id)}`;
  const imgs = (l.media?.images?.length ? l.media.images.map(absolute) : [firstImage(l)]);
  const wa = `https://wa.me/${String(l.contact || PHONE).replace(/\D/g, "").replace(/^0/, "234")}?text=${encodeURIComponent(`Hello Afolux Homes, I want to ask about this property: ${l.title} (${l.area})`)}`;
  const areaInfo = AREAS.find((a) => a.match.some((m) => `${l.area} ${l.address ?? ""}`.toLowerCase().includes(m)));
  const body = `<nav aria-label="Breadcrumb" class="muted"><a href="/">Home</a> › <a href="/property/${esc(l.id)}">${esc(l.title)}</a></nav><h1>${esc(l.title)} in ${esc(l.area)}</h1><p class="price" style="font-size:24px">${esc(l.price)}</p><p class="muted">${esc(l.tag || l.type)} · ${Number(l.beds) || 0} beds · ${Number(l.baths) || 0} baths · ${esc(l.address || l.area)}, Ibadan, Oyo State</p><div class="imgs">${imgs.slice(0, 8).map((src, i) => `<img src="${esc(src)}" alt="${esc(l.title)} photo ${i + 1} - ${esc(l.area)}, Ibadan" loading="${i === 0 ? "eager" : "lazy"}" width="640" height="480"/>`).join("")}</div><p>${esc(l.description)}</p>${contactBlock()}<p><a class="btn2" href="${esc(wa)}" target="_blank" rel="noopener">Ask on WhatsApp about this property</a></p>${areaInfo ? `<h2>More in ${esc(areaInfo.name)}</h2><p class="muted">${esc(areaInfo.blurb)}</p><p><a href="/area/${areaInfo.slug}">See property in ${esc(areaInfo.name)}, Ibadan</a></p>` : ""}<p class="muted">Listing ref: ${esc(l.id)}. Prices and availability can change. Confirm details with our agent. <a href="/buy-property-in-ibadan">Buy property in Ibadan</a> · <a href="/rent-property-in-ibadan">Rent in Ibadan</a> · <a href="/luxury-homes-in-ibadan">Luxury homes</a></p>`;
  return layout({ title: `${l.title} - ${l.price} | Afolux Homes Ibadan`, description: clean(`${l.title} in ${l.area}, Ibadan. ${l.price}. ${l.description}`, 158), canonical: url, image: firstImage(l), jsonld: [listingLd(l, url), breadcrumbLd([{ name: "Home", path: "/" }, { name: l.title, path: `/property/${encodeURIComponent(l.id)}` }])], body });
}

async function renderArea(host, slug) {
  const area = AREAS.find((a) => a.slug === slug);
  if (!area) return null;
  const listings = await fetchListings(host);
  const mine = listings.filter((l) => area.match.some((m) => `${l.area} ${l.address ?? ""} ${l.title ?? ""}`.toLowerCase().includes(m)));
  const others = listings.filter((l) => !mine.includes(l)).slice(0, 6);
  const url = `${SITE}/area/${area.slug}`;
  const body = `<nav class="muted"><a href="/">Home</a> › <span>${esc(area.name)}</span></nav><h1>Property in ${esc(area.name)}, Ibadan</h1><p class="lead">${esc(area.blurb)}</p><h2>Available in ${esc(area.name)}</h2>${listingCards(mine)}${mine.length ? "" : `<p>${contactBlock()}</p>`}<h2>Other areas we serve</h2>${areaLinks(area.slug)}${others.length ? `<h2>More property in Ibadan</h2>${listingCards(others)}` : ""}<p class="muted">Looking for a house to buy or rent in ${esc(area.name)}? Call or WhatsApp Afolux Homes on ${PHONE_TEXT}. Our office is in Old Bodija, Ibadan.</p>`;
  return layout({ title: `Property in ${area.name}, Ibadan | Houses, Land & Rent | Afolux Homes`, description: clean(`Property in ${area.name}, Ibadan: houses, land and rentals from Afolux Homes. ${area.blurb}`, 158), canonical: url, jsonld: [breadcrumbLd([{ name: "Home", path: "/" }, { name: `${area.name}, Ibadan`, path: `/area/${area.slug}` }]), { "@type": "Place", name: `${area.name}, Ibadan`, sameAs: SOCIAL, address: { "@type": "PostalAddress", addressLocality: "Ibadan", addressRegion: "Oyo State", addressCountry: "NG" } }], body });
}

async function renderLanding(host, slug) {
  const land = LANDINGS.find((x) => x.slug === slug);
  if (!land) return null;
  const listings = (await fetchListings(host)).filter(land.pick);
  const url = `${SITE}/${land.slug}`;
  const body = `<nav class="muted"><a href="/">Home</a> › <span>${esc(land.h1)}</span></nav><h1>${esc(land.h1)}</h1>${land.intro.map((p) => `<p>${esc(p)}</p>`).join("")}${contactBlock()}<h2>Listings in Ibadan</h2>${listingCards(listings.slice(0, 12))}<h2>Explore Ibadan areas</h2>${areaLinks()}<p class="muted">Afolux Homes is at 7 Aare Ave, opposite Stanbic IBTC, Old Bodija, Ibadan. Open Mon–Fri 8 AM–6 PM, Sat 10 AM–6 PM. Call ${PHONE_TEXT}.</p>`;
  return layout({ title: land.title, description: land.description, canonical: url, jsonld: [breadcrumbLd([{ name: "Home", path: "/" }, { name: land.h1, path: `/${land.slug}` }]), { "@type": "CollectionPage", name: land.h1, url, description: land.description, sameAs: SOCIAL }], body });
}

async function renderStatic(host, slug) {
  const page = STATIC_PAGES[slug];
  if (!page) return null;
  const url = `${SITE}/${slug}`;
  let body = `<nav class="muted"><a href="/">Home</a> › <span>${esc(page.h1)}</span></nav><h1>${esc(page.h1)}</h1>`;
  if (slug === "faq") {
    body += FAQS.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("") + contactBlock();
  } else if (slug === "contact" || slug === "office") {
    body += `<p><strong>Address:</strong> ${esc(ADDRESS)}</p><p><strong>Phone / WhatsApp:</strong> <a href="tel:${PHONE}">${PHONE_TEXT}</a></p><p><strong>Email:</strong> <a href="mailto:${EMAIL}">${EMAIL}</a></p><p><strong>Opening hours:</strong> Monday–Friday 8 AM–6 PM, Saturday 10 AM–6 PM, Sunday closed.</p>${(page.paras || []).map((p) => `<p>${esc(p)}</p>`).join("")}${contactBlock()}<h2>Areas we serve</h2>${areaLinks()}`;
  } else {
    body += (page.paras || []).map((p) => `<p>${esc(p)}</p>`).join("") + contactBlock();
    if (slug === "about") body += `<h2>Property services</h2><p><a href="/buy-property-in-ibadan">Buy property in Ibadan</a> · <a href="/rent-property-in-ibadan">Rent property in Ibadan</a> · <a href="/land-for-sale-in-ibadan">Land for sale in Ibadan</a> · <a href="/houses-in-ibadan-gra">Houses in Ibadan GRA</a> · <a href="/faq">FAQ</a></p>`;
  }
  const jsonld = [breadcrumbLd([{ name: "Home", path: "/" }, { name: page.h1, path: `/${slug}` }]), { "@type": slug === "faq" ? "FAQPage" : slug === "contact" ? "ContactPage" : "AboutPage", name: page.h1, url, ...(slug === "faq" ? { mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) } : { description: page.description }) }];
  return layout({ title: page.title, description: page.description, canonical: url, jsonld, body });
}

async function renderBlog(host, id) {
  const posts = await fetchPosts(host);
  if (id) {
    const post = posts.find((p) => p.id === id);
    if (!post) return null;
    const url = `${SITE}/blog/${encodeURIComponent(post.id)}`;
    const body = `<nav class="muted"><a href="/">Home</a> › <a href="/blog">Blog</a> › <span>${esc(post.title)}</span></nav><h1>${esc(post.title)}</h1><p class="muted">${esc(post.date)} · Afolux Homes, Ibadan</p><p>${esc(post.description)}</p><p><a class="btn2" href="/">Read more on Afoluxhomes</a></p><h2>More guides</h2>${posts.filter((p) => p.id !== id).map((p) => `<p><a href="/blog/${encodeURIComponent(p.id)}">${esc(p.title)}</a></p>`).join("")}`;
    return layout({ title: `${post.title} | Afolux Homes Blog`, description: clean(post.description, 158), canonical: url, jsonld: [{ "@type": "BlogPosting", headline: post.title, description: post.description, url, datePublished: post.date ? new Date(post.date).toISOString() : undefined, author: { "@type": "Organization", name: "Afolux Homes", sameAs: SOCIAL }, publisher: { "@id": `${SITE}/#organization` } }, breadcrumbLd([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: post.title, path: `/blog/${encodeURIComponent(post.id)}` }])], body });
  }
  const body = `<h1>Property Guides and News from Afolux Homes, Ibadan</h1><p class="lead">Simple guides on buying, renting and selling property in Ibadan and Oyo State.</p>${posts.map((p) => `<article style="border-bottom:1px solid rgba(255,255,255,.08);padding:12px 0"><h2 style="margin:4px 0"><a href="/blog/${encodeURIComponent(p.id)}">${esc(p.title)}</a></h2><p class="muted">${esc(p.date)}</p><p>${esc(p.description)}</p></article>`).join("")}`;
  return layout({ title: "Blog: Property Guides for Ibadan | Afolux Homes", description: "Read simple guides on buying, renting and selling property in Ibadan, Oyo State, from the Afolux Homes team.", canonical: `${SITE}/blog`, jsonld: [{ "@type": "Blog", name: "Afolux Homes Blog", url: `${SITE}/blog`, publisher: { "@id": `${SITE}/#organization` }, sameAs: SOCIAL }], body });
}

export default async function handler(req, res) {
  const host = req.headers?.host || "afoluxhomes.vercel.app";
  let path = "";
  try { path = String(req.query?.path ?? ""); } catch { path = ""; }
  if (!path) { try { const u = new URL(req.url, SITE); path = u.searchParams.get("path") || u.pathname; } catch { path = "/"; } }
  path = decodeURIComponent(path).replace(/\/+/g, "/").replace(/\/$/, "") || "/";
  const parts = path.split("/").filter(Boolean);
  let html = null;
  try {
    if (!parts.length) html = await renderHome(host);
    else if (parts[0] === "property" && parts[1]) html = await renderProperty(host, decodeURIComponent(parts[1]));
    else if (parts[0] === "area" && parts[1]) html = await renderArea(host, parts[1]);
    else if (parts[0] === "blog") html = await renderBlog(host, parts[1]);
    else if (LANDINGS.some((l) => l.slug === parts[0])) html = await renderLanding(host, parts[0]);
    else if (STATIC_PAGES[parts[0]]) html = await renderStatic(host, parts[0]);
  } catch { html = null; }
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
  if (!html) {
    res.status(404);
    return res.end(`<!doctype html><html lang="en-NG"><head><meta charset="utf-8"/><meta name="robots" content="noindex"/><title>Page not found | Afolux Homes</title></head><body style="background:#080707;color:#e7e5e4;font-family:system-ui;padding:24px"><h1>Page not found</h1><p><a style="color:#fcd34d" href="/">Go to Afolux Homes home</a></p></body></html>`);
  }
  res.status(200);
  return res.end(html);
}
