"use client";

import { useState } from "react";
import { RangeMark } from "@/components/ui/RangeMark";

const items = [
  ["#skills", "Skills"],
  ["#projects", "Projects"],
  ["#lab", "Lab"],
  ["#research", "Research"],
  ["/blog", "Briefings"],
  ["#contact", "Contact"],
];

export function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className={open ? "hx-nav open" : "hx-nav"}>
      <a href="#top" className="brand" aria-label="Mithil K Gowda, top of page"><RangeMark />MKG</a>
      <button type="button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      <nav id="site-nav" aria-label="Main">
        {items.map(([href, label]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
      </nav>
    </header>
  );
}
