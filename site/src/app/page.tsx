import Nav from "@/components/Nav";
import DepthRail from "@/components/DepthRail";
import Hero from "@/components/Hero";
import HowItWorks from "@/components/HowItWorks";
import RiskLevels from "@/components/RiskLevels";
import SampleDive from "@/components/SampleDive";
import Deployers from "@/components/Deployers";
import Infrastructure from "@/components/Infrastructure";
import TechStack from "@/components/TechStack";
import Roadmap from "@/components/Roadmap";
import Limits from "@/components/Limits";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <DepthRail />
      <Nav railOffset />
      <main id="main">
        <Hero />
        <HowItWorks />
        <RiskLevels />
        <SampleDive />
        <Deployers />
        <Infrastructure />
        <TechStack />
        <Roadmap />
        <Limits />
      </main>
      <Footer railOffset />
    </>
  );
}
