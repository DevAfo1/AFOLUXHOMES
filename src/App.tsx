import { useEffect, useState } from "react";
import {
  Menu,
  X,
  Phone,
  Mail,
  MapPin,
  Star,
  ChevronDown,
  Building2,
  Home,
  KeyRound,
  Tag,
  Users,
  MessageSquareQuote,
  ShieldCheck,
  TrendingUp,
  Clock,
  Globe,
  PlusCircle,
  UserPlus,
  ArrowUpRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getListingPage } from "@/data/listings";
import ListingDetail from "@/components/ListingDetail";
import ReviewsPage from "@/components/ReviewsPage";
import Reveal from "@/components/Reveal";
import CountUp from "@/components/CountUp";
import Hero3D from "@/components/Hero3D";
import AddPostForm from "@/components/AddPostForm";
import SignUpPage from "@/components/SignUpPage";
import Marquee from "@/components/Marquee";

type MenuItem = { label: string; children?: string[] };

const NAV: MenuItem[] = [
  {
    label: "Buy",
    children: [
      "Houses for sale",
      "New listings",
      "Open houses",
      "Recently sold",
      "Duplexes",
      "Bungalows",
      "Terraces",
      "Land & plots",
      "Commercial",
      "Bodija",
      "Jericho GRA",
      "Akobo",
      "Oluyole Estate",
      "Alalubosa GRA",
    ],
  },
  {
    label: "Rent",
    children: [
      "Apartments for rent",
      "Houses for rent",
      "Short-let stays",
      "Rooms for rent",
      "Under ₦1M / year",
      "₦1M – ₦3M / year",
      "₦3M – ₦6M / year",
      "₦6M+ / year",
      "Rent affordability",
      "Tenancy agreement",
      "Moving checklist",
    ],
  },
  {
    label: "Sell",
    children: [
      "List your property",
      "Request a valuation",
      "Seller guide",
      "Pricing your home",
      "Photography service",
      "Featured listings",
      "Market reports",
    ],
  },
  {
    label: "Agents",
    children: [
      "Find an agent",
      "Agent directory",
      "Partner with us",
      "Careers",
      "Become an agent",
      "Agent training",
    ],
  },
  {
    label: "Resources",
    children: [
      "Buying guide",
      "Renting guide",
      "Selling guide",
      "Neighbourhood guides",
      "Mortgage calculator",
      "Stamp duty estimator",
      "Market trends",
    ],
  },
  {
    label: "Contact",
    children: [
      "Contact us",
      "FAQs",
      "Report a listing",
      "Give feedback",
      "About Afoluxhomes",
      "Our office",
    ],
  },
];

const REGIONS = ["UAE", "London", "USA", "Abuja", "Lagos"];

const FEATURED = [
  {
    id: "f1",
    title: "4-Bedroom Detached Duplex",
    area: "Jericho GRA, Ibadan",
    price: "₦95,000,000",
    beds: 4,
    baths: 4,
    image:
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=900&q=80",
    tag: "For Sale",
  },
  {
    id: "f2",
    title: "2-Bedroom Serviced Apartment",
    area: "Bodija, Ibadan",
    price: "₦2,400,000 / year",
    beds: 2,
    baths: 2,
    image:
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80",
    tag: "For Rent",
  },
  {
    id: "f3",
    title: "3-Bedroom Bungalow with Garden",
    area: "Akobo, Ibadan",
    price: "₦48,500,000",
    beds: 3,
    baths: 3,
    image:
      "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=900&q=80",
    tag: "New",
  },
];

const STATS = [
  { icon: Home, label: "Listings live", to: 1240, suffix: "+" },
  { icon: Users, label: "Happy clients", to: 3800, suffix: "+" },
  { icon: ShieldCheck, label: "Verified titles", to: 100, suffix: "%" },
  { icon: Clock, label: "Avg. days to sell", to: 21, suffix: "" },
];

export default function App() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [detail, setDetail] = useState<string | null>(null);
  const [showReviews, setShowReviews] = useState(false);
  const [showAddPost, setShowAddPost] = useState(false);
  const [showSignup, setShowSignup] = useState(() =>
    window.location.hash.includes("access_token="),
  );
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function openDetail(label: string) {
    if (label === "List your property") {
      openAddPost();
      return;
    }
    setDetail(label);
    setShowReviews(false);
    setShowAddPost(false);
    setShowSignup(false);
    setOpenMenu(null);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openAddPost() {
    setShowAddPost(true);
    setDetail(null);
    setShowReviews(false);
    setShowSignup(false);
    setOpenMenu(null);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openReviews() {
    setShowReviews(true);
    setDetail(null);
    setShowAddPost(false);
    setShowSignup(false);
    setOpenMenu(null);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openSignup() {
    setShowSignup(true);
    setDetail(null);
    setShowReviews(false);
    setShowAddPost(false);
    setOpenMenu(null);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goHome() {
    setDetail(null);
    setShowReviews(false);
    setShowAddPost(false);
    setShowSignup(false);
    setOpenMenu(null);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const activeDetail = detail ? getListingPage(detail) : undefined;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="sticky top-0 z-40">
        <div className="bg-stone-950 text-stone-300">
          <div className="mx-auto flex max-w-7xl flex-col items-center gap-1 px-4 py-2 text-xs sm:flex-row sm:justify-between sm:px-6 lg:px-8">
            <div className="flex items-center gap-2">
              <Globe size={14} className="text-amber-400" />
              <span className="font-medium tracking-wide">We serve</span>
              <span className="hidden text-stone-500 sm:inline">
                — global reach, local expertise
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              {REGIONS.map((r) => (
                <button
                  key={r}
                  onClick={() => openDetail(r)}
                  className="rounded-full px-2 py-0.5 font-medium text-stone-400 transition-colors hover:bg-stone-800 hover:text-amber-300"
                >
                  {r}
                </button>
              ))}
              <span className="hidden h-3 w-px bg-stone-700 sm:inline" />
              <button
                onClick={openSignup}
                className="flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 font-semibold text-stone-950 transition-colors hover:bg-amber-400"
              >
                <UserPlus size={12} />
                Sign up
              </button>
            </div>
          </div>
        </div>

        <div
          className={cn(
            "border-b transition-all duration-500",
            scrolled
              ? "border-stone-200 bg-stone-50/95 py-0 shadow-sm backdrop-blur"
              : "border-transparent bg-stone-50/80 py-1 backdrop-blur",
          )}
        >
          <div
            className={cn(
              "mx-auto flex max-w-7xl items-center gap-4 px-4 transition-all duration-500 sm:px-6 lg:px-8",
              scrolled ? "py-2" : "py-3",
            )}
          >
            <button
              onClick={goHome}
              className="flex items-center gap-2 transition-transform duration-300 hover:scale-105"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-stone-950 text-amber-400">
                <Building2 size={20} />
              </span>
              <span className="font-serif text-xl font-bold tracking-tight text-stone-950">
                Afolux<span className="text-amber-600">homes</span>
              </span>
            </button>

            <nav className="ml-4 hidden items-center gap-1 lg:flex">
              {NAV.map((item) => (
                <div key={item.label} className="relative">
                  <button
                    onClick={() =>
                      setOpenMenu((v) => (v === item.label ? null : item.label))
                    }
                    aria-expanded={openMenu === item.label}
                    className={cn(
                      "flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      openMenu === item.label
                        ? "bg-stone-900 text-amber-300"
                        : "text-stone-700 hover:bg-stone-200",
                    )}
                  >
                    {item.label}
                    <ChevronDown
                      size={14}
                      className={cn(
                        "transition-transform duration-200",
                        openMenu === item.label && "rotate-180",
                      )}
                    />
                  </button>

                  {openMenu === item.label && item.children && (
                    <>
                      <button
                        aria-hidden
                        tabIndex={-1}
                        onClick={() => setOpenMenu(null)}
                        className="fixed inset-0 z-40 cursor-default"
                      />
                      <div className="absolute left-0 top-full z-50 mt-1 w-72 origin-top overflow-hidden rounded-xl border border-stone-200 bg-white shadow-2xl animate-in fade-in slide-in-from-top-2 zoom-in-95 duration-200">
                        <div className="max-h-80 overflow-y-auto overscroll-contain p-2">
                          {item.children.map((child, idx) => (
                            <button
                              key={child}
                              onClick={() => openDetail(child)}
                              style={{ animationDelay: `${idx * 25}ms` }}
                              className="block w-full rounded-md px-3 py-2 text-left text-sm text-stone-700 transition-colors hover:bg-amber-50 hover:text-amber-700 animate-in fade-in slide-in-from-left-1 duration-200 fill-mode-both"
                            >
                              {child}
                            </button>
                          ))}
                        </div>
                        {(item.label === "Buy" ||
                          item.label === "Rent" ||
                          item.label === "Sell") && (
                          <div className="border-t border-stone-100 bg-amber-50/60 p-2">
                            <button
                              onClick={openAddPost}
                              className="flex w-full items-center justify-center gap-2 rounded-lg bg-stone-950 px-3 py-2 text-sm font-semibold text-amber-300 transition-transform hover:scale-105 hover:bg-stone-800"
                            >
                              <PlusCircle size={15} />
                              List a property
                            </button>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </nav>

            <div className="ml-auto hidden items-center gap-2 md:flex">
              <Button
                variant="outline"
                size="sm"
                onClick={openReviews}
                className="border-stone-300 text-stone-700 transition-transform hover:scale-105 hover:bg-stone-100"
              >
                <Star size={15} className="mr-1 fill-amber-400 text-amber-400" />
                Reviews
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={openSignup}
                className="border-stone-300 text-stone-700 transition-transform hover:scale-105 hover:bg-stone-100"
              >
                <UserPlus size={15} className="mr-1" />
                Sign up
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={openAddPost}
                className="border-stone-300 text-stone-700 transition-transform hover:scale-105 hover:bg-stone-100"
              >
                <PlusCircle size={15} className="mr-1" />
                List a property
              </Button>
              <a href="tel:+2348165485698">
                <Button
                  size="sm"
                  className="bg-stone-950 text-amber-300 transition-transform hover:scale-105 hover:bg-stone-800"
                >
                  <Phone size={15} className="mr-1" />
                  Call an agent
                </Button>
              </a>
            </div>

            <button
              className="ml-auto rounded-md p-2 text-stone-700 transition-colors hover:bg-stone-200 lg:hidden"
              onClick={() => {
                setMobileOpen((v) => !v);
                setOpenMenu(null);
              }}
              aria-expanded={mobileOpen}
              aria-controls={mobileOpen ? "mobile-menu" : undefined}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>

          {mobileOpen && (
            <div
              id="mobile-menu"
              className="max-h-[70vh] overflow-y-auto overscroll-contain border-t border-stone-200 bg-white px-4 py-3 lg:hidden animate-in fade-in slide-in-from-top-2 duration-200"
            >
              <div className="mb-3 rounded-lg bg-stone-100 p-3">
                <p className="mb-2 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-stone-700">
                  <Globe size={13} /> We serve
                </p>
                <div className="flex flex-wrap gap-2">
                  {REGIONS.map((r) => (
                    <button
                      key={r}
                      onClick={() => openDetail(r)}
                      className="rounded-full border border-stone-300 bg-white px-3 py-1 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-200"
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={openSignup}
                className="mb-2 flex w-full items-center justify-center gap-2 rounded-lg bg-stone-950 px-3 py-2.5 text-sm font-semibold text-amber-300 transition-transform hover:scale-105 hover:bg-stone-800"
              >
                <UserPlus size={16} />
                Sign up
              </button>

              <button
                onClick={openAddPost}
                className="mb-2 flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-3 py-2.5 text-sm font-semibold text-stone-950 transition-transform hover:scale-105 hover:bg-amber-400"
              >
                <PlusCircle size={16} />
                List a property
              </button>

              <button
                onClick={openReviews}
                className="mb-2 flex w-full items-center gap-2 rounded-md bg-stone-100 px-3 py-2 text-sm font-medium text-stone-700"
              >
                <Star size={15} className="fill-amber-400 text-amber-400" />
                Client reviews
              </button>
              {NAV.map((item) => (
                <div key={item.label} className="mb-1 border-b border-stone-100">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenMenu((current) =>
                        current === item.label ? null : item.label,
                      )
                    }
                    aria-expanded={openMenu === item.label}
                    aria-controls={
                      openMenu === item.label
                        ? `mobile-${item.label.toLowerCase()}`
                        : undefined
                    }
                    className="flex w-full items-center justify-between rounded-md px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-900"
                  >
                    {item.label}
                    <ChevronDown
                      size={16}
                      className={cn(
                        "transition-transform duration-200",
                        openMenu === item.label && "rotate-180",
                      )}
                    />
                  </button>
                  {openMenu === item.label && item.children && (
                    <div
                      id={`mobile-${item.label.toLowerCase()}`}
                      className="pb-2 pl-2 animate-in fade-in slide-in-from-top-1 duration-200"
                    >
                      {item.children.map((child) => (
                        <button
                          key={child}
                          onClick={() => openDetail(child)}
                          className="block w-full rounded-md px-3 py-2 text-left text-sm text-stone-700 transition-colors hover:bg-amber-50 hover:text-amber-700"
                        >
                          {child}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </header>

      {showSignup ? (
        <SignUpPage onBack={goHome} />
      ) : showAddPost ? (
        <AddPostForm onBack={goHome} />
      ) : showReviews ? (
        <ReviewsPage onBack={goHome} />
      ) : activeDetail ? (
        <ListingDetail
          content={activeDetail}
          onBack={goHome}
          onOpenReviews={openReviews}
        />
      ) : (
        <>
          <Hero3D
            query={query}
            setQuery={setQuery}
            onSearch={() => openDetail(query.trim() || "Houses for sale")}
            onArea={openDetail}
            onList={openAddPost}
          />

          <Marquee />

          <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-600">
                What we do
              </p>
              <h2 className="mt-3 max-w-2xl font-serif text-3xl font-bold leading-tight text-stone-950 sm:text-4xl">
                A full-service property house for Ibadan and beyond
              </h2>
            </Reveal>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { icon: Home, label: "Buy a home", key: "Houses for sale" },
                { icon: KeyRound, label: "Rent a home", key: "Apartments for rent" },
                { icon: Tag, label: "Sell your home", key: "List your property" },
                { icon: Users, label: "Find an agent", key: "Find an agent" },
              ].map((c, i) => (
                <Reveal key={c.label} delay={i * 90}>
                  <button
                    onClick={() => openDetail(c.key)}
                    className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-lg"
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-stone-950 text-amber-400 transition-all duration-300 group-hover:scale-110 group-hover:bg-amber-500 group-hover:text-stone-950">
                        <c.icon size={20} />
                      </span>
                      <span className="font-semibold text-stone-800">
                        {c.label}
                      </span>
                    </span>
                    <ArrowUpRight
                      size={18}
                      className="text-stone-300 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-600"
                    />
                  </button>
                </Reveal>
              ))}
            </div>
          </section>

          <section className="border-y border-stone-200 bg-stone-950">
            <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-14 sm:px-6 lg:grid-cols-4 lg:px-8">
              {STATS.map((s, i) => (
                <Reveal key={s.label} delay={i * 100}>
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-stone-800 text-amber-400">
                      <s.icon size={20} />
                    </span>
                    <div>
                      <p className="font-serif text-2xl font-bold text-white">
                        <CountUp to={s.to} suffix={s.suffix} />
                      </p>
                      <p className="text-sm text-stone-400">{s.label}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <Reveal>
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-600">
                    Portfolio
                  </p>
                  <h2 className="mt-3 font-serif text-3xl font-bold text-stone-950 sm:text-4xl">
                    Featured properties
                  </h2>
                  <p className="mt-2 text-stone-500">
                    Hand-picked homes across Ibadan
                  </p>
                </div>
                <button
                  onClick={() => openDetail("New listings")}
                  className="group inline-flex items-center gap-1 text-sm font-semibold text-stone-900 transition-colors hover:text-amber-600"
                >
                  View all
                  <ArrowUpRight
                    size={16}
                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </button>
              </div>
            </Reveal>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURED.map((p, i) => (
                <Reveal key={p.id} delay={i * 120}>
                  <article className="group h-full overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl">
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={p.image}
                        alt={p.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                      <span className="absolute left-4 top-4 rounded-full bg-stone-950/85 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-300 backdrop-blur">
                        {p.tag}
                      </span>
                      <span className="absolute bottom-4 left-4 translate-y-3 font-serif text-xl font-bold text-white opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                        {p.price}
                      </span>
                    </div>
                    <div className="p-5">
                      <p className="font-serif text-xl font-bold text-stone-950">
                        {p.price}
                      </p>
                      <p className="mt-1 font-medium text-stone-800">
                        {p.title}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-sm text-stone-500">
                        <MapPin size={13} />
                        {p.area}
                      </p>
                      <div className="mt-4 flex items-center gap-4 border-t border-stone-100 pt-4 text-sm text-stone-600">
                        <span>{p.beds} beds</span>
                        <span className="h-3 w-px bg-stone-200" />
                        <span>{p.baths} baths</span>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </section>

          <section className="border-y border-stone-200 bg-white">
            <div className="mx-auto flex max-w-7xl flex-col items-start gap-4 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
              <Reveal>
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-500">
                    <Star size={22} className="fill-amber-400 text-amber-400" />
                  </span>
                  <div>
                    <p className="font-serif text-lg font-bold text-stone-950">
                      Rated 4.8 / 5 by Ibadan clients
                    </p>
                    <p className="text-sm text-stone-500">
                      Read real reviews or share your own experience.
                    </p>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={120}>
                <Button
                  onClick={openReviews}
                  className="bg-stone-950 text-amber-300 transition-transform hover:scale-105 hover:bg-stone-800"
                >
                  <MessageSquareQuote size={16} className="mr-2" />
                  Read & write reviews
                </Button>
              </Reveal>
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-600">
                Neighbourhoods
              </p>
              <h2 className="mt-3 mb-8 font-serif text-3xl font-bold text-stone-950 sm:text-4xl">
                Explore Ibadan
              </h2>
            </Reveal>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {["Bodija", "Jericho GRA", "Akobo", "Oluyole Estate"].map(
                (a, i) => (
                  <Reveal key={a} delay={i * 100}>
                    <button
                      onClick={() => openDetail(a)}
                      className="group relative h-56 w-full overflow-hidden rounded-2xl border border-stone-200 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl"
                    >
                      <img
                        src="https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=800&q=80"
                        alt={a}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <span className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/20 to-transparent transition-opacity duration-500 group-hover:from-amber-900/85" />
                      <span className="absolute bottom-4 left-4 flex items-center gap-2 font-serif text-lg font-bold text-white">
                        {a}
                        <ArrowUpRight
                          size={16}
                          className="text-amber-300 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                        />
                      </span>
                    </button>
                  </Reveal>
                ),
              )}
            </div>
          </section>

          <section className="border-t border-stone-800 bg-stone-950">
            <div className="mx-auto flex max-w-7xl flex-col items-center gap-5 px-4 py-20 text-center sm:px-6 lg:px-8">
              <Reveal>
                <TrendingUp size={28} className="text-amber-400" />
              </Reveal>
              <Reveal delay={80}>
                <h2 className="max-w-3xl font-serif text-3xl font-bold text-white sm:text-5xl">
                  Ready to move? Talk to a local expert.
                </h2>
              </Reveal>
              <Reveal delay={160}>
                <p className="max-w-xl text-stone-400">
                  Call, WhatsApp or visit our New Bodija office — we'll help you
                  buy, rent or sell with confidence.
                </p>
              </Reveal>
              <Reveal delay={240}>
                <div className="flex flex-wrap justify-center gap-3">
                  <a href="tel:+2348165485698">
                    <Button className="bg-amber-500 text-stone-950 transition-transform hover:scale-105 hover:bg-amber-400">
                      <Phone size={16} className="mr-2" />
                      +234 816 548 5698
                    </Button>
                  </a>
                  <Button
                    variant="outline"
                    onClick={openAddPost}
                    className="border-stone-700 bg-transparent text-stone-200 transition-transform hover:scale-105 hover:bg-stone-800"
                  >
                    <PlusCircle size={16} className="mr-2" />
                    List a property
                  </Button>
                </div>
              </Reveal>
            </div>
          </section>

          <footer className="border-t border-stone-800 bg-stone-950 text-stone-400">
            <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-4 lg:px-8">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-stone-950">
                    <Building2 size={20} />
                  </span>
                  <span className="font-serif text-xl font-bold text-white">
                    Afolux<span className="text-amber-400">homes</span>
                  </span>
                </div>
                <p className="mt-3 text-sm">
                  Nigeria's trusted real estate partner for buying, renting and
                  selling property.
                </p>
                <div className="mt-4">
                  <p className="mb-2 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-amber-400">
                    <Globe size={13} /> We serve
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {REGIONS.map((r) => (
                      <button
                        key={r}
                        onClick={() => openDetail(r)}
                        className="rounded-full border border-stone-700 px-2.5 py-0.5 text-xs text-stone-400 transition-colors hover:border-amber-500 hover:text-amber-400"
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <p className="mb-3 font-semibold text-white">Explore</p>
                <ul className="space-y-2 text-sm">
                  {[
                    "Houses for sale",
                    "Apartments for rent",
                    "Land & plots",
                    "Commercial",
                  ].map((l) => (
                    <li key={l}>
                      <button
                        onClick={() => openDetail(l)}
                        className="transition-colors hover:text-amber-400"
                      >
                        {l}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="mb-3 font-semibold text-white">Company</p>
                <ul className="space-y-2 text-sm">
                  {["About Afoluxhomes", "Our office", "Careers", "FAQs"].map(
                    (l) => (
                      <li key={l}>
                        <button
                          onClick={() => openDetail(l)}
                          className="transition-colors hover:text-amber-400"
                        >
                          {l}
                        </button>
                      </li>
                    ),
                  )}
                  <li>
                    <button
                      onClick={openReviews}
                      className="transition-colors hover:text-amber-400"
                    >
                      Client reviews
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={openSignup}
                      className="transition-colors hover:text-amber-400"
                    >
                      Sign up
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <p className="mb-3 font-semibold text-white">Contact</p>
                <ul className="space-y-3 text-sm">
                  <li>
                    <a
                      href="tel:+2348165485698"
                      className="flex items-center gap-2 transition-colors hover:text-amber-400"
                    >
                      <Phone size={15} /> +234 816 548 5698
                    </a>
                  </li>
                  <li>
                    <a
                      href="mailto:afoluxhomes@gmail.com"
                      className="flex items-center gap-2 transition-colors hover:text-amber-400"
                    >
                      <Mail size={15} /> afoluxhomes@gmail.com
                    </a>
                  </li>
                  <li className="flex items-start gap-2">
                    <MapPin size={15} className="mt-0.5 shrink-0" />
                    <span>
                      No 7 Aare Avenue, opposite Stanbic IBTC, New Bodija,
                      Ibadan, Oyo State
                    </span>
                  </li>
                </ul>
              </div>
            </div>
            <div className="border-t border-stone-800 py-5 text-center text-xs text-stone-500">
              © {new Date().getFullYear()} Afoluxhomes. All rights reserved.
            </div>
          </footer>
        </>
      )}
    </div>
  );
}