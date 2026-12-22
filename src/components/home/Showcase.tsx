"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { links, vyomrixViews } from "@/lib/data/homeData";
import { AbhedyaModel } from "./models/AbhedyaModel";
import { AttackModel } from "./models/AttackModel";
import { LedgerModel } from "./models/LedgerModel";
import { NetworkModel } from "./models/NetworkModel";
import { VetoModel } from "./models/VetoModel";

const out = { target: "_blank", rel: "noopener noreferrer" };

function Vyomrix() {
  const [view, setView] = useState(0);
  const v = vyomrixViews[view];
  return (
    <article className="hx-vyo">
      <div className="hx-band hx-vyotop">
        <div>
          <h3>VYOMRIX</h3>
          <p className="lead">A security operations platform with its own SIEM engine.</p>
        </div>
        <div>
          <p>Logs go in, Sigma rules and threat intel find the attack, and an analyst investigates and contains it. A response changes what the attacker can do next. The demo runs in your browser on synthetic data.</p>
          <div className="hx-actions">
            <a className="primary" href={links.vyomrixDemo} {...out}>Open the demo, no login</a>
            <Link href="/projects/vyomrix-security-platform">Case study</Link>
            <a href={links.vyomrixCode} {...out}>Source code</a>
          </div>
        </div>
      </div>
      <div className="hx-screen">
        <Image key={v.id} src={v.src} alt={`VYOMRIX ${v.label} screen`} width={1920} height={1200} sizes="(max-width: 1300px) 100vw, 1240px" />
      </div>
      <div className="hx-band">
        <div className="hx-tabs" role="group" aria-label="VYOMRIX screens">
          {vyomrixViews.map((t, i) => (
            <button key={t.id} type="button" aria-pressed={i === view} onClick={() => setView(i)}>
              <b>{t.label}</b><span>{t.note}</span>
            </button>
          ))}
        </div>
        <div className="hx-try">
          <h4>Play an attack and stop it</h4>
          <p>The same three attacks, timings and detection rules as the real demo, four times faster.</p>
        </div>
        <AttackModel />
      </div>
    </article>
  );
}

export function Showcase() {
  return (
    <section id="projects" className="hx-projects">
      <header className="hx-head hx-band">
        <h2>Five projects, each with a working model</h2>
        <p>Every model below runs on the rules from the project itself. Press things.</p>
      </header>
      <Vyomrix />

      <article className="hx-med hx-band">
        <div className="hx-vyotop">
          <div>
            <h3>MedTechnX</h3>
            <p className="lead">Network security module: a secure network for six departments.</p>
          </div>
          <div>
            <p>Four routers, zone-based firewalls, access lists down to single hosts and ports, intrusion prevention, and RADIUS logins with a local fallback. Built and tested in Cisco Packet Tracer.</p>
            <div className="hx-actions">
              <a className="primary" href="/projects/medtechnx/medtechnx_network_security_case_study.pdf" {...out}>Read the report</a>
              <Link href="/projects/medtechnx-secure-enterprise-network">Case study</Link>
            </div>
          </div>
        </div>
        <NetworkModel />
      </article>

      <article className="hx-veto">
        <div className="hx-band hx-split">
          <div className="hx-stack">
            <Image src="/showcase/veto-case.webp" alt="Veto case screen, listing the rules behind a risk score of 75" width={1920} height={1200} sizes="(max-width: 900px) 92vw, 720px" />
            <Image src="/showcase/veto-mule-network.webp" alt="Veto mule network, with clusters of linked accounts" width={1920} height={1200} sizes="(max-width: 900px) 70vw, 460px" />
          </div>
          <div>
            <h3>Veto</h3>
            <p className="lead">Payment fraud triage where every score explains itself.</p>
            <p>35 readable rules score each payment. Risky ones are held for an investigator, anything above £10,000 needs a second approver, and every decision goes into a hash-chained audit log.</p>
            <dl className="hx-figures">
              <div><dt>Fraud value flagged</dt><dd>97%</dd></div>
              <div><dt>Genuine payments checked</dt><dd>1 to 2%</dd></div>
            </dl>
            <p className="note">Measured on a synthetic bank over 30 days, not on real payments.</p>
            <div className="hx-actions">
              <a className="primary" href={links.vetoDemo} {...out}>Open the demo</a>
              <Link href="/projects/veto-financial-crime-triage">Case study</Link>
              <a href={links.vetoCode} {...out}>Source code</a>
            </div>
          </div>
        </div>
        <div className="hx-band"><VetoModel /></div>
      </article>

      <div className="hx-band hx-pair">
        <article>
          <h3>ABHEDYA</h3>
          <p className="lead">Multi-agent AI defence research.</p>
          <p>Three models score packet telemetry. A suspect can be redirected to a decoy service that records what they try. A research prototype with a documented threat model.</p>
          <AbhedyaModel />
          <div className="hx-actions">
            <a className="primary" href="/research/abhedya_book_chapter.pdf" {...out}>Read the chapter</a>
            <Link href="/projects/honeybee-distributed-ai-defense">Case study</Link>
            <a href={links.abhedyaCode} {...out}>Source code</a>
          </div>
        </article>
        <article>
          <h3>CarbonEx</h3>
          <p className="lead">A carbon credit exchange with a tamper-evident ledger.</p>
          <p>Each trade is checked, then its record is hashed together with the hash before it. Change an old trade and the chain shows it. A prototype on demo data.</p>
          <LedgerModel />
          <div className="hx-actions">
            <a className="primary" href={links.carbonDemo} {...out}>Open the demo</a>
            <Link href="/projects/carbon-credit-exchange">Case study</Link>
            <a href={links.carbonCode} {...out}>Source code</a>
          </div>
        </article>
      </div>
    </section>
  );
}
