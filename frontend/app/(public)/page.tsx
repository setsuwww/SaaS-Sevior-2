import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { About } from "@/components/landing/About";
import { Services } from "@/components/landing/Services";
import { Pricing } from "@/components/landing/Pricing";
import { Testimonials } from "@/components/landing/Testimonials";
import { Contact } from "@/components/landing/Contact";
import { Footer } from "@/components/landing/Footer";
import { AgencyShowcaseGrid } from "@/components/modules/public/AgencyShowcaseGrid";

export default function Home() {
  return (
    <div className="min-h-screen bg-snow-200 text-espresso-900 dark:bg-espresso-950 dark:text-snow-100 font-sans selection:bg-brown-600/20 selection:text-espresso-900">
      <Navbar />

      <main>
        <Hero />
        <About />
        <Services />
        <AgencyShowcaseGrid />
        <Testimonials />
        <Pricing />
        <Contact />
      </main>

      <Footer />
    </div>
  );
}
