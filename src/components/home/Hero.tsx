import Image from "next/image";
import Link from "next/link";
import { personal } from "@/lib/data/resume";
import { links } from "@/lib/data/homeData";
import { SignalField } from "./SignalField";

export function Hero() {
  return (
    <section className="hx-hero" id="top">
      <SignalField />
      <h1>{personal.name}</h1>
      <div className="hx-stream" data-stream aria-hidden="true">
        <span className="hx-raw">Raw events</span>
        <span className="hx-gate" data-gate><em>Detection rules</em></span>
      </div>
      <div className="hx-face" data-target>
        <Image src="/profile.png" alt={personal.name} fill priority sizes="(max-width: 760px) 44vw, 320px" />
      </div>
      <div className="hx-claim">
        <p>I build detections, then investigate what they catch.</p>
        <p className="sub">Cybersecurity engineer. MSc Cyber Security Engineering at the University of Warwick, former ISRO LEOS intern, based in the UK.</p>
        <div className="hx-actions">
          <a className="primary" href={links.vyomrixDemo} target="_blank" rel="noopener noreferrer">Open the live SOC demo</a>
          <Link href="#projects">See the projects</Link>
        </div>
      </div>
    </section>
  );
}
