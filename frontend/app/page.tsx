import { Navbar } from "@/_components/landing/Navbar";
import { Hero } from "@/_components/landing/Hero";
import { About } from "@/_components/landing/About";
import { Services } from "@/_components/landing/Services";
import { Pricing } from "@/_components/landing/Pricing";
import { Testimonials } from "@/_components/landing/Testimonials";
import { Contact } from "@/_components/landing/Contact";
import { Footer } from "@/_components/landing/Footer";
import { PublicAgencyDirectory } from "@/_components/landing/PublicAgencyDirectory";

export default function Home() {
  return (
    <div className="min-h-screen bg-ivory-200 text-charcoal-900 dark:bg-charcoal-950 dark:text-ivory-100 font-sans selection:bg-forest-600/20 selection:text-charcoal-900">
      <Navbar />

      <main>
        <Hero />
        <About />
        <Services />
        <PublicAgencyDirectory />
        <Testimonials />
        <Pricing />
        <Contact />
      </main>

      <Footer />
    </div>
  );
}
