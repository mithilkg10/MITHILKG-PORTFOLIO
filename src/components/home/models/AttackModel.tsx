"use client";

import { useEffect, useState } from "react";
import { scenarios, type AttackStep, type Response, type Scenario } from "@/lib/data/attackScenarios";

type Taken = Record<string, number>;
type State = "waiting" | "done" | "stopped" | "never";
const SPEED = 4;
const key = (r: Response) => `${r.action}:${r.target}`;

/** Same gates as VYOMRIX: a response stops a step if it is in force before the step finishes. */
function blockedAt(s: Scenario, step: AttackStep, taken: Taken): { at: number; why: string } | null {
  const end = step.at + (step.span ?? 1);
  const hits: { at: number; why: string }[] = [];
  const add = (k: string, why: string) => { if (taken[k] !== undefined && taken[k] < end) hits.push({ at: Math.max(taken[k], step.at), why }); };
  step.hosts?.forEach((h) => add(`isolate_host:${h}`, `${h} is isolated`));
  if (step.account) {
    add(`disable_account:${step.account}`, "The account is disabled");
  }
  if (step.label === "PsExec to the file server") add("disable_account:CORP\\svc_backup", "The stolen account is disabled");
  if (step.label === "deploy password guessed") add("disable_account:deploy", "The account is disabled");
  const viaWeb = s.id === "web-compromise" && step.at > 2 && step.at < 38;
  if (step.attackerIp || viaWeb) add("block_ip:attacker", "The attacker is blocked at the edge");
  if (viaWeb && step.at < 32) add("waf_mode:api-staging-01", "The WAF returns 403");
  return hits.sort((a, b) => a.at - b.at)[0] ?? null;
}

export function AttackModel() {
  const [pick, setPick] = useState(0);
  const s = scenarios[pick];
  const last = s.steps[s.steps.length - 1];
  const end = last.at + (last.span ?? 1) + 1;
  // Opens on a finished run, so the whole attack is readable before anyone presses play.
  const [run, setRun] = useState<{ t: number; playing: boolean; taken: Taken }>({ t: Infinity, playing: false, taken: {} });
  const t = Math.min(run.t, end);

  let broken = false;
  const steps = s.steps.map((step) => {
    if (broken) return { step, state: "never" as State, why: "Never runs" };
    const stop = blockedAt(s, step, run.taken);
    if (stop && t >= stop.at) { broken = true; return { step, state: "stopped" as State, why: stop.why }; }
    return { step, state: (t >= step.at ? "done" : "waiting") as State, why: "" };
  });
  const stopped = steps.find((x) => x.state === "stopped");
  const done = steps.filter((x) => x.state === "done");
  const finished = !!stopped || t >= end;
  const running = run.playing && !finished;
  const current = done[done.length - 1]?.step;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setRun((r) => ({ ...r, t: r.t + 0.1 * SPEED })), 100);
    return () => clearInterval(timer);
  }, [running]);

  const play = () => setRun({ t: 0, playing: true, taken: {} });
  const isolated = (h: string) => run.taken[`isolate_host:${h}`] !== undefined;

  return (
    <div className="hx-model hx-attack">
      <div className="hx-chips" role="group" aria-label="Attack scenario">
        {scenarios.map((x, i) => (
          <button key={x.id} type="button" aria-pressed={i === pick} onClick={() => { setPick(i); setRun({ t: Infinity, playing: false, taken: {} }); }}>{x.name}</button>
        ))}
      </div>

      <div className="hx-hosts" aria-hidden="true">
        <div className="attacker"><b>Attacker</b><code>{s.attacker}</code></div>
        {s.hosts.map((h, i) => {
          const hit = done.some((x) => x.step.host === h);
          const reached = i === 0 ? done.length > 0 : hit;
          return (
            <div key={h} className="hop">
              <i className={reached ? (running && current?.host === h ? "live" : "hit") : ""} />
              <div className={isolated(h) ? "safe" : hit ? "hit" : ""}>
                <b>{h}</b><span>{isolated(h) ? "Isolated" : hit ? "Compromised" : "Clean"}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="hx-controls">
        <button type="button" className="go" onClick={play}>{running ? "Restart" : "Play the attack"}</button>
        <span>Then respond while it runs:</span>
        {s.responses.map((r) => {
          const used = run.taken[key(r)] !== undefined;
          return (
            <button key={key(r)} type="button" disabled={!running || used} aria-pressed={used}
              onClick={() => setRun((x) => ({ ...x, taken: { ...x.taken, [key(r)]: x.t } }))}>{r.label}</button>
          );
        })}
      </div>

      <p className="hx-verdict" role="status">
        {stopped
          ? <><b>Attack stopped.</b> {stopped.why}, so &ldquo;{stopped.step.label}&rdquo; fails and the rest never runs.</>
          : finished
            ? <><b>{run.playing ? "No response, so the attack finished." : "This is the attack with no response."}</b> Press play and stop it before the last step.</>
            : <><b>{Math.floor(t)} seconds in.</b> {current ? `${current.label}. ${current.rules.length ? `Caught by: ${current.rules[0]}.` : "No rule fires here: the login looks normal."}` : "Waiting for the first event."}</>}
      </p>

      <ol style={{ "--n": s.steps.length } as React.CSSProperties}>
        {steps.map(({ step, state, why }) => (
          <li key={step.label} className={state}>
            <time>{step.at}s</time>
            <b>{step.label}</b>
            <code>{step.technique}</code>
            <small>{why || (step.rules[0] ?? "No rule fires")}</small>
          </li>
        ))}
      </ol>
    </div>
  );
}
