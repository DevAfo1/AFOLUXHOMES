export type BlogPost = {
  id: string;
  tag: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  image: string;
  body: string[];
};

export const SITE_URL = "https://afoluxhomes.vercel.app";

export const BLOG_POSTS: BlogPost[] = [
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

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** Turn a "28 Dec 2026" post date into a UTC timestamp (08:00 GMT). */
export function postTimestamp(date: string): number {
  const match = /^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/.exec(date.trim());
  if (!match) return 0;
  const month = MONTHS.indexOf(match[2]);
  if (month < 0) return 0;
  return Date.UTC(Number(match[3]), month, Number(match[1]), 8, 0, 0);
}

export function postPubDate(date: string): string {
  return new Date(postTimestamp(date)).toUTCString();
}

export function postUrl(id: string): string {
  return `${SITE_URL}/blog?post=${encodeURIComponent(id)}`;
}

/** All posts, newest first. */
export function sortedPosts(): BlogPost[] {
  return [...BLOG_POSTS].sort((a, b) => postTimestamp(b.date) - postTimestamp(a.date));
}
