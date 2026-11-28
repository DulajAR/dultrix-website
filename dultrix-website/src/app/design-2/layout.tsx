import "./design2.css";
import { Poppins } from "next/font/google";
import type { Metadata } from "next";
import { site } from "@/config/site";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: `${site.name} | Design 2 preview`,
  // Preview page: keep it out of search results until it replaces the home page.
  robots: { index: false, follow: false },
};

export default function Design2Layout({ children }: { children: React.ReactNode }) {
  return <div className={`d2 ${poppins.variable}`}>{children}</div>;
}
