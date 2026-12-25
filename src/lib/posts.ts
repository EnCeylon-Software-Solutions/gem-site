/** Sample journal articles. The owner writes the real articles (not part of the build). */
export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  category: "Buying guide" | "Gem knowledge" | "Certificates";
  readMinutes: number;
  /** Gem used for the cover visual (photo path or Tailwind gradient + cut). */
  cover: { tone: string; cut: string; image?: string };
  /** Gem type to suggest at the end of the article. */
  gemType: string;
  takeaways: string[];
  body: string[];
};

export const posts: Post[] = [
  {
    slug: "heated-vs-unheated-sapphires",
    title: "Heated vs. unheated sapphires: what's the difference?",
    excerpt: "Most sapphires are gently heated to improve colour. Here's how heating works, how labs detect it, and why unheated stones cost more.",
    date: "2026-12-10",
    category: "Buying guide",
    readMinutes: 4,
    cover: { tone: "from-blue-400 via-blue-800 to-slate-950", cut: "Cushion", image: "/gems/blue-sapphire.jpg" },
    gemType: "Sapphire",
    takeaways: [
      "Heating is a stable, widely accepted treatment",
      "Labs detect it from changes to inclusions",
      "Unheated stones with fine colour carry a premium",
    ],
    body: [
      "Heating is the most common and widely accepted gemstone treatment. Sapphires are heated to high temperatures to dissolve silk inclusions and even out their colour.",
      "Labs such as GIA and GRS detect heating by examining inclusions under magnification. Altered silk and stress fractures around crystals are tell-tale signs.",
      "Because unheated sapphires with fine colour are rare, they sell at a significant premium. Both are natural sapphires; what matters is that the treatment is disclosed.",
    ],
  },
  {
    slug: "what-is-a-padparadscha-sapphire",
    title: "What is a padparadscha sapphire?",
    excerpt: "Named after the lotus blossom, padparadscha is the rarest sapphire colour, a delicate blend of pink and orange found mainly in Sri Lanka and Madagascar.",
    date: "2026-11-22",
    category: "Gem knowledge",
    readMinutes: 3,
    cover: { tone: "from-rose-200 via-orange-400 to-pink-600", cut: "Oval", image: "/gems/padparadscha.jpg" },
    gemType: "Sapphire",
    takeaways: ["Named after the lotus blossom in Sinhala", "A balanced pink-orange colour", "Ask for a certificate that names it"],
    body: [
      "Padparadscha comes from the Sinhala word for lotus blossom. It describes sapphires with a balanced mix of pink and orange.",
      "Only a narrow range of colours qualifies, and labs are strict about the name. Always ask for a certificate that states 'padparadscha'.",
    ],
  },
  {
    slug: "reading-a-gem-lab-certificate",
    title: "How to read a gem lab certificate",
    excerpt: "Report number, identification, origin, treatment: a quick guide to the details on a GIA, GRS or NGJA report.",
    date: "2026-11-05",
    category: "Certificates",
    readMinutes: 3,
    cover: { tone: "from-rose-300 via-red-600 to-rose-950", cut: "Round", image: "/gems/royal-ruby-round.jpg" },
    gemType: "Sapphire",
    takeaways: ["Check identification and treatment", "Verify the report number online", "Match weight and measurements to the gem"],
    body: [
      "A lab report confirms what the stone is (identification), whether it is natural, and any treatments detected.",
      "Always verify the report number on the lab's website, and check that the weight and measurements match the gem you are buying.",
    ],
  },
];

export const formatPostDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
