"use client";

import { useEffect, useRef, useState } from "react";
import { logRows, skills, type SkillId } from "@/lib/data/homeData";
import { cases } from "@/app/lab/data";
import { SystemMap } from "./SystemMap";

/** Replays the logic of Wazuh rule 100201: five failed logons, one account, five minutes. */
function LogonTrigger() {
  const [count, setCount] = useState(0);
  const fired = count >= 5;
  return (
    <div className="hx-trigger">
      <div className="hx-slots" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => <i key={i} className={i < count ? (fired ? "hot" : "in") : ""} />)}
      </div>
      <p role="status">
        {fired
          ? <><b>Rule 100201 fired.</b> Level 10, mapped to T1110 Brute Force.</>
          : <><b>{count} of 5</b> failed logons for one account in five minutes.</>}
      </p>
      <button type="button" onClick={() => setCount(fired ? 0 : count + 1)}>
        {fired ? "Reset" : "Fail a logon"}
      </button>
    </div>
  );
}

function Exhibit({ id }: { id: SkillId }) {
  switch (id) {
    case "detection":
      return (
        <>
          <pre tabIndex={0} aria-label="Wazuh rule 100201">{`<rule id="100201" level="10"
      frequency="5" timeframe="300">
  <if_matched_sid>60122</if_matched_sid>
  <same_field>win.eventdata.targetUserName</same_field>
</rule>`}</pre>
          <LogonTrigger />
        </>
      );
    case "siem":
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
      <header className="hx-head">
        <h2>Skills, with the evidence attached</h2>
        <p>Each skill lights up the part of my work that proves it. Follow the link and check.</p>
      </header>
      <div className="hx-skillgrid">
        <aside><SystemMap active={skills[active].nodes} /></aside>
        <div ref={list} className="hx-skilllist">
          {skills.map((s, i) => (
            <article key={s.id} id={`skill-${s.id}`} className={i === active ? "on" : ""}>
              <h3>{s.name}</h3>
              <p>{s.summary}</p>
              <Exhibit id={s.id} />
              <ul className="hx-tools" aria-label={`Tools used for ${s.name.toLowerCase()}`}>{s.tools.map((t) => <li key={t}>{t}</li>)}</ul>
              <p className="hx-proof">
                {s.proof.map((p) => (
                  <a key={p.href} href={p.href} {...(p.href.startsWith("http") || /\.(pdf|xml|yml|md)$/.test(p.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{p.label}</a>
                ))}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
