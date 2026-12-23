import Link from "next/link";
import type { ReactNode } from "react";
import { carbonScreens, links, vetoScreens, vyomrixScreens } from "@/lib/data/homeData";
import { AbhedyaModel } from "./models/AbhedyaModel";
import { AttackModel } from "./models/AttackModel";
import { LedgerModel } from "./models/LedgerModel";
import { NetworkModel } from "./models/NetworkModel";
import { VetoModel } from "./models/VetoModel";
import { Rise, Scramble } from "./Scramble";
import { Chapter } from "./Chapter";
import { ProjectBoard } from "./scenes";
import { Screens } from "./Screens";
import { ChainStage, FraudStage, HiveStage, NetworkStage, SocStage } from "./three/stages";

const out = { target: "_blank", rel: "noopener noreferrer" };

function Facts({ of }: { of: [string, string][] }) {
  return <dl className="hx-figures hx-band">{of.map(([n, what]) => <div key={what}><dt>{what}</dt><dd>{n}</dd></div>)}</dl>;
}

/** The hands-on version stays one press away, so the page itself reads as a story. */
function TryIt({ label, children }: { label: string; children: ReactNode }) {
  return <details className="hx-tryit"><summary>{label}</summary>{children}</details>;
}

function Intro({ name, lead, text, actions }: { name: string; lead: string; text: string; actions: ReactNode }) {
  return (
    <div className="hx-band hx-intro">
      <div>
        <h3><Scramble text={name} speed={12} /></h3>
        <p className="lead">{lead}</p>
      </div>
      <Rise>
        <p>{text}</p>
        <div className="hx-actions">{actions}</div>
      </Rise>
    </div>
  );
}

export function Showcase() {
  return (
    <section id="projects" className="hx-projects">
      <div className="hx-band">
        <Chapter title="What I have built" join={[0.94, 0.23]} art={<ProjectBoard />}>
          <p>Five projects. Each one opens with a 3D model of how it works, then shows what it does.</p>
        </Chapter>
      </div>

      <article className="hx-project" id="vyomrix">
        <Intro name="VYOMRIX" lead="A security operations platform with its own SIEM engine."
          text="Logs go in, Sigma rules and threat intel find the attack, and an analyst investigates and contains it. The demo runs in your browser on synthetic data."
          actions={<>
            <a className="primary" href={links.vyomrixDemo} {...out}>Open the demo, no login</a>
            <Link href="/projects/vyomrix-security-platform">Case study</Link>
            <a href={links.vyomrixCode} {...out}>Source code</a>
          </>} />
        <SocStage />
        <Facts of={[["39", "Sigma rules, compiled by a parser I wrote"], ["33", "ATT&CK techniques with a detection"], ["3", "full attacks you can launch and stop"], ["593", "events where two engines must agree"]]} />
        <div className="hx-band">
          <Screens of={vyomrixScreens} name="VYOMRIX" />
          <TryIt label="Play an attack and stop it"><AttackModel /></TryIt>
        </div>
      </article>

      <article className="hx-project" id="medtechnx">
        <Intro name="MedTechnX" lead="Network security module: a secure network for six departments."
          text="A healthcare company needs its departments kept apart but still able to work. I designed the network, wrote the access rules and tested them in Cisco Packet Tracer."
          actions={<>
            <a className="primary" href="/projects/medtechnx/medtechnx_network_security_case_study.pdf" {...out}>Read the report</a>
            <Link href="/projects/medtechnx-secure-enterprise-network">Case study</Link>
          </>} />
        <NetworkStage />
        <Facts of={[["4", "routers running zone firewalls"], ["6", "departments, each on its own subnet"], ["180", "people in the design brief"], ["40%", "room for growth"]]} />
        <div className="hx-band"><TryIt label="Test the access rules yourself"><NetworkModel /></TryIt></div>
      </article>

      <article className="hx-project hx-veto" id="veto">
        <Intro name="Veto" lead="Payment fraud triage where every score explains itself."
          text="35 readable rules score each payment. Risky ones are held for an investigator, and anything above £10,000 needs a second approver. Every decision goes into a hash-chained audit log."
          actions={<>
            <a className="primary" href={links.vetoDemo} {...out}>Open the demo</a>
            <Link href="/projects/veto-financial-crime-triage">Case study</Link>
            <a href={links.vetoCode} {...out}>Source code</a>
          </>} />
        <FraudStage />
        <Facts of={[["97%", "of fraud value flagged"], ["1 to 2%", "of genuine payments checked"], ["35", "rules, each with a visible weight"]]} />
        <div className="hx-band">
          <p className="note">Measured on a synthetic bank over 30 days, not on real payments.</p>
          <Screens of={vetoScreens} name="Veto" />
          <TryIt label="Score a payment yourself"><VetoModel /></TryIt>
        </div>
      </article>

      <article className="hx-project" id="abhedya">
        <Intro name="ABHEDYA" lead="Multi-agent AI defence research."
          text="Three models score packet telemetry together. A suspect is led to a decoy service that records what they try. It is a research prototype with a documented threat model."
          actions={<>
            <a className="primary" href="/research/abhedya_book_chapter.pdf" {...out}>Read the chapter</a>
            <Link href="/projects/honeybee-distributed-ai-defense">Case study</Link>
            <a href={links.abhedyaCode} {...out}>Source code</a>
          </>} />
        <HiveStage />
        <Facts of={[["3", "models that share one score"], ["0.65", "default limit before traffic is redirected"], ["2", "first-author acceptances: an ICIICE 2026 talk and a book chapter"]]} />
        <div className="hx-band"><TryIt label="Set the scores and see where traffic goes"><AbhedyaModel /></TryIt></div>
      </article>

      <article className="hx-project" id="carbonex">
        <Intro name="CarbonEx" lead="A carbon credit exchange with a tamper-evident ledger."
          text="Companies trade credits and report emissions, and a regulator watches the market. Each trade is checked, then sealed together with the hash of the one before it. A prototype on demo data."
          actions={<>
            <a className="primary" href={links.carbonDemo} {...out}>Open the demo</a>
            <Link href="/projects/carbon-credit-exchange">Case study</Link>
            <a href={links.carbonCode} {...out}>Source code</a>
          </>} />
        <ChainStage />
        <Facts of={[["6", "checks before a trade is recorded"], ["SHA-256", "hash that ties each trade to the last"], ["2", "roles: company and regulator"]]} />
        <div className="hx-band">
          <Screens of={carbonScreens} name="CarbonEx" />
          <TryIt label="Try to tamper with the ledger"><LedgerModel /></TryIt>
        </div>
      </article>
    </section>
  );
}
