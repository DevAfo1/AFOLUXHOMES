import { useState } from "react";
import { ArrowLeft, ArrowUpRight, CalendarDays, Clock, MessageSquareText } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  onBack: () => void;
  onOpenCommunity: () => void;
};

type BlogPost = {
  id: string;
  tag: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  image: string;
  body: string[];
};

const POSTS: BlogPost[] = [
  {
    id: "housing-gap",
    tag: "Housing policy",
    title: "Nigeria’s housing gap: what can government do now?",
    excerpt:
      "Many Nigerians can find land and houses. The hard part is paying for them. Here are practical steps government can take.",
    date: "28 Dec 2026",
    readTime: "4 min read",
    image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=600&q=60",
    body: [
      "Nigeria has a large housing gap. Many young workers earn a salary that cannot cover rent, let alone a mortgage. At the same time, many flats and houses stay empty because the price is too high for local families.",
      "Government can help in simple ways. First, publish clear rent and house price data for each state. Buyers and tenants can then see fair prices. Second, make land title checks faster and cheaper. Clear titles give lenders more confidence to offer home loans.",
      "Third, support long-term mortgages with fair interest rates. A worker should be able to pay for a home over 15 to 20 years without losing most of their income. Fourth, invest in roads, water and power around new estates. A house is only useful when the area around it works.",
      "At Afoluxhomes, we believe better rules and honest agents can make housing easier for every Nigerian. Share your ideas in our community forum.",
    ],
  },
  {
    id: "rent-or-buy",
    tag: "Buying guide",
    title: "Rent or buy in Ibadan? A simple guide for 2027",
    excerpt:
      "Compare rent, house price and the cost of waiting before you decide to rent a home or buy one in Ibadan.",
    date: "22 Dec 2026",
    readTime: "5 min read",
    image: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=600&q=60",
    body: [
      "Start with your monthly income. A safe rule is to keep rent at or below 30 percent of your take-home pay. If rent takes more, a house loan may put too much pressure on your family.",
      "Next, count the full cost of buying. Add the house price, legal fees, agency fees, survey and small repairs. Compare that total with the rent you would pay over the same time.",
      "Buying can make sense when you plan to stay in one place for many years and you have a steady income. Renting can make sense when your job may move or you need time to save for a down payment.",
      "Ask a local agent to show you real prices in areas you like. Do not compare a house in one area with a house in another area without checking roads, water and security.",
    ],
  },
  {
    id: "land-titles-oyo",
    tag: "Land & titles",
    title: "Land titles in Oyo State: check before you pay",
    excerpt:
      "A short checklist for land buyers in Ibadan. Verify the title, boundaries and seller before you send money.",
    date: "15 Dec 2026",
    readTime: "4 min read",
    image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=60",
    body: [
      "Land can be a strong investment in Ibadan. It can also bring long court cases when the title is not clear. Always check the title before you pay any money.",
      "Ask the seller for the survey plan and the title documents. Visit the land with a surveyor. Check that the land is not marked for a road, a school or a public project.",
      "Speak to people who live near the land. Ask about flooding, security and who owns the land next door. Then confirm the documents at the right government office.",
      "Keep receipts and a written agreement. Pay through a bank transfer so you have a clear record. A careful check today can save you years of trouble.",
    ],
  },
  {
    id: "rent-rules",
    tag: "Tenants",
    title: "Why tenants are asking for clearer rent rules",
    excerpt:
      "Rent advances, service charges and sudden increases are common concerns. Clear rules can protect both tenants and landlords.",
    date: "8 Dec 2026",
    readTime: "3 min read",
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=60",
    body: [
      "Many tenants in Nigeria pay one or two years of rent before they move in. This is hard for young workers who do not have a large savings balance.",
      "A clear tenancy agreement helps. It should state the rent, the advance period, the service charge, the notice period and who pays for repairs. Both sides should sign it and keep a copy.",
      "Government can also help by supporting monthly rent options and faster ways to settle rent disputes. When the rules are clear, good tenants stay longer and landlords lose less money on empty homes.",
      "Tell us what you think in the Afoluxhomes community forum. Your experience can help other tenants and landlords.",
    ],
  },
  {
    id: "afolux-update",
    tag: "Afoluxhomes update",
    title: "Afoluxhomes update: verified listings and new guides",
    excerpt:
      "We have made the site easier to use. You can now edit listings, pick any currency and contact us on WhatsApp.",
    date: "1 Dec 2026",
    readTime: "2 min read",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=60",
    body: [
      "Our goal is simple. We want every property search in Ibadan to feel clear and honest. This month we added new tools to the Afoluxhomes website.",
      "Each listed property now has an Edit button, a WhatsApp button and a link to our contact page. The listing form now lets you pick any currency before you enter the price.",
      "We also added this blog and a community forum. Use them to learn about housing, share your experience and tell government what can work better for Nigerian families.",
      "Do you want updates by email? Join the Afoluxhomes newsletter at the bottom of this page.",
    ],
  },
];

export default function BlogPage({ onBack, onOpenCommunity }: Props) {
  const [active, setActive] = useState<BlogPost | null>(null);
  const [tag, setTag] = useState("All");
  const tags = ["All", ...Array.from(new Set(POSTS.map((post) => post.tag)))];
  const visible = tag === "All" ? POSTS : POSTS.filter((post) => post.tag === tag);

  return (
    <main className="min-h-[75vh] bg-[#080707]">
      <section className="relative overflow-hidden border-b border-amber-400/15 bg-black text-white">
        <img aria-hidden src="/logo/afolux-logo.jpg" alt="" className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full object-cover opacity-10" />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <button onClick={onBack} className="mb-6 inline-flex items-center gap-2 text-sm text-stone-300 transition hover:text-amber-300">
            <ArrowLeft size={16} /> Back to home
          </button>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-400">Afoluxhomes blog</p>
          <h1 className="mt-3 max-w-3xl font-serif text-3xl font-bold sm:text-5xl">Housing news, guides and company updates</h1>
          <p className="mt-4 max-w-2xl leading-7 text-stone-300">
            Read about the housing situation in Nigeria, buying and renting in Ibadan, and news from Afoluxhomes.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap gap-2">
          {tags.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTag(item)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                tag === item
                  ? "bg-amber-400 text-black"
                  : "border border-white/15 text-stone-300 hover:border-amber-400/60 hover:text-amber-200"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((post) => (
            <article key={post.id} className="flex h-full flex-col overflow-hidden rounded-2xl border border-amber-400/15 bg-[#12100c]">
              <img src={post.image} alt={post.title} className="h-44 w-full object-cover" loading="lazy" />
              <div className="flex flex-1 flex-col p-5">
                <span className="w-fit rounded-full bg-amber-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-300 ring-1 ring-amber-400/25">
                  {post.tag}
                </span>
                <h2 className="mt-3 font-serif text-xl font-bold leading-snug text-white">{post.title}</h2>
                <p className="mt-2 text-sm leading-6 text-stone-400">{post.excerpt}</p>
                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
                  <span className="flex items-center gap-1"><CalendarDays size={12} /> {post.date}</span>
                  <span className="flex items-center gap-1"><Clock size={12} /> {post.readTime}</span>
                </div>
                <button
                  type="button"
                  onClick={() => { setActive(post); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                  className="mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-bold text-amber-300 transition hover:text-amber-100"
                >
                  Read article <ArrowUpRight size={15} />
                </button>
              </div>
            </article>
          ))}
        </div>

        {active && (
          <article className="mt-10 rounded-2xl border border-amber-400/20 bg-[#12100c] p-6 sm:p-9">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-full bg-amber-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-300 ring-1 ring-amber-400/25">
                {active.tag}
              </span>
              <button type="button" onClick={() => setActive(null)} className="text-xs font-semibold text-stone-400 hover:text-amber-300">
                Close article
              </button>
            </div>
            <h2 className="mt-4 font-serif text-2xl font-bold text-white sm:text-4xl">{active.title}</h2>
            <p className="mt-2 text-xs text-stone-500">{active.date} · {active.readTime}</p>
            <img src={active.image} alt={active.title} className="mt-5 h-56 w-full rounded-xl object-cover sm:h-72" />
            <div className="mt-5 grid gap-4 text-sm leading-7 text-stone-300 sm:text-base">
              {active.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <Button onClick={() => { setActive(null); window.scrollTo({ top: 0, behavior: "smooth" }); }} variant="outline" className="mt-6">
              Back to all articles
            </Button>
          </article>
        )}

        <div className="mt-12 rounded-2xl border border-amber-400/20 bg-gradient-to-r from-amber-400/[0.08] to-transparent p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-amber-400">
              <MessageSquareText size={14} /> Community forum
            </p>
            <h2 className="mt-2 font-serif text-2xl font-bold text-white">Have a view on housing in Nigeria?</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-stone-400">
              Clients, investors and tenants can share their thoughts and ideas on the community page.
            </p>
          </div>
          <Button onClick={onOpenCommunity} className="mt-4 sm:mt-0">Open community forum</Button>
        </div>
      </section>
    </main>
  );
}
