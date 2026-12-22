import "@/components/home/home.css";
import { Nav } from "@/components/home/Nav";
import { Hero } from "@/components/home/Hero";
import { Skills } from "@/components/home/Skills";
import { Showcase } from "@/components/home/Showcase";
import { LabCases } from "@/components/home/LabCases";
import { Record } from "@/components/home/Record";
import { Contact } from "@/components/home/Contact";

export default function Home() {
  return (
    <div className="hx">
      <a className="hx-skip" href="#skills">Skip to skills</a>
      <Nav />
      <main>
        <Hero />
        <Skills />
        <Showcase />
        <LabCases />
        <Record />
      </main>
      <Contact />
    </div>
  );
}
