"use client";

import { useState } from "react";

/** Weights and the default threshold are from backend/hybrid_decision.py and app.py. */
export function AbhedyaModel() {
  const [xgb, setXgb] = useState(0.82);
  const [cnn, setCnn] = useState(0.74);
  const [dqn, setDqn] = useState(true);
  const [limit, setLimit] = useState(0.65);
  const parts = [0.4 * xgb, 0.4 * cnn, dqn ? 0.2 : 0];
  const score = parts[0] + parts[1] + parts[2];
  const trap = score >= limit - 1e-9;
  const slider = (id: string, label: string, value: number, set: (n: number) => void) => (
    <label htmlFor={id}><span>{label}</span><output>{value.toFixed(2)}</output>
      <input id={id} type="range" min="0" max="1" step="0.01" value={value} onChange={(e) => set(Number(e.target.value))} />
    </label>
  );
  return (
    <div className={trap ? "hx-model hx-ai trap" : "hx-model hx-ai"}>
      <svg viewBox="0 0 560 190" role="img" aria-label={trap ? "Traffic is redirected to the honeypot" : "Traffic is recorded on the dashboard"}>
        <path className="wire on" d="M118 95H164M262 95H308" />
        <path className={trap ? "wire" : "wire on"} d="M406 95H424V42H442" />
        <path className={trap ? "wire hot" : "wire"} d="M406 95H424V148H442" />
        {([["Packets", 10, 71, 108, ""], ["Kafka", 164, 71, 98, ""], ["Score", 308, 71, 98, "core"], ["Dashboard", 442, 18, 108, trap ? "" : "lit"], ["Honeypot", 442, 124, 108, trap ? "hot" : ""]] as const).map(([name, x, y, w, c]) => (
          <g key={name} className={c}><rect x={x} y={y} width={w} height="48" rx="6" />
            <text x={x + w / 2} y={y + 30}>{name === "Score" ? score.toFixed(2) : name}</text></g>
        ))}
      </svg>
      <div className="hx-mix" aria-hidden="true">
        {parts.map((p, i) => <i key={i} style={{ width: `${p * 100}%` }} />)}
        <b style={{ left: `${limit * 100}%` }} />
      </div>
      <p className="hx-verdict" role="status"><b>{trap ? "Sent to the honeypot." : "Logged, no action."}</b> The score is {score.toFixed(2)} and the threshold is {limit.toFixed(2)}.</p>
      <div className="hx-sliders">
        {slider("ab-xgb", "XGBoost, counts for 40%", xgb, setXgb)}
        {slider("ab-cnn", "CNN-LSTM, counts for 40%", cnn, setCnn)}
        {slider("ab-limit", "Threshold", limit, setLimit)}
        <label className="check"><input type="checkbox" checked={dqn} onChange={() => setDqn(!dqn)} /><span>Deep Q-Network says act, counts for 20%</span></label>
      </div>
    </div>
  );
}
