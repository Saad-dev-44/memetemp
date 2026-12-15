import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { HowToBuy } from "@/components/HowToBuy";
import { Marquee } from "@/components/Marquee";
import { Navbar } from "@/components/Navbar";
import { Preloader } from "@/components/Preloader";
import { RaidHub } from "@/components/RaidHub";
import { Telemetry } from "@/components/Telemetry";
import { Tokenomics } from "@/components/Tokenomics";

export default function HomePage() {
  return (
    <>
      <Preloader />
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <Telemetry />
        <Tokenomics />
        <HowToBuy />
        <RaidHub />
      </main>
      <Footer />
    </>
  );
}
