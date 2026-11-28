import "./globals.css";
import "./theme.css";
import { Poppins } from "next/font/google";
import type { Metadata, Viewport } from "next";
import { site } from "@/config/site";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-poppins",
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
  themeColor: "#081A3E",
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
    <html lang="en" className={poppins.variable} suppressHydrationWarning>
      <body className="d2" suppressHydrationWarning>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </body>
    </html>
  );
}
