export type Shot = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type Project = {
  name: string;
  kind: string;
  /** Who it was built for, shown next to the kind. */
  client: string;
  text: string;
  features: string[];
  stack: string[];
  /**
   * "web": a browser window with a phone in front.
   * "mobile": three phone screens, the middle one in front.
   */
  device: "web" | "mobile";
  shots: Shot[];
  link?: { href: string; label: string; external?: boolean };
};

const dir = "/assets/images/projects";

export const projects: Project[] = [
  {
    name: "Dultrix POS",
    kind: "Web app · Point of sale",
    client: "Our own product",
    text: "A point-of-sale system for Sri Lankan shops. Cashiers bill fast with a barcode scanner or by tapping items, and owners track stock, suppliers, the credit book (naya), loyalty points, shifts and cash-ups across every branch. It runs in Sinhala, Tamil and English on a phone, tablet or PC, and keeps billing when the internet drops.",
    features: [
      "Barcode billing that works offline",
      "Stock, goods received and suppliers",
      "Credit book (naya) and loyalty points",
      "Multi-branch reports and cash-ups",
    ],
    stack: ["Next.js", "TypeScript", "Turso", "PWA"],
    device: "web",
    shots: [
      { src: `${dir}/dultrix-pos-sell.webp`, alt: "Dultrix POS billing screen with a bill of six items", width: 1600, height: 1000 },
      { src: `${dir}/dultrix-pos-mobile.webp`, alt: "Dultrix POS billing on a phone", width: 540, height: 1169 },
    ],
    link: { href: "#contact", label: "Ask for a demo" },
  },
  {
    name: "Ishara Salon",
    kind: "Business website",
    client: "Salon in Galle",
    text: "A website for a men's salon in Galle. Visitors see services with prices, a photo gallery, opening hours and a live “We're open” badge, then book with one tap on WhatsApp or a call. The owner updates services, photos and the open or closed status from a private admin panel.",
    features: [
      "Live open and closed status",
      "Services and prices in LKR",
      "Gallery the owner updates",
      "One-tap WhatsApp and call",
    ],
    stack: ["Next.js", "Firebase", "Tailwind CSS"],
    device: "web",
    shots: [
      { src: `${dir}/ishara-salon-home.webp`, alt: "Ishara Salon home page", width: 1600, height: 1000 },
      { src: `${dir}/ishara-salon-mobile.webp`, alt: "Ishara Salon services page on a phone", width: 540, height: 1169 },
    ],
    link: { href: "https://ishara-salon.web.app/", label: "Visit website", external: true },
  },
  {
    name: "Lanka Trails",
    kind: "Mobile app · Android",
    client: "Travel journal",
    text: "A travel journal for exploring Sri Lanka. Each place you visit becomes a stamp with photos, a mood and what you spent. The app fills in a hexagon map of all 25 districts, awards badges, draws your route on a map and turns every trip into a card you can share.",
    features: [
      "GPS stamps and route maps",
      "Camera and photo journal",
      "25-district map and badges",
      "Shareable trip cards",
    ],
    stack: ["Flutter", "Dart", "SQLite", "OpenStreetMap"],
    device: "mobile",
    shots: [
      { src: `${dir}/lanka-trails-map.webp`, alt: "Lanka Trails map of stamped places", width: 540, height: 1200 },
      { src: `${dir}/lanka-trails-home.webp`, alt: "Lanka Trails home with 7 of 25 districts stamped", width: 540, height: 1200 },
      { src: `${dir}/lanka-trails-card.webp`, alt: "Lanka Trails shareable trip card", width: 540, height: 1200 },
    ],
  },
  {
    name: "PocketWise",
    kind: "Mobile app · Android",
    client: "Personal finance",
    text: "An expense tracker in Sri Lankan rupees. Add income and spending in a few taps, see where the money went by category, and set monthly budgets that warn you at 80% and 100%. It scans receipts, locks with a fingerprint, exports to CSV and keeps all data on the phone.",
    features: [
      "Budgets with 80% and 100% alerts",
      "Spending charts by category",
      "Receipt scanning",
      "Fingerprint lock and dark mode",
    ],
    stack: ["Flutter", "Dart", "SQLite", "ML Kit"],
    device: "mobile",
    shots: [
      { src: `${dir}/pocketwise-transactions.webp`, alt: "PocketWise transactions list", width: 540, height: 1200 },
      { src: `${dir}/pocketwise-home.webp`, alt: "PocketWise home with this month's balance", width: 540, height: 1200 },
      { src: `${dir}/pocketwise-budgets.webp`, alt: "PocketWise budgets by category", width: 540, height: 1210 },
    ],
  },
];
