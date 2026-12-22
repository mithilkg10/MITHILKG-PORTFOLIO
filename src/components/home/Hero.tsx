"use client";

import Link from "next/link";
import { personal } from "@/lib/data/resume";
import { links } from "@/lib/data/homeData";
import { Picture } from "./Picture";
import { Scramble, Typed } from "./Scramble";
import { Stage } from "./three/Stage";

/** ?symbol=shield shows the alternative to the lion, so the two can be compared. */
const symbol = () => new URLSearchParams(window.location.search).get("symbol") === "shield"
  ? import("./three/shield").then((m) => m.default)
  : import("./three/lion").then((m) => m.default);
const acts = [{ title: "Draw", text: "", seconds: 3.8 }, { title: "Watch", text: "", seconds: 60 }];
const work = ["I write detections.", "I investigate alerts.", "I design secure networks.", "I stop payment fraud.", "I build the security tools."];

export function Hero() {
  const [first, ...rest] = personal.name.split(" ");
  return (
    <section className="hx-hero" id="top">
      <Stage className="hero" load={symbol} steps={acts} still={1} loopFrom={1} rail="none"
        describe="One side of a lion's face, looking out from the left edge of the page. It is made of glowing lines joined by dots, and its eye follows the pointer." />
      <div className="hx-lede">
        <h1 aria-label={personal.name}><Scramble text={first} speed={6} /><br /><Scramble text={rest.join(" ")} speed={6} delay={350} /></h1>
        <Typed words={work} />
        <div className="hx-who">
          <Picture src="/pictures/mithil" widths={[320, 640]} sizes="132px" width={640} height={800} alt={personal.name} eager />
          <p>Cybersecurity engineer. MSc Cyber Security Engineering at the University of Warwick, former ISRO LEOS intern, based in the UK.</p>
        </div>
        <div className="hx-actions">
          <Link className="primary" href="#projects">See the projects</Link>
          <a href={links.vyomrixDemo} target="_blank" rel="noopener noreferrer">Open the live SOC demo</a>
        </div>
      </div>
    </section>
  );
}
