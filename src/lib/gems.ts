import type { Currency } from "@/lib/store";

export type GemStatus = "available" | "reserved" | "sold";
export type Treatment = "Heated" | "Unheated";

export type Certificate = {
  lab: "GIA" | "NGJA" | "GRS" | "AGL" | "Gübelin";
  number: string;
  date: string;
  identification: string;
  comments: string;
  /** Optional scanned/SVG lab report served from public/. */
  image?: string;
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
  /** Path under public/ for the real product photograph. */
  image?: string;
  /** Tailwind gradient classes used as fallback visual when no photo is present. */
  tone: string;
};

export const GEM_TYPES = [
  "Sapphire",
  "Ruby",
  "Spinel",
  "Emerald",
  "Aquamarine",
  "Tourmaline",
  "Garnet",
  "Amethyst",
  "Moonstone",
  "Diamond",
  "Amber",
  "Suite",
];
export const CUTS = ["Oval", "Cushion", "Round", "Emerald", "Pear", "Cabochon", "Rough"];
export const COLOURS = ["Blue", "Pink", "Padparadscha", "Yellow", "Red", "Green", "Purple", "Orange", "Black", "Multi-colour"];
export const ORIGINS = [
  "Ilakaka, Madagascar",
  "Andranondambo, Madagascar",
  "Ambondromifehy, Madagascar",
  "Andilamena, Madagascar",
  "Anjanabonoina, Madagascar",
  "Mananjary, Madagascar",
  "Ambatondrazaka, Madagascar",
  "Sambava, Madagascar",
  "Ratnapura, Sri Lanka",
];

export const gems: Gem[] = [
  {
    slug: "royal-blue-sapphire-3-42ct-unheated",
    name: "Royal Blue Sapphire",
    type: "Sapphire",
    carat: 3.42,
    cut: "Oval",
    colour: "Blue",
    origin: "Ratnapura, Sri Lanka",
    treatment: "Unheated",
    clarity: "Eye clean",
    dimensions: "9.48 × 7.62 × 5.34 mm",
    priceUsd: 14800,
    status: "available",
    description:
      "A rare, untreated vivid royal-blue sapphire with velvety saturation and crisp brilliance. Accompanied by GIA report 2235918402 confirming natural Ceylon origin and no indications of heating.",
    certificate: {
      lab: "GIA",
      number: "2235918402",
      date: "2026-01-18",
      identification: "Natural corundum, blue sapphire",
      comments: "No indications of heating",
      image: "/gems/gia-cert-2235918402.svg",
    },
    image: "/gems/blue-sapphire.jpg",
    tone: "from-blue-400 via-blue-800 to-slate-950",
  },
  {
    slug: "padparadscha-sapphire-2-1ct-unheated",
    name: "Padparadscha Sapphire",
    type: "Sapphire",
    carat: 2.1,
    cut: "Cushion",
    colour: "Padparadscha",
    origin: "Ilakaka, Madagascar",
    treatment: "Unheated",
    clarity: "Eye clean",
    dimensions: "8.1 × 7.2 × 4.6 mm",
    priceUsd: 9600,
    status: "available",
    description:
      "The lotus-blossom sapphire: a delicate, balanced blend of peach-pink and warm sunset orange. From Ilakaka, completely unheated and bright across the cushion crown.",
    certificate: { lab: "GIA", number: "GIA-6224519087", date: "2026-09-21", identification: "Natural corundum, padparadscha", comments: "No indications of heating" },
    image: "/gems/padparadscha.jpg",
    tone: "from-rose-200 via-orange-400 to-pink-600",
  },
  {
    slug: "pink-sapphire-oval-1-85ct-heated",
    name: "Pink Sapphire",
    type: "Sapphire",
    carat: 1.85,
    cut: "Oval",
    colour: "Pink",
    origin: "Ilakaka, Madagascar",
    treatment: "Heated",
    clarity: "Eye clean",
    dimensions: "8.4 × 6.5 × 4.2 mm",
    priceUsd: 2450,
    status: "available",
    description: "A lively rose-pink oval sapphire with crisp facet reflections and strong scintillation — sized cleanly for a solitaire ring centrepiece.",
    certificate: { lab: "NGJA", number: "NGJA-24-120915", date: "2026-10-03", identification: "Natural pink sapphire", comments: "Indications of heating" },
    image: "/gems/pink-sapphire-oval.jpg",
    tone: "from-pink-200 via-pink-500 to-fuchsia-800",
  },
  {
    slug: "yellow-sapphire-4-8ct-unheated",
    name: "Yellow Sapphire",
    type: "Sapphire",
    carat: 4.8,
    cut: "Cushion",
    colour: "Yellow",
    origin: "Ambondromifehy, Madagascar",
    treatment: "Unheated",
    clarity: "Eye clean",
    dimensions: "10.4 × 9.2 × 6.1 mm",
    priceUsd: 5400,
    status: "available",
    description: "A sunny, unheated golden-yellow sapphire (Pukhraj) with open, luminous brilliance and clean symmetry, certified natural without thermal treatment.",
    certificate: { lab: "AGL", number: "AGL-1107834", date: "2026-07-19", identification: "Natural yellow sapphire", comments: "No evidence of heating" },
    image: "/gems/yellow-sapphire.jpg",
    tone: "from-yellow-100 via-amber-300 to-yellow-600",
  },
  {
    slug: "electric-blue-sapphire-pear-2-6ct",
    name: "Electric Blue Sapphire",
    type: "Sapphire",
    carat: 2.6,
    cut: "Pear",
    colour: "Blue",
    origin: "Ilakaka, Madagascar",
    treatment: "Heated",
    clarity: "Eye clean",
    dimensions: "10.5 × 7.1 × 4.7 mm",
    priceUsd: 3800,
    status: "available",
    description: "An elongated pear-cut sapphire glowing with electric cobalt-blue colour and crisp symmetry, ideal for a pendant or teardrop ring.",
    certificate: { lab: "NGJA", number: "NGJA-24-118204", date: "2026-08-14", identification: "Natural corundum, blue sapphire", comments: "Indications of heating" },
    image: "/gems/electric-sapphire-pear.jpg",
    tone: "from-sky-300 via-blue-600 to-indigo-950",
  },
  {
    slug: "purple-sapphire-brilliant-2-3ct",
    name: "Purple Sapphire",
    type: "Sapphire",
    carat: 2.3,
    cut: "Round",
    colour: "Purple",
    origin: "Ilakaka, Madagascar",
    treatment: "Unheated",
    clarity: "Eye clean",
    dimensions: "8.0 × 8.0 × 5.1 mm",
    priceUsd: 3150,
    status: "available",
    description: "A richly saturated plum-violet round brilliant sapphire with bright internal flashes and unheated natural origin from southern Madagascar.",
    certificate: { lab: "GRS", number: "GRS2026-061577", date: "2026-06-02", identification: "Natural purple sapphire", comments: "No indication of heating (NTE)" },
    image: "/gems/purple-sapphire-brilliant.jpg",
    tone: "from-violet-200 via-purple-500 to-purple-900",
  },
  {
    slug: "blue-star-sapphire-cabochon-4-5ct",
    name: "Blue Star Sapphire",
    type: "Sapphire",
    carat: 4.5,
    cut: "Cabochon",
    colour: "Blue",
    origin: "Andranondambo, Madagascar",
    treatment: "Unheated",
    clarity: "Translucent",
    dimensions: "9.8 × 8.9 × 5.6 mm",
    priceUsd: 2900,
    status: "available",
    description: "High-dome royal blue star sapphire cabochon displaying a sharp six-rayed asterism produced by natural intersecting rutile silk needles.",
    certificate: { lab: "NGJA", number: "NGJA-24-119308", date: "2026-09-12", identification: "Natural star sapphire", comments: "Natural asterism, no indications of heating" },
    image: "/gems/star-sapphire.jpg",
    tone: "from-blue-400 via-blue-800 to-slate-950",
  },
  {
    slug: "ceylon-blue-sapphire-parcel-18-5ct",
    name: "Ceylon Blue Sapphire Parcel",
    type: "Sapphire",
    carat: 18.5,
    cut: "Oval",
    colour: "Blue",
    origin: "Ratnapura, Sri Lanka",
    treatment: "Heated",
    clarity: "Eye clean",
    dimensions: "5.5 × 4.2 mm – 8.0 × 6.2 mm",
    priceUsd: 12400,
    status: "available",
    description: "A curated jeweller's parcel of matched cornflower and royal blue Ceylon sapphires in mixed oval and round proportions for bespoke suite creation.",
    certificate: { lab: "NGJA", number: "NGJA-24-121044", date: "2026-10-18", identification: "Natural corundum, blue sapphire lot", comments: "Indications of heating" },
    image: "/gems/ceylon-blue-parcel.jpg",
    tone: "from-sky-300 via-blue-600 to-indigo-950",
  },
  {
    slug: "raw-blue-sapphire-crystal-6-8ct",
    name: "Raw Blue Sapphire Crystal",
    type: "Sapphire",
    carat: 6.8,
    cut: "Rough",
    colour: "Blue",
    origin: "Ilakaka, Madagascar",
    treatment: "Unheated",
    clarity: "Translucent",
    dimensions: "11.8 × 9.6 × 8.1 mm",
    priceUsd: 1950,
    status: "available",
    description: "An alluvial unheated blue sapphire rough crystal with glowing cobalt transparency and natural surface texture, suited to collectors or custom cutting.",
    certificate: { lab: "NGJA", number: "NGJA-24-118991", date: "2026-08-22", identification: "Natural corundum, rough sapphire", comments: "No indications of heating" },
    image: "/gems/raw-blue-sapphire.jpg",
    tone: "from-blue-400 via-blue-800 to-slate-950",
  },
  {
    slug: "madagascar-ruby-round-1-65ct-heated",
    name: "Madagascar Ruby",
    type: "Ruby",
    carat: 1.65,
    cut: "Round",
    colour: "Red",
    origin: "Andilamena, Madagascar",
    treatment: "Heated",
    clarity: "Eye clean",
    dimensions: "7.1 × 7.1 × 4.4 mm",
    priceUsd: 3400,
    status: "available",
    description: "A fiery crimson round brilliant ruby from Andilamena with crisp star-like facet symmetry and bright, even saturation.",
    certificate: { lab: "GRS", number: "GRS2026-073301", date: "2026-08-30", identification: "Natural ruby", comments: "Indications of heating (H)" },
    image: "/gems/ruby.jpg",
    tone: "from-rose-300 via-red-600 to-rose-950",
  },
  {
    slug: "royal-ruby-round-2-4ct-unheated",
    name: "Royal Ruby",
    type: "Ruby",
    carat: 2.4,
    cut: "Round",
    colour: "Red",
    origin: "Andilamena, Madagascar",
    treatment: "Unheated",
    clarity: "Eye clean",
    dimensions: "8.2 × 8.2 × 5.1 mm",
    priceUsd: 11200,
    status: "reserved",
    description: "A deep, velvety unheated ruby showing intense red fluorescence and clean round proportions — collector-grade natural corundum.",
    certificate: { lab: "Gübelin", number: "GGL-26-0045190", date: "2026-07-11", identification: "Natural ruby", comments: "No indications of thermal treatment" },
    image: "/gems/royal-ruby-round.jpg",
    tone: "from-rose-300 via-red-600 to-rose-950",
  },
  {
    slug: "hexagonal-ruby-specimen-9-2ct",
    name: "Hexagonal Ruby Specimen",
    type: "Ruby",
    carat: 9.2,
    cut: "Rough",
    colour: "Red",
    origin: "Andilamena, Madagascar",
    treatment: "Unheated",
    clarity: "Translucent",
    dimensions: "14.2 × 9.8 × 7.6 mm",
    priceUsd: 2850,
    status: "available",
    description: "A well-formed natural hexagonal ruby prism crystal showing deep wine-red translucency and sharp crystal terminations.",
    certificate: { lab: "NGJA", number: "NGJA-24-120112", date: "2026-09-19", identification: "Natural corundum, ruby specimen", comments: "Natural crystal, unheated" },
    image: "/gems/hexagonal-ruby-specimen.jpg",
    tone: "from-rose-300 via-red-600 to-rose-950",
  },
  {
    slug: "raw-ruby-cluster-14-5ct",
    name: "Raw Ruby Cluster",
    type: "Ruby",
    carat: 14.5,
    cut: "Rough",
    colour: "Red",
    origin: "Andilamena, Madagascar",
    treatment: "Unheated",
    clarity: "Translucent",
    dimensions: "18.0 × 15.2 × 11.4 mm",
    priceUsd: 3100,
    status: "available",
    description: "An interlocking natural ruby crystal cluster with metallic tabular growth faces and vibrant scarlet internal glow.",
    certificate: { lab: "AGL", number: "AGL-1108452", date: "2026-08-05", identification: "Natural corundum, ruby cluster", comments: "No evidence of treatment" },
    image: "/gems/raw-ruby-cluster.jpg",
    tone: "from-rose-300 via-red-600 to-rose-950",
  },
  {
    slug: "pink-spinel-parcel-8-4ct",
    name: "Pink & Red Spinel Parcel",
    type: "Spinel",
    carat: 8.4,
    cut: "Oval",
    colour: "Pink",
    origin: "Ilakaka, Madagascar",
    treatment: "Unheated",
    clarity: "Eye clean",
    dimensions: "6.0 × 4.5 mm – 8.2 × 6.4 mm",
    priceUsd: 4600,
    status: "available",
    description: "Spinel is never heated — this matched parcel of vivid magenta-pink and crimson spinels includes ovals, cushions, emerald cuts and marquise shapes.",
    certificate: { lab: "NGJA", number: "NGJA-24-119870", date: "2026-09-08", identification: "Natural spinel parcel", comments: "No indications of treatment" },
    image: "/gems/spinel.jpg",
    tone: "from-pink-200 via-pink-500 to-fuchsia-800",
  },
  {
    slug: "hot-pink-spinel-2-8ct-unheated",
    name: "Hot Pink Spinel",
    type: "Spinel",
    carat: 2.8,
    cut: "Cushion",
    colour: "Pink",
    origin: "Ilakaka, Madagascar",
    treatment: "Unheated",
    clarity: "Eye clean",
    dimensions: "9.0 × 7.5 × 5.0 mm",
    priceUsd: 4200,
    status: "available",
    description: "An electric hot-pink cushion spinel with bright neon flashes and natural untreated brilliance.",
    certificate: { lab: "GIA", number: "GIA-5221907743", date: "2026-05-11", identification: "Natural spinel", comments: "No indications of heating" },
    image: "/gems/hot-pink-spinel.jpg",
    tone: "from-pink-200 via-pink-500 to-fuchsia-800",
  },
  {
    slug: "natural-emerald-cut-2-15ct",
    name: "Natural Green Emerald",
    type: "Emerald",
    carat: 2.15,
    cut: "Emerald",
    colour: "Green",
    origin: "Mananjary, Madagascar",
    treatment: "Unheated",
    clarity: "Slightly included",
    dimensions: "8.5 × 7.1 × 4.9 mm",
    priceUsd: 4900,
    status: "available",
    description: "A crisp step-cut Mananjary emerald with bright grass-to-forest green body colour and classic hall-of-mirrors facets.",
    certificate: { lab: "GRS", number: "GRS2026-081140", date: "2026-10-14", identification: "Natural emerald (beryl)", comments: "No clarity enhancement" },
    image: "/gems/emerald.jpg",
    tone: "from-lime-200 via-emerald-600 to-green-950",
  },
  {
    slug: "raw-emerald-crystal-11-4ct",
    name: "Raw Emerald Crystal",
    type: "Emerald",
    carat: 11.4,
    cut: "Rough",
    colour: "Green",
    origin: "Mananjary, Madagascar",
    treatment: "Unheated",
    clarity: "Translucent",
    dimensions: "15.6 × 13.0 × 10.8 mm",
    priceUsd: 2400,
    status: "available",
    description: "A gem-quality rough emerald block from Madagascar's eastern emerald belt, glowing vivid green through clean crystal zones.",
    certificate: { lab: "NGJA", number: "NGJA-24-121202", date: "2026-11-01", identification: "Natural rough emerald", comments: "Unheated, untreated crystal" },
    image: "/gems/raw-emerald-matrix.jpg",
    tone: "from-lime-200 via-emerald-600 to-green-950",
  },
  {
    slug: "aquamarine-pear-3-9ct-unheated",
    name: "Aquamarine",
    type: "Aquamarine",
    carat: 3.9,
    cut: "Pear",
    colour: "Blue",
    origin: "Anjanabonoina, Madagascar",
    treatment: "Unheated",
    clarity: "Eye clean",
    dimensions: "12.3 × 8.8 × 5.7 mm",
    priceUsd: 1650,
    status: "available",
    description: "A glacial sea-blue pear-cut aquamarine with crisp facet flash and clean transparency, completely unheated from Madagascar's central highlands.",
    certificate: { lab: "NGJA", number: "NGJA-24-120488", date: "2026-09-29", identification: "Natural beryl, aquamarine", comments: "No indications of treatment" },
    image: "/gems/aquamarine.jpg",
    tone: "from-cyan-200 via-sky-400 to-teal-700",
  },
  {
    slug: "pink-tourmaline-specimen-7-6ct",
    name: "Pink Tourmaline Specimen",
    type: "Tourmaline",
    carat: 7.6,
    cut: "Rough",
    colour: "Pink",
    origin: "Anjanabonoina, Madagascar",
    treatment: "Unheated",
    clarity: "Eye clean",
    dimensions: "14.5 × 11.2 × 8.4 mm",
    priceUsd: 1480,
    status: "available",
    description: "A striated rose-pink rubellite tourmaline crystal from Anjanabonoina displaying crisp natural prism faces and translucent clarity.",
    certificate: { lab: "AGL", number: "AGL-1109126", date: "2026-10-12", identification: "Natural tourmaline", comments: "Natural crystal, untreated" },
    image: "/gems/pink-tourmaline-specimen.jpg",
    tone: "from-pink-200 via-pink-500 to-fuchsia-800",
  },
  {
    slug: "spessartite-garnet-5-1ct",
    name: "Spessartite Garnet",
    type: "Garnet",
    carat: 5.1,
    cut: "Rough",
    colour: "Orange",
    origin: "Ilakaka, Madagascar",
    treatment: "Unheated",
    clarity: "Eye clean",
    dimensions: "10.2 × 9.6 × 8.8 mm",
    priceUsd: 1350,
    status: "available",
    description: "A sharp natural garnet crystal glowing with fiery mandarin-orange and crimson internal highlights, untouched and unheated.",
    certificate: { lab: "NGJA", number: "NGJA-24-117331", date: "2026-07-02", identification: "Natural spessartite garnet", comments: "No indications of treatment" },
    image: "/gems/spessartite-garnet.jpg",
    tone: "from-orange-200 via-orange-500 to-amber-900",
  },
  {
    slug: "amethyst-crystal-8-5ct",
    name: "Amethyst Crystal",
    type: "Amethyst",
    carat: 8.5,
    cut: "Rough",
    colour: "Purple",
    origin: "Ambatondrazaka, Madagascar",
    treatment: "Unheated",
    clarity: "Eye clean",
    dimensions: "15.4 × 12.1 × 9.6 mm",
    priceUsd: 780,
    status: "available",
    description: "A vivid lavender-violet Madagascar amethyst point with warm golden internal iridescence and crisp natural crystal facets.",
    certificate: { lab: "NGJA", number: "NGJA-24-116890", date: "2026-06-14", identification: "Natural quartz, amethyst", comments: "No indications of treatment" },
    image: "/gems/amethyst-crystal.jpg",
    tone: "from-violet-200 via-purple-500 to-purple-900",
  },
  {
    slug: "celestial-moonstone-6-4ct",
    name: "Celestial Moonstone",
    type: "Moonstone",
    carat: 6.4,
    cut: "Cabochon",
    colour: "Blue",
    origin: "Ambondromifehy, Madagascar",
    treatment: "Unheated",
    clarity: "Translucent",
    dimensions: "14.2 × 10.4 × 6.8 mm",
    priceUsd: 890,
    status: "available",
    description: "A softly polished rainbow moonstone cabochon with deep electric-blue adularescence floating across a milky translucent body.",
    certificate: { lab: "NGJA", number: "NGJA-24-117945", date: "2026-07-28", identification: "Natural feldspar, rainbow moonstone", comments: "Untreated natural sheen" },
    image: "/gems/celestial-moonstone.jpg",
    tone: "from-sky-200 via-indigo-400 to-slate-900",
  },
  {
    slug: "carbonado-black-diamond-3-1ct",
    name: "Carbonado Black Diamond",
    type: "Diamond",
    carat: 3.1,
    cut: "Round",
    colour: "Black",
    origin: "Ilakaka, Madagascar",
    treatment: "Unheated",
    clarity: "Opaque",
    dimensions: "9.4 × 9.4 × 5.8 mm",
    priceUsd: 7200,
    status: "available",
    description: "A dramatic round brilliant black diamond with mirror-bright crown facets and subtle warm amber internal mineral flecks.",
    certificate: { lab: "GIA", number: "GIA-2239804112", date: "2026-09-04", identification: "Natural diamond, fancy black", comments: "Natural colour, untreated" },
    image: "/gems/carbonado-black-diamond.jpg",
    tone: "from-zinc-400 via-neutral-800 to-black",
  },
  {
    slug: "dragon-fire-amber-pair-16-2ct",
    name: "Dragon Fire Amber Pair",
    type: "Amber",
    carat: 16.2,
    cut: "Pear",
    colour: "Orange",
    origin: "Sambava, Madagascar",
    treatment: "Unheated",
    clarity: "Translucent",
    dimensions: "24.5 × 12.8 × 7.5 mm (pair)",
    priceUsd: 1150,
    status: "sold",
    description: "A matched pair of dark Sambava amber teardrop pendants with glowing ember-orange internal veining and natural matrix bark texture.",
    certificate: { lab: "NGJA", number: "NGJA-24-116402", date: "2026-05-29", identification: "Natural fossil resin / copal amber", comments: "Natural inclusions" },
    image: "/gems/dragon-fire-amber.jpg",
    tone: "from-orange-300 via-red-700 to-stone-950",
  },
  {
    slug: "ocean-trio-collector-suite-11-2ct",
    name: "Ocean Trio Collector Suite",
    type: "Suite",
    carat: 11.2,
    cut: "Oval",
    colour: "Multi-colour",
    origin: "Ilakaka, Madagascar",
    treatment: "Unheated",
    clarity: "Eye clean",
    dimensions: "8.8–11.5 mm (3-gem suite)",
    priceUsd: 8900,
    status: "available",
    description: "A vibrant three-stone collector suite pairing a fiery mandarin oval, a round magenta-red spinel, and an oval forest-green tourmaline — all unheated.",
    certificate: { lab: "Gübelin", number: "GGL-26-0042871", date: "2026-04-25", identification: "Natural multi-gem collector suite", comments: "No indications of thermal treatment" },
    image: "/gems/ocean-trio-suite.jpg",
    tone: "from-emerald-300 via-orange-400 to-pink-700",
  },
];

export const getGem = (slug: string) => gems.find((g) => g.slug === slug);

/** Gem types with at least one stone for sale (available or reserved). Storefront category lists use this, so empty categories stay hidden. */
export const typesInStock = (list: Gem[]) => GEM_TYPES.filter((t) => list.some((g) => g.type === t && g.status !== "sold"));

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

/** Descriptive alt text, e.g. "Natural Madagascar Padparadscha Sapphire, 2.1 carat, cushion cut". */
export const gemAlt = (g: Gem) => {
  const country = g.origin.split(",").pop()?.trim() || "Madagascar";
  const cleanName = g.name.replace(new RegExp(`^(${country}|Madagascar|Ceylon)\\s+`, "i"), "");
  const prefix = g.name.toLowerCase().includes("ceylon") ? "Natural Ceylon" : `Natural ${country}`;
  return `${prefix} ${cleanName}, ${g.carat} carat, ${g.cut.toLowerCase()} cut`;
};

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
  { id: "NG-1042", date: "2026-12-20", customer: "Amelia Hart", email: "amelia@example.com", country: "United Kingdom", items: [{ slug: "padparadscha-sapphire-2-1ct-unheated", name: "Padparadscha Sapphire 2.1 ct", priceUsd: 9600 }], totalUsd: 9600, currency: "USD", status: "paid", tracking: "", delivery: "courier", address: "14 Example Road, London SW1A 1AA", phone: "+44 20 0000 0000" },
  { id: "NG-1041", date: "2026-12-17", customer: "Hery Rakoto", email: "hery@example.com", country: "Madagascar", items: [{ slug: "pink-sapphire-oval-1-85ct-heated", name: "Pink Sapphire 1.85 ct", priceUsd: 2450 }], totalUsd: 2450, currency: "USD", status: "packed", tracking: "", delivery: "pickup", phone: "+261 34 00 000 01" },
  { id: "NG-1040", date: "2026-12-09", customer: "Hiroshi Tanaka", email: "hiroshi@example.com", country: "Japan", items: [{ slug: "dragon-fire-amber-pair-16-2ct", name: "Dragon Fire Amber Pair 16.2 ct", priceUsd: 1150 }], totalUsd: 1150, currency: "USD", status: "shipped", tracking: "DHL 4821 7730 12", delivery: "courier", address: "2-1 Example-cho, Chiyoda, Tokyo 100-0001" },
  { id: "NG-1039", date: "2026-11-28", customer: "Sarah Klein", email: "sarah@example.com", country: "Germany", items: [{ slug: "madagascar-ruby-round-1-65ct-heated", name: "Madagascar Ruby 1.65 ct", priceUsd: 3400 }], totalUsd: 3400, currency: "USD", status: "delivered", tracking: "FedEx 7712 9034 5561", delivery: "courier", address: "Beispielstraße 5, 10115 Berlin" },
  { id: "NG-1038", date: "2026-11-14", customer: "Daniel Tremblay", email: "daniel@example.com", country: "Canada", items: [{ slug: "purple-sapphire-brilliant-2-3ct", name: "Purple Sapphire 2.3 ct", priceUsd: 3150 }], totalUsd: 3150, currency: "USD", status: "delivered", tracking: "DHL 5530 2198 44", delivery: "courier", address: "88 Sample Avenue, Toronto ON M5V 2T6" },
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
