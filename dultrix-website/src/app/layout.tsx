import "./globals.css";
import { Saira } from "next/font/google";
import type { Metadata, Viewport } from "next";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { site } from "@/config/site";

const saira = Saira({
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-saira",
});

export const metadata: Metadata = {
  // Firebase Hosting default domain; change site.url in src/config/site.ts if you use a custom domain.
  metadataBase: new URL(site.url),
  title: `${site.name} | Software, web and mobile development`,
  description: site.description,
  icons: { icon: "/icon.png", apple: "/icon.png" },
  openGraph: {
    title: site.name,
    description: site.description,
    images: ["/assets/images/Dultrix_Technologies_Hero.png"],
  },
  other: { "mobile-web-app-capable": "yes" },
};

export const viewport: Viewport = {
  themeColor: "#F4F6FA",
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  url: site.url,
  logo: `${site.url}/assets/images/Dultrix_Technologies_logo.png`,
  email: site.contactEmail,
  telephone: site.phone.tel,
  address: { "@type": "PostalAddress", addressLocality: "Galle", addressCountry: "LK" },
  founder: { "@type": "Person", name: site.founder.name },
  sameAs: site.socials.map((s) => s.href),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={saira.variable} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Navbar />
        {children}
        <Footer />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </body>
    </html>
  );
}
