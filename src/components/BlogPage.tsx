import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, CalendarDays, Clock, MessageSquareText, Rss } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BLOG_POSTS as POSTS, type BlogPost } from "@/data/blogPosts";

type Props = {
  onBack: () => void;
  onOpenCommunity: () => void;
};

function NewsWall() {
  const holder = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = holder.current;
    if (!box) return;
    if (!box.querySelector("rssapp-wall")) {
      const wall = document.createElement("rssapp-wall");
      wall.setAttribute("id", "t6hnBFJd0gO9L67j");
      box.appendChild(wall);
    }
    if (!document.querySelector('script[src="https://widget.rss.app/v1/wall.js"]')) {
      const script = document.createElement("script");
      script.src = "https://widget.rss.app/v1/wall.js";
      script.type = "text/javascript";
      script.async = true;
      box.appendChild(script);
    }
  }, []);
  return <div ref={holder} className="mt-6 min-h-[320px]" />;
}

export default function BlogPage({ onBack, onOpenCommunity }: Props) {
  const [active, setActive] = useState<BlogPost | null>(() => {
    const id = new URLSearchParams(window.location.search).get("post");
    return POSTS.find((post) => post.id === id) ?? null;
  });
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
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a href="/rss.xml" className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/10 px-4 py-2 text-sm font-bold text-amber-200 transition hover:bg-amber-400 hover:text-black">
              <Rss size={15} /> Subscribe by RSS
            </a>
            <p className="text-xs leading-5 text-stone-400">RSS is a free way to get our new posts in a reader app. No email needed.</p>
          </div>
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

        <section className="mt-12 rounded-2xl border border-amber-400/20 bg-[#0c0b09] p-5 sm:p-7">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-400">Nigeria housing news</p>
          <h2 className="mt-2 font-serif text-2xl font-bold text-white">Real estate news from across Nigeria</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-stone-400">Fresh stories about land, rent, mortgages and new estates, updated all day.</p>
          <NewsWall />
        </section>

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
