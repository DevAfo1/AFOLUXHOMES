import { useState, type FormEvent } from "react";
import { ArrowLeft, Heart, MessageSquarePlus, Send, Users } from "lucide-react";
import { readLocalList, writeLocalList } from "@/lib/utils";

type Props = {
  onBack: () => void;
};

type CommunityPost = {
  id: string;
  author: string;
  role: string;
  topic: string;
  title: string;
  body: string;
  date: string;
  likes: number;
};

const STORAGE_KEY = "afoluxhomes.communityPosts";
const LIKES_KEY = "afoluxhomes.communityLikes";

const SEED_POSTS: CommunityPost[] = [
  {
    id: "seed-1",
    author: "Tunde A.",
    role: "Tenant",
    topic: "Vent",
    title: "Rent is rising faster than salaries in Ibadan",
    body: "I have lived in Bodija for six years. My landlord added 40 percent to my rent this year. My salary did not change. Many young workers like me are being pushed far from our jobs. We need clear rent rules and more affordable housing near the city centre.",
    date: "28 Dec 2026",
    likes: 34,
  },
  {
    id: "seed-2",
    author: "Mrs. Adeyemi",
    role: "Investor",
    topic: "Government",
    title: "Government must make land titles faster and safer",
    body: "I want to invest in housing, but title checks can take months. When documents are slow, honest investors stay away and buyers carry more risk. Government can create one clear digital land registry for Oyo State. It will stop double sales and bring more money into housing.",
    date: "27 Dec 2026",
    likes: 27,
  },
  {
    id: "seed-3",
    author: "Kola B.",
    role: "Client",
    topic: "Idea",
    title: "Let employers help workers pay rent monthly",
    body: "What if employers pay part of rent directly and deduct it small-small from salary? Landlords get steady money, and workers do not need to find one year of rent at once. Government can support this with simple tax relief for companies that join.",
    date: "26 Dec 2026",
    likes: 19,
  },
  {
    id: "seed-4",
    author: "Aisha M.",
    role: "Tenant",
    topic: "Vent",
    title: "Estate service charge is not clear",
    body: "We pay service charge every month, but nobody shows us how the money is spent. No borehole repair, no street lights, no security at night. Estates should post a simple account every quarter so tenants and owners can see what was paid for.",
    date: "24 Dec 2026",
    likes: 22,
  },
  {
    id: "seed-5",
    author: "Segun O.",
    role: "Investor",
    topic: "Thought",
    title: "Empty houses and homeless families can live side by side",
    body: "I drive past new estates with many empty units. At the same time, families sleep in crowded rooms. The problem is not only the number of houses. It is who can afford them. We need small starter homes and fair payment plans for ordinary workers.",
    date: "22 Dec 2026",
    likes: 31,
  },
  {
    id: "seed-6",
    author: "Ngozi E.",
    role: "Client",
    topic: "Government",
    title: "Government should publish a rent index for each area",
    body: "When I was looking for a flat, every agent gave a different price. A public rent index will help tenants know the real price in an area. It will also stop agents from using confusion to charge too much. This is a simple tool government can provide.",
    date: "20 Dec 2026",
    likes: 16,
  },
];

const ROLES = ["Client", "Tenant", "Investor", "Agent", "Developer", "Other"];
const TOPICS = ["Vent", "Thought", "Idea", "Government"];

export default function CommunityPage({ onBack }: Props) {
  const [userPosts, setUserPosts] = useState<CommunityPost[]>(() => readLocalList<CommunityPost>(STORAGE_KEY));
  const [likes, setLikes] = useState<Record<string, number>>(() => {
    try { return JSON.parse(localStorage.getItem(LIKES_KEY) || "{}") as Record<string, number>; } catch { return {}; }
  });
  const [topic, setTopic] = useState("All");
  const [error, setError] = useState("");
  const [sent, setSent] = useState("");
  const [form, setForm] = useState({ author: "", role: "Tenant", topic: "Vent", title: "", body: "" });

  const allPosts = [...userPosts, ...SEED_POSTS];
  const visible = topic === "All" ? allPosts : allPosts.filter((post) => post.topic === topic);

  function addPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSent("");
    const title = form.title.trim();
    const body = form.body.trim();
    if (title.length < 4 || body.length < 10) {
      setError("Please add a title and a message of at least 10 characters.");
      return;
    }
    const post: CommunityPost = {
      id: `local-${Date.now()}`,
      author: form.author.trim() || "Anonymous",
      role: form.role,
      topic: form.topic,
      title,
      body,
      date: new Date().toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" }),
      likes: 0,
    };
    const next = [post, ...userPosts];
    try {
      writeLocalList(STORAGE_KEY, next);
      setUserPosts(next);
      setSent("Your post is now on the community page.");
      setForm({ author: "", role: form.role, topic: form.topic, title: "", body: "" });
    } catch {
      setError("Your post could not be saved in this browser.");
    }
  }

  function likePost(post: CommunityPost) {
    const next = { ...likes, [post.id]: (likes[post.id] ?? post.likes) + 1 };
    try {
      localStorage.setItem(LIKES_KEY, JSON.stringify(next));
      setLikes(next);
    } catch {
      // The like still shows for this visit if browser storage is full.
      setLikes(next);
    }
  }

  return (
    <main className="min-h-[75vh] bg-[#080707]">
      <section className="relative overflow-hidden border-b border-amber-400/15 bg-black text-white">
        <img aria-hidden src="/logo/afolux-logo.jpg" alt="" className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full object-cover opacity-10" />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <button onClick={onBack} className="mb-6 inline-flex items-center gap-2 text-sm text-stone-300 transition hover:text-amber-300">
            <ArrowLeft size={16} /> Back to home
          </button>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-400">Afoluxhomes community</p>
          <h1 className="mt-3 max-w-3xl font-serif text-3xl font-bold sm:text-5xl">Forum for clients, investors and tenants</h1>
          <p className="mt-4 max-w-2xl leading-7 text-stone-300">
            Share your anger, thoughts and ideas about housing in Nigeria. Say what government can do better.
          </p>
          <p className="mt-3 max-w-2xl text-xs leading-5 text-stone-400">
            New posts are saved in this browser. Please keep the talk useful. Attack the problem, not the person.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[380px_1fr] lg:px-8">
        <div>
          <form onSubmit={addPost} className="rounded-2xl border border-amber-400/20 bg-[#12100c] p-5 sm:p-6">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-amber-400">
              <MessageSquarePlus size={15} /> Add your voice
            </p>
            <h2 className="mt-2 font-serif text-2xl font-bold text-white">Write a post</h2>
            <div className="mt-5 grid gap-4">
              <label className="grid gap-1.5 text-sm text-stone-300">
                Your name (optional)
                <input
                  value={form.author}
                  onChange={(event) => setForm({ ...form, author: event.target.value })}
                  maxLength={60}
                  placeholder="Anonymous"
                  className="h-10 rounded-md border border-[#3a3428] bg-[#121110] px-3 text-sm text-[#f3ead3] outline-none focus:ring-2 focus:ring-amber-500"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1.5 text-sm text-stone-300">
                  I am a
                  <select
                    value={form.role}
                    onChange={(event) => setForm({ ...form, role: event.target.value })}
                    className="h-10 rounded-md border border-[#3a3428] bg-[#121110] px-2 text-sm text-[#f3ead3] outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    {ROLES.map((role) => <option key={role}>{role}</option>)}
                  </select>
                </label>
                <label className="grid gap-1.5 text-sm text-stone-300">
                  Topic
                  <select
                    value={form.topic}
                    onChange={(event) => setForm({ ...form, topic: event.target.value })}
                    className="h-10 rounded-md border border-[#3a3428] bg-[#121110] px-2 text-sm text-[#f3ead3] outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    {TOPICS.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </label>
              </div>
              <label className="grid gap-1.5 text-sm text-stone-300">
                Headline
                <input
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  maxLength={120}
                  required
                  placeholder="What is on your mind?"
                  className="h-10 rounded-md border border-[#3a3428] bg-[#121110] px-3 text-sm text-[#f3ead3] outline-none focus:ring-2 focus:ring-amber-500"
                />
              </label>
              <label className="grid gap-1.5 text-sm text-stone-300">
                Your message
                <textarea
                  value={form.body}
                  onChange={(event) => setForm({ ...form, body: event.target.value })}
                  rows={5}
                  maxLength={1500}
                  required
                  placeholder="Share your experience, idea or what government can do."
                  className="rounded-md border border-[#3a3428] bg-[#121110] px-3 py-2 text-sm text-[#f3ead3] outline-none focus:ring-2 focus:ring-amber-500"
                />
              </label>
              {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
              {sent && <p role="status" className="text-sm font-semibold text-emerald-300">{sent}</p>}
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-amber-300 px-5 py-2.5 text-sm font-bold text-black transition hover:brightness-110"
              >
                <Send size={15} /> Post to community
              </button>
            </div>
          </form>

          <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-sm leading-6 text-stone-400">
            <p className="flex items-center gap-2 font-bold text-stone-200"><Users size={16} className="text-amber-300" /> Who is this page for?</p>
            <p className="mt-2">Clients looking for a home, investors putting money into housing, and tenants who want fair rent and clear rules. Every voice matters.</p>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            {["All", ...TOPICS].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTopic(item)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  topic === item
                    ? "bg-amber-400 text-black"
                    : "border border-white/15 text-stone-300 hover:border-amber-400/60 hover:text-amber-200"
                }`}
              >
                {item}
              </button>
            ))}
            <span className="ml-auto text-xs text-stone-500">{visible.length} posts</span>
          </div>

          <div className="mt-5 grid gap-4">
            {visible.map((post) => {
              const count = likes[post.id] ?? post.likes;
              return (
                <article key={post.id} className="rounded-2xl border border-amber-400/15 bg-[#12100c] p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-amber-400/10 px-2.5 py-1 font-bold text-amber-300 ring-1 ring-amber-400/25">{post.role}</span>
                    <span className="rounded-full border border-white/15 px-2.5 py-1 font-semibold text-stone-300">{post.topic}</span>
                    <span className="text-stone-500">{post.author} · {post.date}</span>
                  </div>
                  <h2 className="mt-3 font-serif text-xl font-bold text-white">{post.title}</h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-7 text-stone-300">{post.body}</p>
                  <button
                    type="button"
                    onClick={() => likePost(post)}
                    className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-stone-300 transition hover:border-amber-400/60 hover:text-amber-200"
                  >
                    <Heart size={14} className="text-amber-400" /> {count} agree
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
