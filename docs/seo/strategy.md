# AfoLuxHomes SEO Strategy

Date: 31 December 2026. Scope: https://afoluxhomes.vercel.app/ and DevAfo1/AFOLUXHOMES only.

Business facts used: AfoLuxHomes, 7 Aare Ave, opposite Stanbic IBTC, Old Bodija, Ibadan 234110, Oyo State. Phone +234 816 548 5698. Email afoluxhomes@gmail.com. Hours Mon–Fri 8–18, Sat 10–18, Sun closed. CEO Afolayan Tobi Samuel. Google Business Profile place id ChIJQSOKwbrtORARHKhcvmbdWAI. No testimonials, certifications, awards, statistics or availability are invented. There are no real testimonials yet, so none are published.

No search volume or difficulty numbers are given because no keyword tool data was available. Priority uses intent and business value only.

## 1. Keyword plan (intent clusters, not hundreds of pages)

| Cluster | Example searches | Intent | Page that targets it | Priority |
|---|---|---|---|---|
| Local buy | houses for sale in Ibadan, buy property in Ibadan | Commercial | /buy-property-in-ibadan | High |
| Local rent | houses for rent in Ibadan, flats to let Ibadan | Commercial | /rent-property-in-ibadan | High |
| Land | land for sale in Ibadan, plots in Aerodrome GRA | Commercial | /land-for-sale-in-ibadan | High |
| Luxury | luxury homes in Ibadan, duplex in Ikolaba GRA | Commercial | /luxury-homes-in-ibadan | High |
| GRA houses | houses in Ibadan GRA, Iyaganku GRA house | Commercial | /houses-in-ibadan-gra | Medium |
| Area pages | property in Old Bodija, Ikolaba GRA, Jericho, Akobo, New Bodija, Samonda | Local commercial | /area/:slug (18 pages) | High |
| Agent / company | real estate agent in Ibadan, real estate company in Ibadan | Commercial / trust | /, /about, /contact, /office | High |
| Property management | property management in Ibadan, manage my property from abroad | Commercial | /property-management | High |
| Development | property developer in Ibadan, build a house in Ibadan | Commercial | /property-development | Medium |
| Valuation | property valuation in Ibadan, house appraisal Ibadan | Commercial | /property-valuation | Medium |
| Consulting | real estate consultant in Ibadan | Commercial | /real-estate-consulting | Medium |
| Diaspora | buy property in Nigeria from UK/USA/Canada, diaspora property investment Ibadan | Commercial / research | /diaspora-property-investment + /uk, /usa, /canada | High |
| Education | how to buy land in Ibadan, how to verify land documents in Nigeria, what is a Certificate of Occupancy | Informational | /property-buying-guide, /property-verification-guide, /blog/*, /faq | High |
| Inspection | book property inspection Ibadan | Transactional | /book-property-inspection | High |
| Living / working | careers at Afolux Homes, office in Old Bodija | Navigational | /careers, /office | Low |

Next content articles (not yet written, write only when fact-checked): best areas to invest in Ibadan, how to avoid property scams in Nigeria, how to calculate rental yield in Nigeria, property management for Nigerians abroad, what to check during a property inspection.

## 2. Audience personas (to validate later with real enquiries and analytics)

These are hypotheses based on the brief. Validate with Search Console queries, GA4 data and real WhatsApp/phone enquiries.

| Persona | Where | Main goal | Main worry | What the site should show | First page |
|---|---|---|---|---|---|
| Diaspora investor in the UK | London, Manchester, Birmingham, Leeds, Glasgow | Rental income, family home, plan to return | Fraud, remote payment, poor management | Video inspection, lawyer-led title checks, Naira prices, WhatsApp support from Ibadan | /diaspora-property-investment/uk |
| Diaspora investor in the USA | Houston, Atlanta, New York, Maryland, Dallas, Chicago | Long-term wealth, family home, land | Distance, trust, documents | Clear steps, video calls, written terms, no fake US office | /diaspora-property-investment/usa |
| Diaspora investor in Canada | Toronto, Ottawa, Calgary, Edmonton, Winnipeg, Vancouver | Relocation, family housing, long-term plan | Documentation, reliable local contact | Same-day WhatsApp contact, title checks, reports | /diaspora-property-investment/canada |
| High-value Ibadan buyer | Ibadan and Nigeria | Privacy, good address, quality | Noise, security, poor work | GRA pages, real photos, inspection booking | /luxury-homes-in-ibadan, /houses-in-ibadan-gra |
| First-time buyer | Ibadan and Oyo State | Affordable home or plot | Cost, papers, fraud | Step-by-step guide, land page, FAQ | /property-buying-guide, /land-for-sale-in-ibadan |
| Owner living abroad | UK, USA, Canada, Europe | Protect the property, collect rent | Bad tenants, no reports | Management page, inspection page, contact | /property-management |
| Local tenant or business | Ibadan | Shop, office, flat | Hidden fees | Plain rent listing, WhatsApp button | /rent-property-in-ibadan |

Triggers for an enquiry: clear price, photos, a visible phone/WhatsApp button, proof of title checks, an easy inspection booking.
Blockers: no price, unclear documents, no local contact, pressure to pay fast.

## 3. Site architecture (live URLs)

- `/` home (static HTML content + SPA features)
- `/about`, `/contact`, `/office`, `/careers`, `/faq`
- `/buy-property-in-ibadan`, `/rent-property-in-ibadan`, `/luxury-homes-in-ibadan`, `/land-for-sale-in-ibadan`, `/houses-in-ibadan-gra`
- `/area/:slug` (18 areas: Old Bodija, Bodija, Ikolaba GRA, Iyaganku GRA, Aerodrome GRA Phase 3, Jericho, Akobo, Apata, Oluyole, Alalubosa GRA, Agodi, Ring Road, Challenge, Moniya, Iwo Road, New Bodija, Kolapo Ishola GRA, Samonda)
- `/property/:id` (live listing pages, never invented)
- `/property-management`, `/property-development`, `/property-valuation`, `/real-estate-consulting`
- `/book-property-inspection`
- `/property-buying-guide`, `/property-verification-guide`
- `/diaspora-property-investment`, `/diaspora-property-investment/uk`, `/usa`, `/canada`
- `/blog`, `/blog/:slug`
- `/privacy-policy`, `/terms-and-conditions`
- `/sitemap.xml`, `/robots.txt`, `/rss.xml`
- 301 redirects: `/properties/*` and `/locations/:slug` to the live pages above

Rule: no thin or duplicate pages. Each area page has its own text, listings and links. Each service page has its own scope and FAQ.

## 4. Internal linking

- Header: Home, Buy, Rent, Land, Services, Diaspora, About, Contact.
- Footer on every SSR page: contact details, social links, services, guides, diaspora country pages, legal pages.
- Area pages link to all other areas, the buy/land/verification/inspection pages and matching listings.
- Landing pages link to areas, guides and services.
- Property pages link to their matching area page, buy/rent/luxury pages and inspection booking.
- Home HTML links to every area, landing, service, guide and legal page.
- Next step: add a short "related services" block on each listing and blog post as content grows.

## 5. Local SEO (needs owner access)

- Keep name, address, phone, hours and website identical on Google Business Profile and the site.
- Add real photos and posts to the Google Business Profile (owner sign-in).
- Ask real customers for honest reviews after a completed deal. Never buy reviews.
- Check that Nigerian business directories show the same details.
- Do not add country offices abroad.

## 6. AI search (AEO/GEO)

Clear question headings, short direct answers, FAQ blocks with visible text and matching FAQPage schema, real prices and real listing facts. No llms.txt tricks, no invented citations, no claim of appearing in AI answers.

## 7. Analytics and conversion tracking (needs owner access)

- Google Analytics 4: create a property and give the measurement ID. Then add the tag and track `whatsapp_click`, `phone_click`, `inspection_enquiry` and `property_view`.
- Microsoft Clarity: create a project and give the ID.
- Google Search Console: verify the domain, submit `/sitemap.xml`, review the Pages and Queries reports.
- Bing Webmaster Tools: verify (the site auth file and msvalidate meta already exist), submit `/sitemap.xml`.
- Google Business Profile: complete profile, photos, posts and review requests.
- IndexNow: key file `afoluxhomes-seo-indexnow-2026` is live; ping after each new listing or page.

## 8. 90-day plan

Days 1–7: audit (done), technical fixes (done), owner verifies GSC, Bing and GA4/Clarity, submit sitemap.
Days 8–21: add analytics with the real IDs, add event tracking, correct the listing price typo, add real social links to the SPA footer, publish 1–2 fact-checked guides.
Days 22–35: add real photos to recent listings, ask real clients for reviews on Google, add GBP posts, add internal links from blog posts to service pages.
Days 36–60: publish 2–4 more guides from the content list, short neighbourhood videos, start genuine local citations and digital PR, add property case notes with real results only.
Days 61–90: review Search Console queries, improve pages with impressions but no clicks, review WhatsApp/phone enquiry sources, update the plan. Ranking depends on backlinks, competition and time. No ranking is promised.

## 9. Access or information still needed from the owner

1. Google Search Console and Bing Webmaster Tools sign-in to verify and submit the sitemap.
2. Google Analytics 4 measurement ID and Microsoft Clarity project ID.
3. Google Business Profile access to update photos, posts and handle real reviews.
4. Real testimonials with client permission; none are published now.
5. Correct price text for listing local-1798643527489 (`₦240,00,000` should be checked; its JSON-LD price is left out until the price is clear).
6. Decision on adding the 4 social links to the SPA home footer (App.tsx is minified; separate small change).
