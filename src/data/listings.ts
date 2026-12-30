export type PropertyType = "sale" | "rent" | "land" | "commercial" | "shortlet";

export type PropertyListing = {
  id: string;
  title: string;
  area: string;
  price: string;
  beds: number;
  baths: number;
  image: string;
  tag: string;
  type: PropertyType;
  description: string;
  contact?: string;
  mediaId?: string;
  currency?: string;
  address?: string;
  /** Time the listing was last added or changed, in milliseconds. */
  updatedAt?: number;
  /** Number of uploaded pictures stored for this listing. */
  imageCount?: number;
  hasVideo?: boolean;
  imagesWatermarked?: boolean;
  videoWatermarked?: boolean;
  videoThumbnailWatermarked?: boolean;
};

export type ListingPageContent = {
  title: string;
  description: string;
  category: PropertyType | "all";
  area?: string;
};

export const PROPERTY_LISTINGS: PropertyListing[] = [
  {
    id: "jericho-duplex",
    title: "4-Bedroom Detached Duplex",
    area: "Jericho GRA, Ibadan",
    price: "₦95,000,000",
    beds: 4,
    baths: 4,
    image:
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=600&q=60",
    tag: "For Sale",
    type: "sale",
    description:
      "A spacious detached family home with a private garden and secure parking.",
  },
  {
    id: "bodija-apartment",
    title: "2-Bedroom Serviced Apartment",
    area: "Bodija, Ibadan",
    price: "₦2,400,000 / year",
    beds: 2,
    baths: 2,
    image:
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=60",
    tag: "For Rent",
    type: "rent",
    description:
      "A bright, serviced apartment close to shops and everyday amenities.",
  },
  {
    id: "akobo-bungalow",
    title: "3-Bedroom Bungalow with Garden",
    area: "Akobo, Ibadan",
    price: "₦48,500,000",
    beds: 3,
    baths: 3,
    image:
      "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=600&q=60",
    tag: "New",
    type: "sale",
    description:
      "A welcoming bungalow with a private garden in a quiet residential area.",
  },
  {
    id: "oluyole-terrace",
    title: "3-Bedroom Modern Terrace",
    area: "Oluyole Estate, Ibadan",
    price: "₦3,200,000 / year",
    beds: 3,
    baths: 3,
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=60",
    tag: "For Rent",
    type: "rent",
    description:
      "A modern terrace home in a gated estate with convenient road access.",
  },
  {
    id: "alalubosa-home",
    title: "5-Bedroom Executive Home",
    area: "Alalubosa GRA, Ibadan",
    price: "₦140,000,000",
    beds: 5,
    baths: 5,
    image:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=600&q=60",
    tag: "Featured",
    type: "sale",
    description:
      "An executive residence with generous living spaces and a landscaped compound.",
  },
  {
    id: "bodija-land",
    title: "Residential Land",
    area: "Bodija, Ibadan",
    price: "₦25,000,000",
    beds: 0,
    baths: 0,
    image:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=60",
    tag: "Land",
    type: "land",
    description:
      "A residential plot in an established neighborhood. Verify title and boundaries before purchase.",
  },
];

const page = (
  title: string,
  category: ListingPageContent["category"],
  description = "Browse homes and property opportunities with local guidance from Afoluxhomes.",
): ListingPageContent => ({ title, category, description });

export const DETAILS: Record<string, ListingPageContent> = {
  "Houses for sale": page(
    "Houses for sale",
    "sale",
    "Explore homes for sale across Ibadan and speak with a local property expert.",
  ),
  "New listings": page("New listings", "all"),
  "Open houses": page("Open houses", "sale"),
  "Recently sold": page("Recently sold", "sale"),
  Duplexes: page("Duplexes", "sale"),
  Bungalows: page("Bungalows", "sale"),
  Terraces: page("Terraces", "all"),
  "Land & plots": page("Land & plots", "land"),
  Commercial: page("Commercial property", "commercial"),
  Bodija: { ...page("Bodija properties", "all"), area: "Bodija" },
  "Jericho GRA": { ...page("Jericho GRA properties", "all"), area: "Jericho GRA" },
  Akobo: { ...page("Akobo properties", "all"), area: "Akobo" },
  "Oluyole Estate": { ...page("Oluyole Estate properties", "all"), area: "Oluyole Estate" },
  "Alalubosa GRA": { ...page("Alalubosa GRA properties", "all"), area: "Alalubosa GRA" },
  "Apartments for rent": page("Apartments for rent", "rent"),
  "Houses for rent": page("Houses for rent", "rent"),
  "Short-let stays": page("Short-let stays", "shortlet"),
  "Rooms for rent": page("Rooms for rent", "rent"),
  "Under ₦1M / year": page("Rentals under ₦1M / year", "rent"),
  "₦1M – ₦3M / year": page("Rentals from ₦1M – ₦3M / year", "rent"),
  "₦3M – ₦6M / year": page("Rentals from ₦3M – ₦6M / year", "rent"),
  "₦6M+ / year": page("Rentals ₦6M+ / year", "rent"),
  "Rent affordability": page("Rent affordability", "rent"),
  "Tenancy agreement": page("Tenancy agreement", "rent"),
  "Moving checklist": page("Moving checklist", "rent"),
  "List your property": page("List your property", "all"),
  "Request a valuation": page("Request a valuation", "sale"),
  "Seller guide": page("Seller guide", "sale"),
  "Pricing your home": page("Pricing your home", "sale"),
  "Photography service": page("Photography service", "sale"),
  "Featured listings": page("Featured listings", "all"),
  "Market reports": page("Market reports", "all"),
  "Find an agent": page("Find a local agent", "all"),
  "Agent directory": page("Agent directory", "all"),
  "Partner with us": page("Partner with Afoluxhomes", "all"),
  Careers: page("Careers at Afoluxhomes", "all"),
  "Become an agent": page("Become an agent", "all"),
  "Agent training": page("Agent training", "all"),
  "Buying guide": page("Buying guide", "sale"),
  "Renting guide": page("Renting guide", "rent"),
  "Selling guide": page("Selling guide", "sale"),
  "Neighbourhood guides": page("Neighbourhood guides", "all"),
  "Mortgage calculator": page("Mortgage calculator", "sale"),
  "Stamp duty estimator": page("Stamp duty estimator", "sale"),
  "Market trends": page("Ibadan property market trends", "all"),
  "Contact us": page("Contact Afoluxhomes", "all"),
  FAQs: page("Frequently asked questions", "all"),
  "Report a listing": page("Report a listing", "all"),
  "Give feedback": page("Give feedback", "all"),
  "About Afoluxhomes": page("About Afoluxhomes", "all"),
  "Our office": page("Our office", "all"),
  UAE: page("UAE properties", "all"),
  London: page("London properties", "all"),
  USA: page("USA properties", "all"),
  Abuja: page("Abuja properties", "all"),
  Lagos: page("Lagos properties", "all"),
};

export function getListingPage(label: string): ListingPageContent {
  return (
    DETAILS[label] ?? {
      title: `Properties matching “${label}”`,
      description: `Explore properties and local guidance related to “${label}”.`,
      category: "all",
      area: label,
    }
  );
}
