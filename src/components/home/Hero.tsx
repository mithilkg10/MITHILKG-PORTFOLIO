"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { personal } from "@/lib/data/resume";
import { links } from "@/lib/data/homeData";
import { Picture } from "./Picture";
import { Scramble, Typed } from "./Scramble";
import { onTheme, themeMix, type Theme } from "./theme";
import { Stage } from "./three/Stage";

/** Each theme has its own symbol in the same place: the lion in blue, the danger board in red. */
const symbols = {
  blue: { load: () => import("./three/lion").then((m) => m.default), describe: "A lion in profile, made of glowing lines joined by dots. Its neck comes out of the left side of the screen and it looks across the page." },
  red: { load: () => import("./three/skull").then((m) => m.default), describe: "A danger board on the left side of the screen. A skull made of glowing lines stands in front of a warning triangle with crossed bones, above a hanging sign that reads Danger." },
};
const acts = [{ title: "Draw", text: "", seconds: 3.8 }, { title: "Watch", text: "", seconds: 60 }];
const work = ["I write detections.", "I investigate alerts.", "I design secure networks.", "I stop payment fraud.", "I build the security tools."];

export function Hero() {
  // The scene fades out on the way to the middle of the colour change, where one symbol replaces the other.
  const [theme, setTheme] = useState<Theme>();
  useEffect(() => { const read = () => setTheme(themeMix() > 0.5 ? "red" : "blue"); read(); return onTheme(read); }, []);
  const [first, ...rest] = personal.name.split(" ");
  return (
    <section className="hx-hero" id="top">
      <div className="hx-line">
        {theme && <Stage key={theme} className="hero" {...symbols[theme]} steps={acts} still={1} loopFrom={1} rail="none" />}
        <h1 aria-label={personal.name}><Scramble text={first} speed={6} /><br /><Scramble text={rest.join(" ")} speed={6} delay={350} /></h1>
        <Typed words={work} />
        <div className="hx-face"><Picture src="/pictures/mithil" widths={[320, 640]} sizes="(max-width: 820px) 32vw, 320px" width={640} height={800} alt={personal.name} eager /></div>
      </div>
      <div className="hx-lede">
        <p>Cybersecurity engineer. MSc Cyber Security Engineering at the University of Warwick, former ISRO LEOS intern, based in the UK.</p>
        <div className="hx-actions">
          <Link className="primary" href="#projects">See the projects</Link>
          <a href={links.vyomrixDemo} target="_blank" rel="noopener noreferrer">Open the live SOC demo</a>
        </div>
      </div>
    </section>
  );
}
