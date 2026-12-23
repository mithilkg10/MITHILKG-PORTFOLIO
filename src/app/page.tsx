import "@/components/home/home.css";
import "@/components/home/models/models.css";
import "@/components/home/three/stage.css";
import { ThreatMapBackground } from "@/components/ui/ThreatMapBackground";
import { themeScript } from "@/components/home/theme";
import { Nav } from "@/components/home/Nav";
import { Hero } from "@/components/home/Hero";
import { Reel } from "@/components/home/Reel";
import { Skills } from "@/components/home/Skills";
import { Showcase } from "@/components/home/Showcase";
import { TapeAcross } from "@/components/home/Tape";
import { LabCases } from "@/components/home/LabCases";
import { Record } from "@/components/home/Record";
import { SignalLine } from "@/components/home/SignalLine";
import { Contact } from "@/components/home/Contact";

export default function Home() {
  return (
    <div className="hx">
      <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      <ThreatMapBackground themed />
      <a className="hx-skip" href="#skills">Skip to skills</a>
      <Nav />
      <div className="hx-flow">
        <SignalLine />
        <main>
          <Hero />
          <Reel />
          <Skills />
          <Showcase />
          <TapeAcross />
          <LabCases />
          <Record />
        </main>
        <Contact />
      </div>
    </div>
  );
}
