"use client";

import { useState } from "react";

/** Rule ids, weights, curve and thresholds are the published rule set v1 from VETO/src/engine. */
const rules = [
  { id: "P01", name: "First payment to this account", w: 10 },
  { id: "P02", name: "Amount far above normal", w: 18 },
  { id: "P06", name: "Takes 70% of the balance", w: 12 },
  { id: "P08", name: "Payee added minutes ago", w: 8 },
  { id: "Y01", name: "Payee name does not match", w: 14 },
  { id: "Y03", name: "Receiving account newly opened", w: 12 },
  { id: "S01", name: "New device", w: 12 },
  { id: "S03", name: "Recent SIM swap", w: 20 },
  { id: "S04", name: "Remote access tool active", w: 24 },
  { id: "S05", name: "Customer is on a call", w: 12 },
  { id: "T01", name: "Established payee", w: -20 },
  { id: "T02", name: "Trusted device", w: -8 },
];
const presets = [
  { name: "Caller posing as the bank", on: ["P01", "P02", "P08", "Y03", "S04", "S05"] },
  { name: "Stolen phone number", on: ["P01", "P06", "S01", "S03"] },
  { name: "First payment to a builder", on: ["P01", "P02", "T02"] },
  { name: "Monthly rent", on: ["T01", "T02"] },
];
const CURVE = 42, MEDIUM = 40, HIGH = 75;

export function VetoModel() {
  const [on, setOn] = useState<string[]>(presets[0].on);
  const [large, setLarge] = useState(false);
  const fired = rules.filter((r) => on.includes(r.id));
  const raw = fired.reduce((sum, r) => sum + r.w, 0);
  const score = raw <= 0 ? 0 : Math.round(100 * (1 - Math.exp(-raw / CURVE)));
  const band = score >= HIGH ? "high" : score >= MEDIUM ? "medium" : "low";
  const outcome = {
    high: ["Payment held", large ? "An investigator decides, and a second person must approve because it is above £10,000." : "The money stays put until an investigator decides."],
    medium: ["Customer is asked", large ? "The customer sees one scam question. A person reviews it, with a second approval above £10,000." : "The customer sees one scam question and a person reviews the payment."],
    low: ["Payment sent", "Nothing suspicious enough to interrupt the customer."],
  }[band];
  const same = (p: string[]) => p.length === on.length && p.every((x) => on.includes(x));
  const flip = (id: string) => setOn(on.includes(id) ? on.filter((x) => x !== id) : [...on, id]);
  const arc = "M20 120A100 100 0 0 1 220 120";

  return (
    <div className={`hx-model hx-vetomodel ${band}`}>
      <div className="hx-chips" role="group" aria-label="Example payments">
        {presets.map((p) => <button key={p.name} type="button" aria-pressed={same(p.on)} onClick={() => setOn(p.on)}>{p.name}</button>)}
      </div>
      <div className="hx-vetobody">
        <fieldset>
          <legend>What Veto sees</legend>
          {rules.map((r) => (
            <label key={r.id} className={r.w < 0 ? "trust" : ""}>
              <input type="checkbox" checked={on.includes(r.id)} onChange={() => flip(r.id)} />
              <span>{r.name}</span><code>{r.w > 0 ? `+${r.w}` : `−${-r.w}`}</code>
            </label>
          ))}
        </fieldset>
        <div className="hx-gauge">
          <svg viewBox="0 0 240 134" role="img" aria-label={`Risk score ${score} out of 100`}>
            <path d={arc} pathLength="100" className="track" />
            <path d={arc} pathLength="100" className="fill" strokeDasharray={`${score} 200`} />
            {[MEDIUM, HIGH].map((v) => {
              const a = Math.PI * (1 - v / 100), c = Math.cos(a), s = Math.sin(a);
              return <path key={v} className="tick" d={`M${120 + 84 * c} ${120 - 84 * s}L${120 + 116 * c} ${120 - 116 * s}`} />;
            })}
            <text x="120" y="112">{score}</text>
          </svg>
          <div role="status"><h4>{outcome[0]}</h4><p>{outcome[1]}</p></div>
          <label className="amount"><input type="checkbox" checked={large} onChange={() => setLarge(!large)} /><span>The payment is above £10,000</span></label>
        </div>
      </div>
      <p className="hx-hint">12 of the 35 published rules, with the real scoring formula. The two marks are the review and hold thresholds, 40 and 75.</p>
    </div>
  );
}
