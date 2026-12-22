"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { attackSteps, links, stoppedAt, vyomrixViews } from "@/lib/data/homeData";

const out = { target: "_blank", rel: "noopener noreferrer" };

function AttackPath() {
  const [disabled, setDisabled] = useState(false);
  return (
    <div className={disabled ? "hx-attack stopped" : "hx-attack"}>
      <div className="hx-attackhead">
        <div>
          <h4>One of three attacks you can launch in the demo</h4>
          <p role="status">
            {disabled
              ? "The stolen account is disabled, so PsExec is refused and the last three steps never run."
              : "With no response, the attacker goes from an email to deleted backups in 44 seconds. Every step is detected."}
          </p>
        </div>
        <button type="button" aria-pressed={disabled} onClick={() => setDisabled(!disabled)}>
          {disabled ? "Undo the response" : "Disable the stolen account"}
        </button>
      </div>
      <ol>
        {attackSteps.map((s, i) => (
          <li key={s.label} className={disabled && i === stoppedAt ? "cut" : disabled && i > stoppedAt ? "off" : ""}>
            <time>{s.at}s</time>
            <b>{s.label}</b>
            <code>{s.technique}</code>
            <small>{disabled && i === stoppedAt ? "Refused" : disabled && i > stoppedAt ? "Never runs" : s.host}</small>
          </li>
        ))}
      </ol>
    </div>
  );
}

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
        <AttackPath />
      </div>
    </article>
  );
}

function RouterMap() {
  const spokes = [
    { name: "R-TECH", zones: ["Development", "QA", "IT"], x: 110, y: 330 },
    { name: "R-BUSINESS", zones: ["Finance", "HR", "Executive"], x: 320, y: 330 },
    { name: "R-SERVICES", zones: ["Servers", "Files", "Training"], x: 530, y: 330 },
  ];
  return (
    <svg className="hx-net" viewBox="0 0 640 500" role="img" aria-label="MedTechnX network: the internet reaches R-CORE, which runs the firewall and intrusion prevention and links R-TECH, R-BUSINESS and R-SERVICES. Each branch router serves its own departments.">
      <path className="hot" d="M320 58V148" />
      {spokes.map((s) => <path key={s.name} d={`M320 190V250H${s.x}V${s.y}`} />)}
      <path d="M232 178H112M408 178H528" />
      <g className="ext"><rect x="230" y="18" width="180" height="42" rx="21" /><text x="320" y="45">Simulated internet</text></g>
      <g className="core"><rect x="232" y="146" width="176" height="64" rx="8" /><text x="320" y="174">R-CORE</text><text className="s" x="320" y="195">Zone firewall and IPS</text></g>
      <g><rect x="12" y="156" width="104" height="44" rx="6" /><text className="z" x="64" y="183">Management</text></g>
      <g><rect x="524" y="156" width="104" height="44" rx="6" /><text className="z" x="576" y="183">Conference</text></g>
      {spokes.map((s) => (
        <g key={s.name}>
          <rect className="router" x={s.x - 78} y={s.y} width="156" height="40" rx="8" />
          <text x={s.x} y={s.y + 26}>{s.name}</text>
          {s.zones.map((z, i) => <text key={z} className="z" x={s.x} y={s.y + 68 + i * 24}>{z}</text>)}
        </g>
      ))}
    </svg>
  );
}

function AbhedyaFlow() {
  return (
    <svg className="hx-net" viewBox="0 0 640 400" role="img" aria-label="ABHEDYA flow: packets are captured, sent through Kafka, scored by three models, then shown on a dashboard or redirected to a honeypot.">
      <path d="M150 200H200M330 200H372" />
      <path d="M516 160C560 160 540 86 560 86" /><path className="hot" d="M516 240C560 240 540 314 560 314" />
      <g><rect x="12" y="168" width="138" height="64" rx="8" /><text x="81" y="196">Packets</text><text className="s" x="81" y="217">TShark, PyShark</text></g>
      <g><rect x="200" y="168" width="130" height="64" rx="8" /><text x="265" y="206">Kafka</text></g>
      <g className="core"><rect x="372" y="104" width="144" height="192" rx="8" /><text x="444" y="134">Threat score</text>
        <text className="z" x="444" y="176">XGBoost</text><text className="z" x="444" y="212">CNN-LSTM</text><text className="z" x="444" y="248">Deep Q-Network</text></g>
      <g><rect x="524" y="42" width="108" height="44" rx="6" /><text className="z" x="578" y="69">Dashboard</text></g>
      <g className="trap"><rect x="524" y="314" width="108" height="44" rx="6" /><text className="z" x="578" y="341">Honeypot</text></g>
    </svg>
  );
}

export function Showcase() {
  return (
    <section id="projects" className="hx-projects">
      <header className="hx-head hx-band"><h2>Projects you can open and inspect</h2></header>
      <Vyomrix />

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
      </article>

      <div className="hx-band hx-pair">
        <article>
          <RouterMap />
          <h3>MedTechnX</h3>
          <p className="lead">A secure network for six departments.</p>
          <p>Four routers, zone-based firewalls, access lists down to single hosts and ports, and RADIUS logins with a local fallback. Built and tested in Cisco Packet Tracer.</p>
          <div className="hx-actions">
            <a className="primary" href="/projects/medtechnx/medtechnx_network_security_case_study.pdf" {...out}>Read the report</a>
            <Link href="/projects/medtechnx-secure-enterprise-network">Case study</Link>
          </div>
        </article>
        <article>
          <AbhedyaFlow />
          <h3>ABHEDYA</h3>
          <p className="lead">Multi-agent AI defence research.</p>
          <p>Packet telemetry is scored by three models. A suspect can be redirected to a decoy service that records what they try. A research prototype with a documented threat model.</p>
          <div className="hx-actions">
            <a className="primary" href="/research/abhedya_book_chapter.pdf" {...out}>Read the chapter</a>
            <Link href="/projects/honeybee-distributed-ai-defense">Case study</Link>
            <a href={links.abhedyaCode} {...out}>Source code</a>
          </div>
        </article>
      </div>
      <p className="hx-band hx-also">
        Also built: <Link href="/projects/carbon-credit-exchange">CarbonEx</Link>, a carbon credit exchange prototype with role-based access and audit logging.
      </p>
    </section>
  );
}
