# AfoLuxHomes SEO Audit — 31 December 2026

Scope: https://afoluxhomes.vercel.app/ and the GitHub repo DevAfo1/AFOLUXHOMES (branch main).
AERIS Sky Homes was not touched.

## How the checks were done

Live HTTPS requests with curl (normal browser user agent, Googlebot, Bingbot, facebookexternalhit, WhatsApp, Applebot, Google-InspectionTool), saved HTML inspection, JSON-LD parsing, timing and byte size checks, GitHub source review, and a mobile-width check in a browser at 390px. No paid keyword tools or Search Console data were available, so no search volumes are claimed.

## Findings

| # | Finding | Evidence | Why it matters | Severity | Status |
|---|---------|----------|----------------|----------|--------|
| 1 | The home page `/` was a 6 KB SPA shell for every user agent, including Googlebot and social bots | curl with Googlebot, Bingbot, facebookexternalhit, WhatsApp and Applebot all returned 6,098 bytes with 0 images, 0 H2 and 1 link. Bot rewrite works on other paths (/some-random-path gave the SSR 404 page), but Vercel serves the static index.html at `/` before rewrites | Bots and link previews got almost no home content | Critical | Fixed: real home content now sits inside `#root` in index.html; React replaces it on load |
| 2 | Structured-data price bug on one listing | Listing local-1798643527489 has price text `₦240,00,000`. Old parser removed non-digits and published `"price": "24000000"` (₦24,000,000), which is wrong | Wrong price in search rich results | High | Fixed: price is only published when digit grouping is valid; owner should correct the listing price text `₦240,00,000` to `₦240,000,000` |
| 3 | Listing JSON-LD used office coordinates for every property | Every RealEstateListing had geo 7.4231701, 3.9119007 (the office), and listing data has no per-listing coordinates | Wrong location signal | Medium | Fixed: bogus geo removed; address kept |
| 4 | Missing key pages from the owner brief returned 404 | `/property-management`, `/property-development`, `/property-valuation`, `/real-estate-consulting`, `/book-property-inspection`, `/property-buying-guide`, `/property-verification-guide`, `/diaspora-property-investment`, `/privacy-policy`, `/terms-and-conditions` all returned 404 | Lost search demand and trust pages | High | Fixed: 13 new server-rendered pages added with unique meta, breadcrumbs and schema |
| 5 | Three Ibadan areas named in the brief had no page | `/area/new-bodija`, `/area/kolapo-ishola-gra`, `/area/samonda` returned 404 | Missed location searches | Medium | Fixed: 3 new area pages added (18 areas total) |
| 6 | Sitemap was stale by one listing | Live `/api/listings` returned 6 listings; `/sitemap.xml` listed 5 (cache 600 s) and no new pages | New listings and pages take longer to be found | Medium | Fixed: sitemap now includes the 13 new pages and 3 new areas; cache reduced to 300 s |
| 7 | Old top-level URL patterns in the brief returned 404 | `/properties/for-sale`, `/properties/for-rent`, `/properties/luxury-homes`, `/properties/land-for-sale`, `/locations/ibadan` returned 404 | Broken external links waste authority | Low | Fixed: 301 redirects to the live landing/area pages |
| 8 | No analytics or behaviour tool on the site | No gtag, GTM or Clarity code in index.html, api source or App.tsx | Cannot measure organic traffic or enquiries | High (needs owner) | Blocked: needs GA4 and Clarity account IDs |
| 9 | No Search Console or Bing Webmaster data connected | Bing site auth file and msvalidate meta exist; no sitemap submission or query data available to the agent | Cannot confirm indexing or see queries | High (needs owner) | Blocked: needs owner sign-in |
| 10 | Large JavaScript bundle and CSS | `/assets/index-Z5J3_jiU.js` 766 KB (raw), CSS 59 KB; hero image 60 KB; logo JPG 72 KB | Slower first load on mobile networks | Medium | Not changed this turn (React app refactor risk). Images are light; fonts are local woff2 files |
| 11 | Home SPA footer has no social links | SSR pages have 4 social links; SPA footer only has "Find us on Google" | Small entity/social signal gap | Low | Not changed this turn (App.tsx is minified) |
| 12 | 404 for normal users is plain text "NOT_FOUND" | `/nonexistent-xyz` returns 404 text/plain 79 bytes; bots get the branded noindex HTML 404 | No link back for lost visitors | Low | Not changed (status code and noindex are correct for bots) |

## What was already in place (checked and kept)

- `robots.txt` allows crawlers, blocks `/api/*`, lists the sitemap. HTTP 200.
- `/sitemap.xml` HTTP 200, `application/xml`, 54 URLs after this change.
- `/rss.xml` HTTP 200.
- Canonical host `https://afoluxhomes.vercel.app`, no trailing slashes; canonical tags on all SSR pages.
- Unique title, meta description, H1 and OG/Twitter tags on home, about, contact, faq, office, careers, blog, blog posts, 18 area pages, 5 landing pages, properties and 13 new pages.
- RealEstateAgent JSON-LD with 5 sameAs links, phone, email, address, hours, areaServed and founder on every SSR page and on home; WebSite + SearchAction; BreadcrumbList; FAQPage; Place; CollectionPage; BlogPosting; Service; RealEstateListing + Offer.
- HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, CSP and Permissions-Policy headers; Brotli compression.
- Phone layout at 390px on SSR pages had no sideways scroll; WhatsApp, phone and admin features unchanged.

## Checks after deploy

See the final report for the post-deploy live checks.
