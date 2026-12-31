// Shared content for the server-rendered pages. Business facts only.

export const AREAS = [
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

export const FAQS = [
  { q: "Where is Afolux Homes located?", a: "Afolux Homes is at 7 Aare Ave, opposite Stanbic IBTC, Old Bodija, Ibadan 234110, Oyo State, Nigeria. We are the office opposite Stanbic IBTC in Old Bodija, Ibadan." },
  { q: "What are Afolux Homes opening hours?", a: "The office is open Monday to Friday from 8 AM to 6 PM, and Saturday from 10 AM to 6 PM. The office is closed on Sunday. You can also send a WhatsApp message at any time." },
  { q: "How do I book a property inspection in Ibadan?", a: "Call or WhatsApp Afolux Homes on +234 816 548 5698. Tell us the property you like. Our agent will plan a safe visit with you." },
  { q: "Which areas of Ibadan does Afolux Homes serve?", a: "We serve Old Bodija, Bodija, Ikolaba GRA, Iyaganku GRA, Aerodrome GRA Phase 3, Jericho, Akobo, Apata, Oluyole, Alalubosa, Agodi, Ring Road, Challenge, Moniya, Iwo Road and other parts of Ibadan and Oyo State." },
  { q: "Do you help buyers check land titles in Oyo State?", a: "Yes. We advise every buyer to check the title documents and survey before paying any money. Our team can guide you on the checks to make before you buy land or a house in Ibadan." },
  { q: "How do I list my property with Afolux Homes?", a: "Contact our team on +234 816 548 5698 or email afoluxhomes@gmail.com. Share the property details, pictures and your price. We will guide you on the next steps." },
];

export const LANDINGS = [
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

export const STATIC_PAGES = {
  about: { title: "About Afolux Homes | Real Estate Agent in Ibadan", h1: "About Afolux Homes", description: "Learn about Afolux Homes, a real estate agent in Ibadan, Oyo State, led by CEO Afolayan Tobi Samuel.", paras: ["Afolux Homes is a real estate agent in Ibadan, Oyo State, Nigeria. Our office is at 7 Aare Avenue, opposite Stanbic IBTC, Old Bodija, Ibadan. Afolayan Tobi Samuel is the Chief Executive Officer.", "We help people buy, rent and sell houses, luxury homes, land and commercial property. We focus on verified listings, honest pricing and local knowledge of Ibadan streets.", "Buying or renting a home should be clear and safe. Our team guides you from the first call to the key handover."] },
  contact: { title: "Contact Afolux Homes Ibadan | Phone, WhatsApp, Office", h1: "Contact Afolux Homes", description: "Reach Afolux Homes in Old Bodija, Ibadan. Call or WhatsApp +234 816 548 5698, email afoluxhomes@gmail.com or visit our office.", paras: [] },
  faq: { title: "Frequently Asked Questions | Afolux Homes Ibadan", h1: "Frequently Asked Questions", description: "Answers about buying, renting, selling and inspecting property with Afolux Homes in Ibadan, Oyo State.", paras: [] },
  careers: { title: "Careers at Afolux Homes Ibadan", h1: "Careers at Afolux Homes", description: "Work with Afolux Homes in Ibadan. Send your CV and details to afoluxhomes@gmail.com.", paras: ["Afolux Homes is growing in Ibadan and Oyo State. We welcome hardworking people who know property and care about clients.", "To apply, send your CV and a short note about yourself to afoluxhomes@gmail.com. Tell us which role interests you, for example sales agent, property manager or marketing support."] },
  office: { title: "Our Office in Old Bodija, Ibadan | Afolux Homes", h1: "Visit Our Office in Ibadan", description: "Visit Afolux Homes at 7 Aare Ave, opposite Stanbic IBTC, Old Bodija, Ibadan 234110. Open Mon-Fri 8 AM-6 PM and Sat 10 AM-6 PM.", paras: ["Our office is easy to find on Aare Avenue, directly opposite Stanbic IBTC in Old Bodija, Ibadan. You can meet an agent here to discuss buying, renting or selling property.", "Walk-in visitors are welcome during opening hours. Call or WhatsApp ahead if you want to see a specific property on the same day."] },
};
