"use client";

import Link from "next/link";
import { useState } from "react";
import { cases, techniques } from "@/app/lab/data";
import { links } from "@/lib/data/homeData";
import { Chapter } from "./Chapter";
import { LabRange } from "./scenes";

export function LabCases() {
  const [index, setIndex] = useState(0);
  const c = cases[index];
  const partial = c.status === "PARTIAL";
  return (
    <section id="lab" className="hx-lab">
      <div className="hx-band">
        <Chapter title="Six investigations from my own lab" join={[0.95, 0.48]} art={<LabRange />}>
          <p>An isolated Kali and Windows range. I ran the behaviour, kept the evidence and wrote up what it does and does not prove.</p>
        </Chapter>
        <div className="hx-case">
          <div className="hx-casetabs" role="group" aria-label="Investigations">
            {cases.map((k, i) => (
              <button key={k.id} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>
                <code>{k.id}</code><b>{k.title}</b>
              </button>
            ))}
          </div>
          <div className="hx-casebody" aria-live="polite">
            <p className={partial ? "status partial" : "status"}>{partial ? "Partial result" : "Passed"}</p>
            <h3>{c.proof}</h3>
            <p>{c.detail}</p>
            <ol className="hx-chain">
              <li><small>Telemetry</small>{c.telemetry}</li>
              <li><small>Detection</small>{c.detection}</li>
              <li><small>Technique</small>{c.mitre}</li>
              <li><small>Case</small>{c.incident}</li>
            </ol>
            <p className="limit"><b>Limit.</b> {c.limit}</p>
            <a href={`/lab/evidence/incidents/${c.id}-${c.slug}/README.md`} target="_blank" rel="noopener noreferrer">Read the case file</a>
          </div>
        </div>
        <div className="hx-attck">
          <h3>ATT&amp;CK techniques with direct evidence</h3>
          <ul>
            {techniques.map(([id, name, incident]) => (
              <li key={id} className={incident === c.id ? "on" : ""}><code>{id}</code><b>{name}</b><small>{incident}</small></li>
            ))}
          </ul>
        </div>
        <div className="hx-actions">
          <Link className="primary" href="/lab">Open the interactive lab</Link>
          <Link href="/evidence">Evidence vault</Link>
          <a href={links.labCode} target="_blank" rel="noopener noreferrer">Source code</a>
        </div>
      </div>
    </section>
  );
}
