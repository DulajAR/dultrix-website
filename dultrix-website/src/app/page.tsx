import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import Process from "@/components/Process";
import Portfolio from "@/components/Portfolio";
import Studio from "@/components/Studio";
import CTA from "@/components/CTA";

export default function Home() {
  return (
    <>
      <Navbar />
      <main id="main" className="home-page">
        <Hero />
        <Services />
        <Process />
        <Portfolio />
        <Studio />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
