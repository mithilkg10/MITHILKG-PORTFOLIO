"use client";

import Image from "next/image";
import Link from "next/link";
import { personal } from "@/lib/data/resume";
import { links } from "@/lib/data/homeData";
import { Stage } from "./three/Stage";

const load = () => import("./three/hypercube").then((m) => m.default);
const dimensions = [3, 4, 5, 6, 7, 8].map((n) => ({ title: `${n}D`, text: `${2 ** n} nodes, ${(n * 2 ** (n - 1)).toLocaleString("en-GB")} links`, seconds: n === 8 ? 30 : n === 3 ? 1.4 : 2.2 }));

export function Hero() {
  return (
    <section className="hx-hero" id="top">
      <Stage className="hero" load={load} steps={dimensions} still={5} rail="compact"
        describe="A glowing cube that unfolds from three dimensions to eight. Its 256 corners act as a network: an intrusion spreads along the links in amber, then containment follows it in blue." />
      <h1>{personal.name}</h1>
      <div className="hx-claim">
        <p>I build detections, then investigate what they catch.</p>
        <p className="sub">Cybersecurity engineer. MSc Cyber Security Engineering at the University of Warwick, former ISRO LEOS intern, based in the UK.</p>
        <div className="hx-actions">
          <Link className="primary" href="#projects">See the projects</Link>
          <a href={links.vyomrixDemo} target="_blank" rel="noopener noreferrer">Open the live SOC demo</a>
        </div>
      </div>
      <div className="hx-face">
        <Image src="/profile.png" alt={personal.name} fill priority quality={92} sizes="(max-width: 820px) 60vw, 320px" />
      </div>
    </section>
  );
}
