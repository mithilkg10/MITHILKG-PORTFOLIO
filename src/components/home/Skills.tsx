"use client";

import { useEffect, useRef, useState } from "react";
import { logRows, roleGroups, roles, type RoleId } from "@/lib/data/homeData";
import { cases } from "@/app/lab/data";
import { Picture } from "./Picture";
import { Scramble } from "./Scramble";
import { Chapter } from "./Chapter";
import { RoleStacks } from "./scenes";
import { SystemMap } from "./SystemMap";
import { Stage } from "./three/Stage";

const rules = () => import("./three/rules").then((m) => m.default);

/** Real screens and certificates, for the roles where a picture says it best. */
const pictures: Partial<Record<RoleId, [src: string, alt: string]>> = {
  hunting: ["role-hunting", "VYOMRIX threat hunting screen with a query and its matching events"],
  intel: ["role-intel", "VYOMRIX threat intelligence screen showing a known malicious address"],
  pentest: ["role-hacker", "Cisco Networking Academy Ethical Hacker certificate awarded to Mithil K Gowda"],
  cloud: ["role-cloud", "NPTEL Google Cloud Computing Foundations certificate awarded to Mithil K Gowda"],
  grc: ["role-audit", "Veto audit log, where each entry carries a hash of the one before it"],
  fraud: ["role-fraud", "Veto mule network screen with collecting accounts shown as hubs"],
};

function Exhibit({ id }: { id: RoleId }) {
  const picture = pictures[id];
  if (picture) return <Picture src={`/pictures/${picture[0]}`} widths={[640, 1280]} sizes="(max-width: 820px) 92vw, 600px" width={1280} height={801} alt={picture[1]} />;
  switch (id) {
    case "detection":
      return (
        <Stage className="mini" load={rules} rail="none" steps={[{ title: "Rules", text: "", seconds: 60 }]}
          describe="Ten pillars, one for each Sigma rule. Events fall onto the seven that matched recorded evidence and light them. The three that never triggered stay dark." />
      );
    case "soc":
      return (
        <ul className="hx-logs">
          {logRows.map((r) => (
            <li key={r.event + r.rule}>
              <code>{r.event}</code><span>{r.what}</span><b>{r.rule}</b><small>{r.kind}</small>
            </li>
          ))}
        </ul>
      );
    case "incident":
      return (
        <ol className="hx-caserow">
          {cases.map((c) => (
            <li key={c.id} className={c.status === "PARTIAL" ? "partial" : ""}>
              <b>{c.id.slice(4)}</b><span>{c.title}</span><small>{c.status === "PARTIAL" ? "Partial" : "Pass"}</small>
            </li>
          ))}
        </ol>
      );
    case "appsec":
      return (
        <pre tabIndex={0} aria-label="Two recorded requests from INC-005">{`GET /login?username=`}<mark>{`admin'%20--`}</mark>{`&password=wrong
200  finding: sql-injection-bypass

GET /files?name=`}<mark>{`..%2Fsecrets%2Fdemo-secret.txt`}</mark>{`
200  finding: path-traversal`}</pre>
      );
    case "engineering":
      return (
        <div className="hx-parity">
          <div><b>TypeScript</b><span>Compiler in the browser</span></div>
          <div className="mid"><strong>593</strong><span>events, same verdict required</span></div>
          <div><b>Python</b><span>Evaluator in the backend</span></div>
        </div>
      );
    case "network":
      return (
        <dl className="hx-figures">
          <div><dt>Routers running zone firewalls</dt><dd>4</dd></div>
          <div><dt>Departments kept apart</dt><dd>6</dd></div>
          <div><dt>Room for growth</dt><dd>40%</dd></div>
        </dl>
      );
    case "identity":
      return (
        <ol className="hx-steps">
          <li><b>Sign in</b><span>SSH version 2 only</span></li>
          <li><b>Check</b><span>RADIUS server decides</span></li>
          <li><b>Fall back</b><span>Local account if it is down</span></li>
          <li className="hot"><b>Second approver</b><span>Payments above £10,000</span></li>
        </ol>
      );
    case "devsecops":
      return (
        <ol className="hx-steps">
          <li><b>Push</b><span>Code reaches GitHub</span></li>
          <li><b>Secrets</b><span>New ones for each run</span></li>
          <li><b>Test</b><span>Backend, build, browser</span></li>
          <li className="hot"><b>Stop</b><span>Any failure fails the run</span></li>
        </ol>
      );
    case "ai":
      return (
        <div className="hx-blend" role="img" aria-label="Threat score is 40 percent XGBoost, 40 percent CNN-LSTM and 20 percent Deep Q-Network">
          <div style={{ flexGrow: 4 }}><b>0.4</b><span>XGBoost</span></div>
          <div style={{ flexGrow: 4 }}><b>0.4</b><span>CNN-LSTM</span></div>
          <div style={{ flexGrow: 2 }}><b>0.2</b><span>DQN</span></div>
        </div>
      );
  }
}

const newTab = (href: string) => (href.startsWith("http") || /\.(pdf|xml|yml|md|jpg)$/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {});

export function Skills() {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const items = Array.from(list.current?.children ?? []);
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(items.indexOf(e.target))),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="skills" className="hx-skills hx-band">
      <Chapter title="Security roles, and the work behind each one" join={[0.95, 0.66]} art={<RoleStacks />}>
        <p>{roles.length} roles. Each one says how I did the work, whether I built it, tested it in my lab or am still learning it, and links to the proof.</p>
      </Chapter>
      <nav className="hx-roles" aria-label="Security roles">
        {roleGroups.map((g) => (
          <div key={g.name}>
            <h3>{g.name}</h3>
            <ul>
              {g.roles.map((id) => {
                const r = roles.find((x) => x.id === id)!;
                return <li key={id}><a href={`#skill-${id}`}><b>{r.name}</b><span>{r.basis}</span></a></li>;
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="hx-skillgrid">
        <aside><SystemMap active={roles[active].nodes} /></aside>
        <div ref={list} className="hx-skilllist">
          {roles.map((s, i) => (
            <article key={s.id} id={`skill-${s.id}`} className={i === active ? "on" : ""}>
              <h3><Scramble text={s.name} /></h3>
              <p className="basis">{s.basis}</p>
              <p>{s.summary}</p>
              <Exhibit id={s.id} />
              <ul className="hx-tools" aria-label={`Tools and methods for ${s.name}`}>{s.tools.map((t) => <li key={t}>{t}</li>)}</ul>
              <p className="hx-proof">{s.proof.map((p) => <a key={p.label} href={p.href} {...newTab(p.href)}>{p.label}</a>)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
