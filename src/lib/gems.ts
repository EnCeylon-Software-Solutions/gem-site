import type { Currency } from "@/lib/store";

export type GemStatus = "available" | "reserved" | "sold";
export type Treatment = "Heated" | "Unheated";

export type Certificate = {
  lab: "GIA" | "NGJA" | "GRS" | "AGL" | "Gübelin";
  number: string;
  date: string;
  identification: string;
  comments: string;
};

export type Gem = {
  slug: string;
  name: string;
  type: string;
  carat: number;
  cut: string;
  colour: string;
  origin: string;
  treatment: Treatment;
  clarity: string;
  dimensions: string;
  priceUsd: number;
  status: GemStatus;
  description: string;
  certificate: Certificate;
  /** Tailwind gradient classes for the placeholder gem visual (demo only — real photos replace this). */
  tone: string;
};

export const GEM_TYPES = ["Sapphire", "Ruby", "Spinel", "Alexandrite", "Garnet", "Chrysoberyl", "Tourmaline"];
export const CUTS = ["Oval", "Cushion", "Round", "Emerald", "Pear", "Cabochon"];
export const COLOURS = ["Blue", "Pink", "Padparadscha", "Yellow", "Red", "Green", "Purple", "Colour change"];
export const ORIGINS = ["Ilakaka, Madagascar", "Andranondambo, Madagascar", "Ambondromifehy, Madagascar", "Andilamena, Madagascar", "Lake Alaotra, Madagascar", "Anjanabonoina, Madagascar"];

export const gems: Gem[] = [
  {
    slug: "madagascar-blue-sapphire-2-5ct-heated",
    name: "Madagascar Blue Sapphire",
    type: "Sapphire",
    carat: 2.5,
    cut: "Oval",
    colour: "Blue",
    origin: "Ilakaka, Madagascar",
    treatment: "Heated",
    clarity: "Eye clean",
    dimensions: "9.1 × 7.2 × 4.8 mm",
    priceUsd: 3200,
    status: "available",
    description:
      "A vivid cornflower-blue sapphire from the gem fields of Ilakaka, traditionally heated to bring out an even, saturated colour. Excellent brilliance across the table with no visible inclusions.",
    certificate: { lab: "NGJA", number: "NGJA-24-118204", date: "2026-08-14", identification: "Natural corundum, blue sapphire", comments: "Indications of heating" },
    tone: "from-sky-300 via-blue-600 to-indigo-950",
  },
  {
    slug: "unheated-royal-blue-sapphire-4-1ct",
    name: "Unheated Royal Blue Sapphire",
    type: "Sapphire",
    carat: 4.1,
    cut: "Cushion",
    colour: "Blue",
    origin: "Andranondambo, Madagascar",
    treatment: "Unheated",
    clarity: "Very slightly included",
    dimensions: "10.2 × 9.0 × 5.9 mm",
    priceUsd: 14800,
    status: "available",
    description:
      "A rare, untreated royal-blue sapphire with deep, velvety colour. Certified unheated by GRS, an investment-grade stone for collectors.",
    certificate: { lab: "GRS", number: "GRS2026-061577", date: "2026-06-02", identification: "Natural sapphire", comments: "No indication of heating (NTE)" },
    tone: "from-blue-400 via-blue-800 to-slate-950",
  },
  {
    slug: "padparadscha-sapphire-1-8ct-unheated",
    name: "Padparadscha Sapphire",
    type: "Sapphire",
    carat: 1.8,
    cut: "Oval",
    colour: "Padparadscha",
    origin: "Ilakaka, Madagascar",
    treatment: "Unheated",
    clarity: "Eye clean",
    dimensions: "8.0 × 6.3 × 4.1 mm",
    priceUsd: 9600,
    status: "available",
    description:
      "The lotus-blossom sapphire: a delicate blend of pink and orange, and one of the rarest sapphire colours. From Ilakaka, unheated, with a lively, balanced sunset colour.",
    certificate: { lab: "GIA", number: "GIA-6224519087", date: "2026-09-21", identification: "Natural corundum, padparadscha", comments: "No indications of heating" },
    tone: "from-rose-200 via-orange-400 to-pink-600",
  },
  {
    slug: "pink-sapphire-1-2ct-heated",
    name: "Pink Sapphire",
    type: "Sapphire",
    carat: 1.2,
    cut: "Round",
    colour: "Pink",
    origin: "Ilakaka, Madagascar",
    treatment: "Heated",
    clarity: "Eye clean",
    dimensions: "6.6 × 6.6 × 4.0 mm",
    priceUsd: 1450,
    status: "available",
    description: "A bright, bubble-gum pink round sapphire with strong sparkle — ideal for an engagement ring centre stone.",
    certificate: { lab: "NGJA", number: "NGJA-24-120915", date: "2026-10-03", identification: "Natural pink sapphire", comments: "Indications of heating" },
    tone: "from-pink-200 via-pink-500 to-fuchsia-800",
  },
  {
    slug: "yellow-sapphire-5-3ct-unheated",
    name: "Yellow Sapphire",
    type: "Sapphire",
    carat: 5.3,
    cut: "Cushion",
    colour: "Yellow",
    origin: "Ambondromifehy, Madagascar",
    treatment: "Unheated",
    clarity: "Eye clean",
    dimensions: "10.8 × 9.6 × 6.4 mm",
    priceUsd: 5400,
    status: "reserved",
    description: "A canary-yellow unheated sapphire (Pukhraj) with a bright, golden glow. Popular for astrological jewellery.",
    certificate: { lab: "AGL", number: "AGL-1107834", date: "2026-07-19", identification: "Natural yellow sapphire", comments: "No evidence of heating" },
    tone: "from-yellow-100 via-amber-300 to-yellow-600",
  },
  {
    slug: "madagascar-ruby-1-5ct-heated",
    name: "Madagascar Ruby",
    type: "Ruby",
    carat: 1.5,
    cut: "Oval",
    colour: "Red",
    origin: "Andilamena, Madagascar",
    treatment: "Heated",
    clarity: "Slightly included",
    dimensions: "7.6 × 5.9 × 3.9 mm",
    priceUsd: 2750,
    status: "available",
    description: "A raspberry-red ruby from Andilamena, with a bright, lively colour across the table.",
    certificate: { lab: "GRS", number: "GRS2026-073301", date: "2026-08-30", identification: "Natural ruby", comments: "Indications of heating (H)" },
    tone: "from-rose-300 via-red-600 to-rose-950",
  },
  {
    slug: "red-spinel-2-2ct-unheated",
    name: "Red Spinel",
    type: "Spinel",
    carat: 2.2,
    cut: "Cushion",
    colour: "Red",
    origin: "Ilakaka, Madagascar",
    treatment: "Unheated",
    clarity: "Eye clean",
    dimensions: "8.0 × 7.8 × 5.2 mm",
    priceUsd: 3900,
    status: "available",
    description: "Spinel is never heated — this bright red stone shows its natural colour and excellent clarity.",
    certificate: { lab: "GIA", number: "GIA-5221907743", date: "2026-05-11", identification: "Natural spinel", comments: "No indications of heating" },
    tone: "from-red-300 via-red-600 to-red-900",
  },
  {
    slug: "purple-spinel-3-0ct-unheated",
    name: "Lavender Spinel",
    type: "Spinel",
    carat: 3.0,
    cut: "Oval",
    colour: "Purple",
    origin: "Ilakaka, Madagascar",
    treatment: "Unheated",
    clarity: "Eye clean",
    dimensions: "10.0 × 7.9 × 5.1 mm",
    priceUsd: 1850,
    status: "available",
    description: "A soft lavender-purple spinel with a silky lustre, untreated and bright under any light.",
    certificate: { lab: "NGJA", number: "NGJA-24-119870", date: "2026-09-08", identification: "Natural spinel", comments: "No indications of treatment" },
    tone: "from-violet-200 via-purple-500 to-purple-900",
  },
  {
    slug: "alexandrite-1-1ct-colour-change",
    name: "Alexandrite",
    type: "Alexandrite",
    carat: 1.1,
    cut: "Cushion",
    colour: "Colour change",
    origin: "Lake Alaotra, Madagascar",
    treatment: "Unheated",
    clarity: "Slightly included",
    dimensions: "6.4 × 6.0 × 4.2 mm",
    priceUsd: 6900,
    status: "available",
    description: "Green in daylight, purplish-red under incandescent light. A strong colour change, certified natural.",
    certificate: { lab: "Gübelin", number: "GGL-26-0042871", date: "2026-04-25", identification: "Natural alexandrite (chrysoberyl)", comments: "Distinct colour change" },
    tone: "from-emerald-300 via-teal-700 to-fuchsia-900",
  },
  {
    slug: "chrysoberyl-cats-eye-4-6ct",
    name: "Chrysoberyl Cat's Eye",
    type: "Chrysoberyl",
    carat: 4.6,
    cut: "Cabochon",
    colour: "Yellow",
    origin: "Ilakaka, Madagascar",
    treatment: "Unheated",
    clarity: "Translucent",
    dimensions: "10.4 × 8.7 × 6.6 mm",
    priceUsd: 4300,
    status: "available",
    description: "A honey-coloured cat's eye with a sharp, centred ray that opens and closes under a single light.",
    certificate: { lab: "AGL", number: "AGL-1109126", date: "2026-10-12", identification: "Natural chrysoberyl, chatoyant", comments: "Sharp chatoyancy" },
    tone: "from-amber-100 via-yellow-500 to-amber-800",
  },
  {
    slug: "hessonite-garnet-6-2ct",
    name: "Hessonite Garnet",
    type: "Garnet",
    carat: 6.2,
    cut: "Oval",
    colour: "Yellow",
    origin: "Ilakaka, Madagascar",
    treatment: "Unheated",
    clarity: "Eye clean",
    dimensions: "12.1 × 9.8 × 6.0 mm",
    priceUsd: 620,
    status: "sold",
    description: "A cinnamon-orange hessonite (Gomed) with a warm, honeyed glow and the typical treacle-like texture.",
    certificate: { lab: "NGJA", number: "NGJA-24-117331", date: "2026-07-02", identification: "Natural hessonite garnet", comments: "No indications of treatment" },
    tone: "from-orange-200 via-orange-500 to-amber-900",
  },
  {
    slug: "green-tourmaline-3-4ct",
    name: "Green Tourmaline",
    type: "Tourmaline",
    carat: 3.4,
    cut: "Emerald",
    colour: "Green",
    origin: "Anjanabonoina, Madagascar",
    treatment: "Unheated",
    clarity: "Eye clean",
    dimensions: "10.6 × 7.4 × 5.3 mm",
    priceUsd: 980,
    status: "available",
    description: "A step-cut forest-green tourmaline with clean, crisp facets and a cool green body colour.",
    certificate: { lab: "NGJA", number: "NGJA-24-121202", date: "2026-11-01", identification: "Natural tourmaline", comments: "No indications of treatment" },
    tone: "from-lime-200 via-emerald-600 to-green-950",
  },
];

export const getGem = (slug: string) => gems.find((g) => g.slug === slug);

export const gemTitle = (g: Gem) => `${g.name} ${g.carat} ct`;

/** Text a gem can be found by: name, type, colour, cut, origin, treatment, lab and carat. */
export const gemKeywords = (g: Gem) =>
  [g.name, g.type, g.colour, g.cut, g.origin, g.treatment, g.certificate.lab, `${g.carat} ct`].join(" ");

/** True when every word of the query appears in the gem's keywords, e.g. "unheated blue ilakaka". */
export const matchesQuery = (g: Gem, query: string) => {
  const text = gemKeywords(g).toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => text.includes(word));
};

/** Descriptive alt text, e.g. "Natural Madagascar Blue Sapphire, 2.5 carat, oval cut". */
export const gemAlt = (g: Gem) => `Natural Madagascar ${g.name.replace("Madagascar ", "")}, ${g.carat} carat, ${g.cut.toLowerCase()} cut`;

export type OrderStatus = "pending" | "paid" | "packed" | "shipped" | "delivered";

export type Order = {
  id: string;
  date: string;
  customer: string;
  email: string;
  country: string;
  items: { slug: string; name: string; priceUsd: number }[];
  totalUsd: number;
  currency: Currency;
  status: OrderStatus;
  tracking: string;
  /** Delivery details (orders placed through checkout have these). */
  delivery?: "courier" | "pickup";
  address?: string;
  phone?: string;
};

export const ORDER_STATUSES: OrderStatus[] = ["pending", "paid", "packed", "shipped", "delivered"];

export const sampleOrders: Order[] = [
  { id: "NG-1042", date: "2026-12-20", customer: "Amelia Hart", email: "amelia@example.com", country: "United Kingdom", items: [{ slug: "padparadscha-sapphire-1-8ct-unheated", name: "Padparadscha Sapphire 1.8 ct", priceUsd: 9600 }], totalUsd: 9600, currency: "USD", status: "paid", tracking: "", delivery: "courier", address: "14 Example Road, London SW1A 1AA", phone: "+44 20 0000 0000" },
  { id: "NG-1041", date: "2026-12-17", customer: "Hery Rakoto", email: "hery@example.com", country: "Madagascar", items: [{ slug: "pink-sapphire-1-2ct-heated", name: "Pink Sapphire 1.2 ct", priceUsd: 1450 }], totalUsd: 1450, currency: "USD", status: "packed", tracking: "", delivery: "pickup", phone: "+261 34 00 000 01" },
  { id: "NG-1040", date: "2026-12-09", customer: "Hiroshi Tanaka", email: "hiroshi@example.com", country: "Japan", items: [{ slug: "hessonite-garnet-6-2ct", name: "Hessonite Garnet 6.2 ct", priceUsd: 620 }], totalUsd: 620, currency: "USD", status: "shipped", tracking: "DHL 4821 7730 12", delivery: "courier", address: "2-1 Example-cho, Chiyoda, Tokyo 100-0001" },
  { id: "NG-1039", date: "2026-11-28", customer: "Sarah Klein", email: "sarah@example.com", country: "Germany", items: [{ slug: "madagascar-ruby-1-5ct-heated", name: "Madagascar Ruby 1.5 ct", priceUsd: 2750 }], totalUsd: 2750, currency: "USD", status: "delivered", tracking: "FedEx 7712 9034 5561", delivery: "courier", address: "Beispielstraße 5, 10115 Berlin" },
  { id: "NG-1038", date: "2026-11-14", customer: "Daniel Tremblay", email: "daniel@example.com", country: "Canada", items: [{ slug: "purple-spinel-3-0ct-unheated", name: "Lavender Spinel 3.0 ct", priceUsd: 1850 }], totalUsd: 1850, currency: "USD", status: "delivered", tracking: "DHL 5530 2198 44", delivery: "courier", address: "88 Sample Avenue, Toronto ON M5V 2T6" },
];

/** Monthly sales for the admin report (demo figures). */
export const monthlySales = [
  { month: "Jul", orders: 6, revenue: 18400 },
  { month: "Aug", orders: 9, revenue: 27900 },
  { month: "Sep", orders: 7, revenue: 21300 },
  { month: "Oct", orders: 11, revenue: 36200 },
  { month: "Nov", orders: 13, revenue: 41800 },
  { month: "Dec", orders: 15, revenue: 52600 },
];
