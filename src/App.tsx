import { useEffect, useRef, useState } from "react";
import { Menu, X, Phone, Mail, MapPin, Star, ChevronDown, Home, KeyRound, Tag, Users, MessageSquareQuote, ShieldCheck, TrendingUp, Clock, Globe, PlusCircle, UserPlus, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LISTING_EDITS_KEY, cn, readLocalList, readLocalMap } from "@/lib/utils";
import { PROPERTY_LISTINGS, getListingPage, type PropertyListing } from "@/data/listings";
import ListingDetail from "@/components/ListingDetail";
import ContactPage from "@/components/ContactPage";
import BlogPage from "@/components/BlogPage";
import CommunityPage from "@/components/CommunityPage";
import NewsletterSignup from "@/components/NewsletterSignup";
import ReviewsPage from "@/components/ReviewsPage";
import Reveal from "@/components/Reveal";
import CountUp from "@/components/CountUp";
import DiveHero from "@/components/DiveHero";
import { useLang, LanguageSwitcher } from "@/lib/i18n";
import AddPostForm from "@/components/AddPostForm";
import SignUpPage from "@/components/SignUpPage";
import AdminPage from "@/components/AdminPage";
import { isAdminEmail } from "@/lib/admin";
import PolicyPage from "@/components/PolicyPage";
import CookieConsent from "@/components/CookieConsent";
import Marquee from "@/components/Marquee";
import ListingBot from "@/components/ListingBot";
import { Logo, PhotoWatermark, SiteWatermark } from "@/components/Logo";
import { GOOGLE_BUSINESS_URL, OFFICE_ADDRESS } from "@/lib/companyLinks";
import { fetchSharedListings, syncLocalListingsIfAdmin, type SharedListing } from "@/lib/sharedListings";

type MenuItem = { label: string; children?: string[] };
const NAV: MenuItem[] = [
  { label: "Buy", children: ["Houses for sale","New listings","Open houses","Recently sold","Duplexes","Bungalows","Terraces","Land & plots","Commercial","Bodija","Jericho GRA","Akobo","Oluyole Estate","Alalubosa GRA"] },
  { label: "Rent", children: ["Apartments for rent","Houses for rent","Short-let stays","Rooms for rent","Under ₦1M / year","₦1M – ₦3M / year","₦3M – ₦6M / year","₦6M+ / year","Rent affordability","Tenancy agreement","Moving checklist"] },
  { label: "Sell", children: ["List your property","Request a valuation","Seller guide","Pricing your home","Photography service","Featured listings","Market reports"] },
  { label: "Agents", children: ["Find an agent","Agent directory","Partner with us","Careers","Become an agent","Agent training"] },
  { label: "Resources", children: ["Buying guide","Renting guide","Selling guide","Neighbourhood guides","Mortgage calculator","Stamp duty estimator","Market trends"] },
  { label: "Blog" },
  { label: "Community" },
  { label: "Contact", children: ["Contact us","FAQs","Report a listing","Give feedback","About Afoluxhomes","Our office"] },
];
const REGIONS = ["UAE", "London", "USA", "Abuja", "Lagos"];
const HOME_TITLE = "Afoluxhomes | Find your next home in Ibadan";
const HOME_DESCRIPTION = "Afoluxhomes — verified property listings, honest pricing and local agents in Ibadan, Oyo State, Nigeria. Buy, rent, sell or invest with confidence.";
const HOME_OG_DESCRIPTION = "Verified listings, honest pricing and local agents who know every street in Ibadan.";
const HOME_TWITTER_DESCRIPTION = "Verified listings, honest pricing and local agents in Ibadan, Oyo State, Nigeria.";
const COMPANY_PAGE_META: Record<string, { title: string; description: string }> = {
  "Our office": {
    title: "Our office in Ibadan | Afoluxhomes",
    description: "Visit Afoluxhomes at 7 Aare Avenue, opposite Stanbic IBTC, Old Bodija, Ibadan. See opening hours, directions, phone, WhatsApp and email.",
  },
  "Careers at Afoluxhomes": {
    title: "Careers | Afoluxhomes",
    description: "Work at Afoluxhomes in Ibadan. See the roles we hire for, what we offer and how to apply. Send your CV to afoluxhomes@gmail.com.",
  },
  "Frequently asked questions": {
    title: "Frequently asked questions | Afoluxhomes",
    description: "Answers about buying, renting, selling and listing property with Afoluxhomes in Ibadan, plus our office address and opening hours.",
  },
};
function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}
// Week number in UTC, starting on Monday. Every visitor sees the same featured set in a week.
function currentWeekNumber(now = Date.now()) {
  const days = Math.floor(now / 86_400_000);
  return Math.floor((days + 3) / 7);
}
const FALLBACK_AREAS = ["Bodija", "Jericho GRA", "Akobo", "Oluyole Estate"];
const STATS_RAW = [
  { icon: Home, key: "listingsLive", to: 1240, suffix: "+" },
  { icon: Users, key: "happyClients", to: 3800, suffix: "+" },
  { icon: ShieldCheck, key: "verifiedTitles", to: 100, suffix: "%" },
  { icon: Clock, key: "avgSell", to: 21, suffix: "" },
];

export default function App() {
  const { t } = useLang();
  const STATS = STATS_RAW.map((s) => ({ ...s, label: t(s.key) }));
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [detail, setDetail] = useState<string | null>(null);
  const [focusListingId, setFocusListingId] = useState<string | null>(null);
  const [showReviews, setShowReviews] = useState(false);
  const [showAddPost, setShowAddPost] = useState(false);
  const [editingListing, setEditingListing] = useState<PropertyListing | null>(null);
  const [showContact, setShowContact] = useState(false);
  const [showBlog, setShowBlog] = useState(() => {
    const id = new URLSearchParams(window.location.search).get("post");
    return window.location.pathname.replace(/\/+$/, "") === "/blog" || (id !== null && id !== "");
  });
  const [showCommunity, setShowCommunity] = useState(false);
  const [contactProperty, setContactProperty] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const [showSignup, setShowSignup] = useState(() => window.location.hash.includes("access_token="));
  const [showAdmin, setShowAdmin] = useState(() => window.location.hash === "#_af7k2");
  const [adminNotice, setAdminNotice] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [policy, setPolicy] = useState<null|"privacy"|"terms"|"cookies"|"refund"|"dmca">(null);
  const openPolicy=(k:typeof policy)=>{reset();setPolicy(k);requestAnimationFrame(()=>window.scrollTo({top:0,behavior:"smooth"}))};
  const [notFound, setNotFound] = useState(() => ["/404", "/not-found"].includes(window.location.pathname));
  const [sharedListings, setSharedListings] = useState<SharedListing[]>([]);

  // The front page shows the real properties the admin listed, with their uploaded pictures.
  useEffect(() => {
    let cancelled = false;
    const loadShared = async () => {
      const listings = await fetchSharedListings();
      if (!cancelled) setSharedListings(listings);
    };
    void loadShared();
    const onChange = () => void loadShared();
    window.addEventListener("afoluxhomes:listings-changed", onChange);
    return () => {
      cancelled = true;
      window.removeEventListener("afoluxhomes:listings-changed", onChange);
    };
  }, []);

  // Push old browser-only admin listings to the shared website store once.
  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    void (async () => {
      const pushed = await syncLocalListingsIfAdmin();
      if (!cancelled && pushed > 0) {
        window.dispatchEvent(new Event("afoluxhomes:listings-changed"));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  useEffect(() => { const f = () => setScrolled(window.scrollY > 12); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  useEffect(() => {
    let active = true;
    let subscription: { unsubscribe: () => void } | undefined;
    (async () => {
      try {
        const { supabase } = await import("@/lib/supabaseClient.js");
        const { data } = await supabase.auth.getSession();
        if (active) setIsAdmin(isAdminEmail(data.session?.user?.email));
        const listener = supabase.auth.onAuthStateChange((_event, session) => {
          if (active) setIsAdmin(isAdminEmail(session?.user?.email));
        });
        subscription = listener.data.subscription;
      } catch {
        if (active) setIsAdmin(false);
      }
    })();
    return () => { active = false; subscription?.unsubscribe(); };
  }, []);
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpenMenu(null); setMobileOpen(false); } }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }, []);
  useEffect(() => {
    if (!openMenu) return;
    const closeOutside = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) setOpenMenu(null);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [openMenu]);
  useEffect(() => {
    const title = policy ? `${policy[0].toUpperCase()+policy.slice(1)} | Afoluxhomes` : notFound ? "Page not found | Afoluxhomes" : detail ? `${getListingPage(detail).title} | Afoluxhomes` : showContact ? "Contact us | Afoluxhomes" : showBlog ? "Blog | Afoluxhomes" : showCommunity ? "Community forum | Afoluxhomes" : showSignup ? "Create your account | Afoluxhomes" : showAddPost ? "List your property | Afoluxhomes" : showReviews ? "Client reviews | Afoluxhomes" : HOME_TITLE;
    const pageMeta = detail ? COMPANY_PAGE_META[getListingPage(detail).title] : undefined;
    const metaTitle = pageMeta ? pageMeta.title : title;
    document.title = metaTitle;
    setMeta("name", "description", pageMeta?.description ?? HOME_DESCRIPTION);
    setMeta("property", "og:title", pageMeta ? metaTitle : HOME_TITLE);
    setMeta("property", "og:description", pageMeta?.description ?? HOME_OG_DESCRIPTION);
    setMeta("name", "twitter:title", pageMeta ? metaTitle : HOME_TITLE);
    setMeta("name", "twitter:description", pageMeta?.description ?? HOME_TWITTER_DESCRIPTION);
  }, [policy, detail, showSignup, showAdmin, showAddPost, showContact, showBlog, showCommunity, showReviews, notFound]);

  const reset = () => { setPolicy(null); setDetail(null); setFocusListingId(null); setShowReviews(false); setShowAddPost(false); setEditingListing(null); setShowContact(false); setShowBlog(false); setShowCommunity(false); setContactProperty(null); setShowSignup(false); setShowAdmin(false); setAdminNotice(""); setNotFound(false); setOpenMenu(null); setMobileOpen(false); };
  function openDetail(label: string) { if (label === "List your property") return openAddPost(); if (label === "Contact us") return openContact(); if (label === "Blog") return openBlog(); if (label === "Community" || label === "Community forum") return openCommunity(); reset(); setDetail(label); requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" })); }
  function openListingFromBot(listing: PropertyListing) {
    const label = listing.type === "rent" ? "Houses for rent" : listing.type === "shortlet" ? "Short-let stays" : listing.type === "land" ? "Land & plots" : listing.type === "commercial" ? "Commercial" : "Houses for sale";
    reset();
    setDetail(label);
    setFocusListingId(listing.id);
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  }
  useEffect(() => {
    const listingId = new URLSearchParams(window.location.search).get("listing");
    if (!listingId) return;
    let cancelled = false;
    let found: PropertyListing | undefined;
    try {
      const local = readLocalList<PropertyListing>("afoluxhomes.properties");
      const edits = readLocalMap<PropertyListing>(LISTING_EDITS_KEY);
      const base = local.find((listing) => listing.id === listingId) ?? PROPERTY_LISTINGS.find((listing) => listing.id === listingId);
      if (base) found = edits[base.id] ? { ...base, ...edits[base.id] } : base;
    } catch {
      found = PROPERTY_LISTINGS.find((listing) => listing.id === listingId);
    }
    if (found) {
      openListingFromBot(found);
      return;
    }
    // The listing may be a shared admin listing. Load it from the website store.
    void (async () => {
      const shared = await fetchSharedListings();
      if (cancelled) return;
      const match = shared.find((listing) => listing.id === listingId);
      if (match) openListingFromBot(match);
    })();
    return () => {
      cancelled = true;
    };
    // Only open the shared listing once, on first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  function openBlog() { reset(); setShowBlog(true); requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" })); }
  function openCommunity() { reset(); setShowCommunity(true); requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" })); }
  function openAdmin(notice = "") { reset(); setAdminNotice(notice); setShowAdmin(true); requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" })); }
  function openAddPost() { if (!isAdmin) return openAdmin("Admin sign-in is required to list or edit a property."); reset(); setShowAddPost(true); requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" })); }
  function openEdit(listing: PropertyListing) { if (!isAdmin) return openAdmin("Admin sign-in is required to list or edit a property."); reset(); setEditingListing(listing); setShowAddPost(true); requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" })); }
  function openListAfterAdmin() { reset(); setShowAddPost(true); requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" })); }
  function openContact(propertyTitle?: string) { reset(); setContactProperty(propertyTitle ?? null); setShowContact(true); requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" })); }
  function openReviews() { reset(); setShowReviews(true); requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" })); }
  function openSignup() { reset(); setShowSignup(true); requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" })); }
  function goHome() { reset(); if (window.location.pathname !== "/") window.history.pushState({}, "", "/"); requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" })); }
  const activeDetail = detail ? getListingPage(detail) : undefined;
  const activeItem = NAV.find((n) => n.label === openMenu);
  // Only real listings posted by the admin are shown on the front page.
  // Up to 3 listings rotate each week; 3 or fewer shows all of them.
  const featuredListings: SharedListing[] = (() => {
    const total = sharedListings.length;
    if (total <= 3) return sharedListings;
    const count = 3;
    const start = (currentWeekNumber() * count) % total;
    return Array.from({ length: count }, (_, offset) => sharedListings[(start + offset) % total]);
  })();
  // Neighbourhood cards use only real photos uploaded with admin listings.
  const neighbourhoods = (() => {
    const seen = new Map<string, { area: string; image: string; showOverlay: boolean }>();
    for (const listing of sharedListings) {
      const area = (listing.area || "").trim();
      if (!area || seen.has(area)) continue;
      const image = listing.media?.images?.[0] ?? listing.media?.videoThumbnail ?? "";
      if (!image) continue;
      const burnedIn = listing.media?.images?.length
        ? listing.media.imagesWatermarked !== false
        : listing.media?.videoThumbnail
          ? listing.media.videoThumbnailWatermarked === true
          : false;
      seen.set(area, { area, image, showOverlay: !burnedIn });
    }
    return Array.from(seen.values());
  })();
  const featuredCards = featuredListings.map((listing) => {
    const hasSharedImages = Boolean(listing.media?.images?.length);
    const useBurnedLogo = listing.media
      ? hasSharedImages
        ? listing.media.imagesWatermarked !== false
        : listing.media.video
          ? listing.media.videoWatermarked === true
          : false
      : false;
    return {
      listing,
      id: listing.id,
      title: listing.title,
      area: listing.area,
      price: listing.price,
      beds: listing.beds,
      baths: listing.baths,
      tag: listing.tag,
      image: listing.media?.images?.[0] ?? listing.media?.videoThumbnail ?? listing.image,
      showOverlay: !useBurnedLogo,
    };
  });

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#080707] text-stone-200">
      <SiteWatermark /><CookieConsent onOpenCookies={()=>openPolicy("cookies")} />
      <header ref={headerRef} className="sticky top-0 z-50">
        {/* top strip */}
        <div className="border-b border-amber-400/15 bg-black text-stone-400">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-1.5 text-xs sm:px-6 sm:py-2 lg:px-8">
            <div className="hidden items-center gap-2 sm:flex"><Globe size={14} className="text-amber-400" /><span className="font-medium tracking-wide">{t("weServe")}</span><span className="hidden text-stone-300 sm:inline">— global reach, local expertise</span></div>
            <div className="ml-auto flex items-center gap-x-1">
              <span className="mr-1 hidden items-center gap-x-1 sm:flex">
                {REGIONS.map((r) => <button key={r} onClick={() => openDetail(r)} className="rounded-full px-2.5 py-1 font-medium text-stone-400 transition hover:bg-white/5 hover:text-amber-300">{r}</button>)}
                <span className="mx-1 hidden h-3 w-px bg-stone-700 sm:inline" />
              </span>
              <a href="tel:+2348165485698" className="hidden items-center gap-1.5 px-2 py-1 font-semibold text-amber-300 hover:text-amber-100 md:flex"><Phone size={13} /> +234 816 548 5698</a>
              <LanguageSwitcher />
              <button onClick={openSignup} className="ml-1 flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 to-amber-300 px-3 py-1.5 font-bold text-black transition hover:brightness-110 sm:py-1"><UserPlus size={12} /> {t("signUp")}</button>
            </div>
          </div>
        </div>
        {/* main bar */}
        <div className={cn("border-b border-amber-400/15 bg-[#0a0908]/95 backdrop-blur-xl transition-all duration-500", scrolled && "shadow-[0_10px_40px_rgba(0,0,0,.6)]")}>
          <div className={cn("mx-auto flex max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8 transition-all duration-500", scrolled ? "py-2" : "py-3.5")}>
            <Logo onClick={goHome} />
            <nav aria-label="Primary" className="ml-5 hidden items-center gap-0.5 lg:flex">
              {NAV.map((item) => item.children ? (
                <button key={item.label} onMouseEnter={() => setOpenMenu(item.label)} onClick={() => setOpenMenu(openMenu === item.label ? null : item.label)} aria-expanded={openMenu === item.label}
                  className={cn("group relative flex items-center gap-1 rounded-full px-3 py-2 text-[12px] font-bold uppercase tracking-[0.1em] transition xl:px-3.5 xl:text-[13px] xl:tracking-[0.14em]", openMenu === item.label ? "text-amber-300" : "text-stone-300 hover:text-amber-200")}>
                  {item.label}
                  <ChevronDown size={14} className={cn("transition-transform duration-300", openMenu === item.label && "rotate-180")} />
                  <span className={cn("absolute inset-x-3.5 -bottom-[13px] h-px bg-gradient-to-r from-transparent via-amber-400 to-transparent transition-opacity", openMenu === item.label ? "opacity-100" : "opacity-0")} />
                </button>
              ) : (
                <button key={item.label} onClick={() => openDetail(item.label)} onMouseEnter={() => setOpenMenu(null)}
                  className="rounded-full px-3 py-2 text-[12px] font-bold uppercase tracking-[0.1em] text-stone-300 transition hover:text-amber-200 xl:px-3.5 xl:text-[13px] xl:tracking-[0.14em]">
                  {item.label}
                </button>
              ))}
            </nav>
            <div className="ml-auto hidden items-center gap-2 md:flex">
              <Button variant="outline" size="sm" onClick={openReviews}><Star size={15} className="mr-1 fill-amber-400 text-amber-400" /> Reviews</Button>
              <Button size="sm" onClick={openAddPost}><PlusCircle size={15} className="mr-1" /> {t("listProperty")}</Button>
              <a href="tel:+2348165485698" className="hidden xl:block"><Button size="sm" variant="outline"><Phone size={15} className="mr-1" /> Call an agent</Button></a>
            </div>
            <button className="ml-auto rounded-full border border-amber-400/30 p-2.5 text-amber-200 transition hover:bg-white/5 lg:hidden" onClick={() => { setMobileOpen((v) => !v); setOpenMenu(null); }} aria-expanded={mobileOpen} aria-controls={mobileOpen ? "mobile-menu" : undefined} aria-label={mobileOpen ? "Close menu" : "Open menu"}>{mobileOpen ? <X size={22} /> : <Menu size={22} />}</button>
          </div>

          {/* COMPACT DROPDOWN MENU */}
          {activeItem?.children && (
            <div className="relative hidden lg:block" onMouseEnter={() => setOpenMenu(activeItem.label)}>
              <div key={activeItem.label} className="absolute left-1/2 top-0 z-50 w-[min(660px,calc(100vw-2rem))] -translate-x-1/2 animate-[slidein_.2s_ease_both] overflow-hidden rounded-2xl border border-amber-400/25 bg-[#0c0b09]/98 shadow-[0_24px_60px_rgba(0,0,0,.75)] backdrop-blur-2xl">
                <div className="pointer-events-none absolute inset-0 opacity-[0.07] bg-[radial-gradient(circle_at_20%_0%,#f5c542,transparent_45%)]" />
                <div className="relative grid grid-cols-[128px_1fr] gap-4 px-4 py-4">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-amber-500">Afoluxhomes</p>
                    <p className="mt-1 font-serif text-xl font-bold capitalize text-white">{activeItem.label}</p>
                    <p className="mt-1.5 text-[11px] leading-4 text-stone-400">Verified listings and local experts across Ibadan.</p>
                    {(activeItem.label === "Buy" || activeItem.label === "Rent" || activeItem.label === "Sell") && (
                      <button onClick={openAddPost} className="mt-3 flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-amber-300 px-2.5 py-1.5 text-[11px] font-bold text-black transition hover:brightness-110"><PlusCircle size={13} /> List a property</button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 xl:grid-cols-3">
                    {activeItem.children.map((child, idx) => (
                      <button key={child} onClick={() => openDetail(child)} style={{ animationDelay: `${idx * 18}ms` }} className="group flex items-center justify-between gap-1.5 rounded-lg px-2 py-1.5 text-left text-[12px] font-medium leading-4 text-stone-300 transition animate-[wordin_.25s_ease_both] hover:bg-amber-400/10 hover:text-amber-200">
                        {child}<ArrowUpRight size={12} className="shrink-0 text-amber-400 opacity-0 transition group-hover:opacity-100" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {mobileOpen && (
            <div id="mobile-menu" className="max-h-[62vh] overflow-y-auto overscroll-contain border-t border-amber-400/15 bg-[#0c0b09] px-3 py-2.5 lg:hidden animate-in">
              <div className="mb-2 rounded-xl border border-amber-400/20 bg-white/[0.03] p-2">
                <p className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-amber-300"><Globe size={12} /> We serve</p>
                <div className="flex flex-wrap gap-1.5">{REGIONS.map((r) => <button key={r} onClick={() => openDetail(r)} className="rounded-full border border-stone-700 px-2.5 py-0.5 text-xs text-stone-300 hover:border-amber-400 hover:text-amber-300">{r}</button>)}</div>
              </div>
              <button onClick={openSignup} className="mb-1.5 flex w-full items-center justify-center gap-1.5 rounded-full bg-stone-800 px-3 py-2 text-xs font-bold text-amber-200 ring-1 ring-amber-400/30"><UserPlus size={14} /> Sign up</button>
              <button onClick={openAddPost} className="mb-1.5 flex w-full items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-amber-300 px-3 py-2 text-xs font-bold text-black"><PlusCircle size={14} /> List a property</button>
              <a href="tel:+2348165485698" className="mb-1.5 flex w-full items-center justify-center gap-1.5 rounded-full border border-stone-700 px-3 py-2 text-xs font-semibold text-stone-200"><Phone size={14} className="text-amber-300" /> Call +234 816 548 5698</a>
              <button onClick={openReviews} className="mb-2 flex w-full items-center justify-center gap-1.5 rounded-full bg-white/[0.04] px-3 py-2 text-xs font-medium text-stone-200 ring-1 ring-white/10"><Star size={13} className="fill-amber-400 text-amber-400" /> Client reviews</button>
              {NAV.map((item) => item.children ? (
                <div key={item.label} className="border-b border-white/[0.06]">
                  <button type="button" onClick={() => setOpenMenu((c) => (c === item.label ? null : item.label))} aria-expanded={openMenu === item.label} className="flex w-full items-center justify-between rounded-md px-2 py-2 text-left text-[11px] font-bold uppercase tracking-[0.16em] text-stone-400 hover:text-amber-200">{item.label}<ChevronDown size={14} className={cn("transition-transform", openMenu === item.label && "rotate-180")} /></button>
                  {openMenu === item.label && <div className="pb-1.5 pl-1.5 animate-in">{item.children.map((child) => <button key={child} onClick={() => openDetail(child)} className="block w-full rounded-md px-2 py-1.5 text-left text-xs text-stone-300 hover:bg-amber-400/10 hover:text-amber-200">{child}</button>)}</div>}
                </div>
              ) : (
                <div key={item.label} className="border-b border-white/[0.06]">
                  <button type="button" onClick={() => openDetail(item.label)} className="flex w-full items-center justify-between rounded-md px-2 py-2 text-left text-[11px] font-bold uppercase tracking-[0.16em] text-stone-400 hover:text-amber-200">{item.label}</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </header>

      <div className="relative z-10">
      {notFound ? (
        <main className="mx-auto max-w-3xl px-4 py-28 text-center">
          <img src="/logo/afolux-logo.jpg" alt="AFOLUXHOMES logo" className="mx-auto h-28 w-28 rounded-3xl object-cover ring-1 ring-amber-400/40" />
          <p className="mt-8 text-xs font-bold uppercase tracking-[0.34em] text-amber-400">404 — Page not found</p>
          <h1 className="mt-3 font-serif text-4xl font-bold text-white">This home isn’t on our street.</h1>
          <p className="mt-3 text-stone-400">The page you’re looking for may have moved. Head back home or talk to a local expert.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3"><Button onClick={goHome}>Back to home</Button><a href="tel:+2348165485698"><Button variant="outline"><Phone size={15} className="mr-2" /> +234 816 548 5698</Button></a></div>
        </main>
      ) : policy ? <PolicyPage kind={policy} onBack={goHome} /> : showSignup ? <SignUpPage onBack={goHome} /> : showContact ? <ContactPage onBack={goHome} propertyTitle={contactProperty} /> : showBlog ? <BlogPage onBack={goHome} onOpenCommunity={openCommunity} /> : showCommunity ? <CommunityPage onBack={goHome} /> : showAdmin ? <AdminPage onBack={goHome} onOpenList={openListAfterAdmin} onAdminChange={setIsAdmin} notice={adminNotice} /> : showAddPost ? <AddPostForm key={editingListing?.id ?? "new"} onBack={goHome} editing={editingListing} /> : showReviews ? <ReviewsPage onBack={goHome} /> : activeDetail ? (
        <ListingDetail content={activeDetail} onBack={goHome} onOpenReviews={openReviews} onContact={(listing) => openContact(listing.title)} onEdit={openEdit} isAdmin={isAdmin} focusId={focusListingId} />
      ) : (
        <>
          <DiveHero />
          <section id="dive-search" aria-label={t("search")} className="border-b border-amber-400/15 bg-[#080707] px-4 py-6 sm:px-6 lg:px-8">
            <form onSubmit={(e) => { e.preventDefault(); openDetail(query.trim() || "Houses for sale"); }} className="mx-auto flex max-w-3xl items-center gap-2 rounded-full border border-amber-300/30 bg-black/60 p-2 backdrop-blur focus-within:border-amber-300/70">
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("searchPh")} aria-label={t("search")} className="w-full min-w-0 bg-transparent px-3 text-sm text-white placeholder:text-stone-300 outline-none" />
              <button type="submit" className="shrink-0 rounded-full bg-gradient-to-r from-amber-500 to-amber-300 px-5 py-2.5 text-sm font-bold text-black">{t("search")}</button>
            </form>
            <div className="mt-3 flex flex-wrap justify-center gap-2">{["Bodija", "Jericho GRA", "Akobo", "Oluyole Estate"].map((a) => <button key={a} onClick={() => openDetail(a)} className="rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-stone-200 hover:border-amber-300 hover:text-amber-200">{a}</button>)}</div>
          </section>
          <Marquee />
          <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <Reveal><p className="text-xs font-bold uppercase tracking-[0.34em] text-amber-400">{t("whatWeDo")}</p><h2 className="mt-3 max-w-2xl font-serif text-3xl font-bold leading-tight text-white sm:text-5xl">{t("fullService")}</h2></Reveal>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[{ icon: Home, label: t("buyHome"), key: "Houses for sale" }, { icon: KeyRound, label: t("rentHome"), key: "Apartments for rent" }, { icon: Tag, label: t("sellHome"), key: "List your property" }, { icon: Users, label: t("findAgent"), key: "Find an agent" }].map((c, i) => (
                <Reveal key={c.label} delay={i * 90}><button onClick={() => openDetail(c.key)} className="group flex w-full items-center justify-between gap-3 rounded-3xl border border-amber-400/15 bg-white/[0.03] p-6 text-left transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-400/50 hover:bg-amber-400/[0.06] hover:shadow-[0_24px_60px_rgba(217,164,65,.15)]">
                  <span className="flex items-center gap-3.5"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-amber-300 text-black transition group-hover:scale-110"><c.icon size={20} /></span><span className="font-semibold text-stone-100">{c.label}</span></span>
                  <ArrowUpRight size={18} className="text-stone-300 transition group-hover:text-amber-300" /></button></Reveal>
              ))}
            </div>
          </section>

          <section className="relative overflow-hidden border-y border-amber-400/15 bg-black">
            <img aria-hidden src="/logo/afolux-logo.jpg" alt="" className="pointer-events-none absolute -right-16 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full object-cover opacity-[0.07]" />
            <div className="relative mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-16 sm:px-6 lg:grid-cols-4 lg:px-8">
              {STATS.map((s, i) => (<Reveal key={s.label} delay={i * 100}><div className="flex items-center gap-3.5"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-400/10 text-amber-300"><s.icon size={20} /></span><div><p className="font-serif text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-400"><CountUp to={s.to} suffix={s.suffix} /></p><p className="text-sm text-stone-400">{s.label}</p></div></div></Reveal>))}
            </div>
          </section>

          <section id="featured" className="mx-auto max-w-7xl scroll-mt-32 px-4 py-20 sm:px-6 lg:px-8">
            <Reveal><div className="mb-10 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.34em] text-amber-400">{t("portfolio")}</p><h2 className="mt-3 font-serif text-3xl font-bold text-white sm:text-5xl">{t("featured")}</h2><p className="mt-2 text-stone-400">{t("handpicked")}</p></div>
            <button onClick={() => openDetail("New listings")} className="group inline-flex items-center gap-1 rounded-full px-2 py-2.5 text-sm font-bold text-amber-300 hover:text-amber-100">View all<ArrowUpRight size={16} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></button></div></Reveal>
            {featuredCards.length === 0 ? (
              <div className="rounded-[1.4rem] border border-dashed border-amber-400/25 bg-white/[0.03] px-6 py-12 text-center">
                <h3 className="font-serif text-2xl font-bold text-white">New properties are coming soon</h3>
                <p className="mx-auto mt-3 max-w-lg text-stone-400">No property has been listed on the website yet. Call our team or list your property and it will appear here.</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <a href="tel:+2348165485698"><Button className="bg-gradient-to-r from-amber-500 to-amber-300 text-black font-bold"><Phone size={15} className="mr-2" /> Call an agent</Button></a>
                  <Button variant="outline" onClick={openAddPost}><PlusCircle size={15} className="mr-2" /> List a property</Button>
                </div>
              </div>
            ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredCards.map((p, i) => (
                <Reveal key={p.id} delay={i * 120}><article className="group h-full overflow-hidden rounded-[1.6rem] border border-amber-400/15 bg-[#111009] transition-all duration-500 hover:-translate-y-2 hover:border-amber-400/45 hover:shadow-[0_30px_70px_rgba(0,0,0,.65)]">
                  <div className="relative h-64 cursor-pointer overflow-hidden" onClick={() => openListingFromBot(p.listing)}>
                    <img src={p.image} alt={p.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" onError={(event) => { if (!event.currentTarget.src.endsWith("/logo/afolux-logo.jpg")) event.currentTarget.src = "/logo/afolux-logo.jpg"; }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-70" />{p.showOverlay && <PhotoWatermark />}
                    <span className="absolute left-4 top-4 z-30 rounded-full bg-black/70 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-300 ring-1 ring-amber-300/40 backdrop-blur">{p.tag}</span>
                    <span className="absolute bottom-4 left-4 z-30 font-serif text-xl font-bold text-white">{p.price}</span>
                  </div>
                  <div className="p-6"><p className="mt-1 font-semibold text-stone-100">{p.title}</p><p className="mt-1.5 flex items-center gap-1 text-sm text-stone-400"><MapPin size={13} className="text-amber-400" />{p.area}</p>
                  <div className="mt-5 flex items-center gap-4 border-t border-white/[0.07] pt-4 text-sm text-stone-400"><span>{p.beds} beds</span><span className="h-3 w-px bg-stone-700" /><span>{p.baths} baths</span>
                    <button type="button" onClick={() => openListingFromBot(p.listing)} className="ml-auto inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs font-bold text-amber-300 hover:text-amber-100">View<ArrowUpRight size={13} /></button>
                  </div></div>
                </article></Reveal>
              ))}
            </div>
            )}
          </section>

          <section className="border-y border-amber-400/15 bg-white/[0.02]">
            <div className="mx-auto flex max-w-7xl flex-col items-start gap-5 px-4 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
              <Reveal><div className="flex items-start gap-3.5"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-400/10 ring-1 ring-amber-400/30"><Star size={22} className="fill-amber-400 text-amber-400" /></span><div><p className="font-serif text-xl font-bold text-white">{t("ratedTitle")}</p><p className="text-sm text-stone-400">{t("ratedSub")}</p></div></div></Reveal>
              <Reveal delay={120}><Button onClick={openReviews}><MessageSquareQuote size={16} className="mr-2" />{t("readReviews")}</Button></Reveal>
            </div>
          </section>

          <section id="areas" className="mx-auto max-w-7xl scroll-mt-32 px-4 py-20 sm:px-6 lg:px-8">
            <Reveal><p className="text-xs font-bold uppercase tracking-[0.34em] text-amber-400">{t("neighbourhoods")}</p><h2 className="mb-10 mt-3 font-serif text-3xl font-bold text-white sm:text-5xl">{t("exploreIbadan")}</h2></Reveal>
            {neighbourhoods.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {neighbourhoods.map((n, i) => (
                  <Reveal key={n.area} delay={Math.min(i, 7) * 100}><button onClick={() => openDetail(n.area)} className="group relative h-60 w-full overflow-hidden rounded-[1.6rem] border border-amber-400/15 text-left transition-all duration-500 hover:-translate-y-1.5 hover:border-amber-400/50 hover:shadow-[0_26px_60px_rgba(0,0,0,.6)]">
                    <img src={n.image} alt={`${n.area} property photo`} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" decoding="async" onError={(event) => { if (!event.currentTarget.src.endsWith("/logo/afolux-logo.jpg")) event.currentTarget.src = "/logo/afolux-logo.jpg"; }} />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />{n.showOverlay && <PhotoWatermark />}
                    <span className="absolute bottom-5 left-5 right-5 z-30 flex items-end gap-2 font-serif text-lg font-bold leading-tight text-white sm:text-xl">{n.area}<ArrowUpRight size={17} className="shrink-0 text-amber-300 opacity-0 transition group-hover:opacity-100" /></span>
                  </button></Reveal>
                ))}
              </div>
            ) : (
              <div className="rounded-[1.4rem] border border-dashed border-amber-400/25 bg-gradient-to-br from-[#111009] to-black p-5 sm:p-6">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {FALLBACK_AREAS.map((a) => (
                    <button key={a} onClick={() => openDetail(a)} className="group flex items-center justify-between gap-2 rounded-2xl border border-amber-400/15 bg-white/[0.03] px-4 py-5 text-left transition hover:border-amber-400/45 hover:bg-amber-400/[0.06]">
                      <span className="font-serif text-lg font-bold text-stone-100">{a}</span>
                      <ArrowUpRight size={17} className="shrink-0 text-amber-300 opacity-60 transition group-hover:opacity-100" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="relative overflow-hidden border-t border-amber-400/20 bg-black">
            <img aria-hidden src="/logo/afolux-logo.jpg" alt="" className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full object-cover opacity-[0.08]" />
            <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-5 px-4 py-24 text-center sm:px-6 lg:px-8">
              <Reveal><TrendingUp size={30} className="text-amber-400" /></Reveal>
              <Reveal delay={80}><h2 className="max-w-3xl font-serif text-4xl font-bold text-white sm:text-6xl">{t("readyTitle")}</h2></Reveal>
              <Reveal delay={160}><p className="max-w-xl leading-7 text-stone-400">Call, WhatsApp or visit our Old Bodija office — we’ll help you buy, rent or sell with confidence.</p></Reveal>
              <Reveal delay={240}><div className="flex flex-wrap justify-center gap-3">
                <a href="tel:+2348165485698"><Button size="lg"><Phone size={16} className="mr-2" />+234 816 548 5698</Button></a>
                <Button size="lg" variant="outline" onClick={openAddPost}><PlusCircle size={16} className="mr-2" />{t("listProperty")}</Button>
              </div></Reveal>
            </div>
          </section>
        </>
      )}
      </div>

      <footer className="relative z-10 overflow-hidden border-t border-amber-400/15 bg-black text-stone-400">
        <NewsletterSignup />
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div>
            <Logo onClick={goHome} />
            <p className="mt-4 text-sm leading-6">Nigeria’s trusted real estate partner for buying, renting and selling property.</p>
            <div className="mt-5"><p className="mb-2 flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-amber-400"><Globe size={13} /> We serve</p>
            <div className="flex flex-wrap gap-2">{REGIONS.map((r) => <button key={r} onClick={() => openDetail(r)} className="rounded-full border border-stone-700 px-2.5 py-1 text-xs transition hover:border-amber-400 hover:text-amber-300">{r}</button>)}</div></div>
          </div>
          <div><p className="mb-4 font-bold uppercase tracking-[0.18em] text-white text-sm">Explore</p><ul className="space-y-2.5 text-sm">{["Houses for sale", "Apartments for rent", "Land & plots", "Commercial"].map((l) => <li key={l}><button onClick={() => openDetail(l)} className="transition hover:text-amber-300">{l}</button></li>)}</ul></div>
          <div><p className="mb-4 font-bold uppercase tracking-[0.18em] text-white text-sm">Company</p><ul className="space-y-2.5 text-sm">{["About Afoluxhomes", "Our office", "Careers", "FAQs"].map((l) => <li key={l}><button onClick={() => openDetail(l)} className="transition hover:text-amber-300">{l}</button></li>)}
            <li><button onClick={openReviews} className="transition hover:text-amber-300">Client reviews</button></li><li><button onClick={openBlog} className="transition hover:text-amber-300">Blog</button></li><li><button onClick={openCommunity} className="transition hover:text-amber-300">Community forum</button></li><li><button onClick={openSignup} className="transition hover:text-amber-300">Sign up</button></li><li><a href="/rss.xml" className="transition hover:text-amber-300">RSS feed</a></li></ul></div>
          <div><p className="mb-4 font-bold uppercase tracking-[0.18em] text-white text-sm">Contact</p><ul className="space-y-3.5 text-sm">
            <li><a href="tel:+2348165485698" className="flex items-center gap-2 transition hover:text-amber-300"><Phone size={15} className="shrink-0 text-amber-400" />+234 816 548 5698</a></li>
            <li><a href="mailto:afoluxhomes@gmail.com" className="flex items-center gap-2 break-all transition hover:text-amber-300"><Mail size={15} className="shrink-0 text-amber-400" />afoluxhomes@gmail.com</a></li>
            <li className="flex items-start gap-2"><MapPin size={15} className="mt-0.5 shrink-0 text-amber-400" /><span>{OFFICE_ADDRESS}</span></li>
            <li><a href={GOOGLE_BUSINESS_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 underline-offset-4 transition hover:text-amber-100 hover:underline">Find us on Google <ArrowUpRight size={12} /></a></li>
          </ul></div>
        </div>
        <div className="border-t border-white/[0.06] px-4 pt-5 pb-2">
          <nav aria-label="Legal" className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-center text-xs font-semibold">
            {(["privacy", "terms", "cookies", "refund", "dmca"] as const).map((k) => (
              <button key={k} onClick={() => openPolicy(k)} className="text-stone-300 underline-offset-4 hover:text-amber-300 hover:underline">
                {k === "privacy" ? "Privacy policy" : k === "terms" ? "Terms & conditions" : k === "cookies" ? "Cookie policy" : k === "refund" ? "Refund policy" : "DMCA"}
              </button>
            ))}
            <a className="text-stone-300 underline-offset-4 hover:text-amber-300 hover:underline" href="mailto:afoluxhomes@gmail.com?subject=Unsubscribe">Unsubscribe</a>
          </nav>
          <p className="mt-3 text-center text-xs text-stone-400">Afoluxhomes, {OFFICE_ADDRESS}</p>
        </div>
        <div className="border-t border-white/[0.06] py-6 text-center text-xs text-stone-300">© {new Date().getFullYear()} Afoluxhomes. All rights reserved.<button type="button" onClick={() => openAdmin()} aria-label="Afoluxhomes" className="ml-1 inline-block h-2 w-2 cursor-default rounded-full bg-stone-700/70 align-middle hover:bg-stone-600" /></div>
      </footer>
      <ListingBot
        hidden={Boolean(policy) || showSignup || showAdmin || showAddPost || notFound}
        onOpen={openListingFromBot}
        onSeeAll={() => openDetail("New listings")}
      />
    </div>
  );
}
