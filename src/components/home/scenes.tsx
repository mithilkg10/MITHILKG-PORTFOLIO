import type { CSSProperties, ReactNode } from "react";
import { certifications } from "@/lib/data/resume";
import { Certificate } from "./Certificate";

/** Seconds before a part of the drawing appears. */
const after = (d: number) => ({ "--d": `${d.toFixed(2)}s` }) as CSSProperties;
const pts = (list: number[][]) => list.map((p) => p.map((n) => n.toFixed(1)).join()).join(" ");

function Art({ children }: { children: ReactNode }) {
  return <svg className="hx-art" viewBox="0 0 560 440" aria-hidden="true">{children}</svg>;
}
/** A line that draws itself, over a wider faint copy that reads as its glow. */
function Wire({ d, tone = "ice", at = 0 }: { d: string; tone?: "ice" | "hot"; at?: number }) {
  return <g className={tone} style={after(at)}><path className="halo" d={d} pathLength={1} /><path className="wire" d={d} pathLength={1} /></g>;
}
/** An isometric block whose top is centred on x, y. */
function Block({ x, y, w, h, className = "", children, at = 0 }: { x: number; y: number; w: number; h: number; className?: string; children?: ReactNode; at?: number }) {
  const d = w / 2;
  return (
    <g className={`block ${className}`} style={after(at)}>
      <polygon className="left" points={pts([[x - w, y], [x, y + d], [x, y + d + h], [x - w, y + h]])} />
      <polygon className="right" points={pts([[x + w, y], [x, y + d], [x, y + d + h], [x + w, y + h]])} />
      <polygon className="top" points={pts([[x, y - d], [x + w, y], [x, y + d], [x - w, y]])} />
      {children}
    </g>
  );
}

/** Three steps up: degree, space agency, master's. */
export function Journey() {
  return (
    <Art>
      <Wire d="M20 424 Q60 400 100 330 Q180 330 274 224 Q370 220 450 112 L540 40" tone="hot" at={0.9} />
      <Block x={100} y={330} w={74} h={60} at={0.1}><path className="icon" d="M100 306l30 13-30 13-30-13zM80 325v12c10 9 30 9 40 0v-12M130 319v16" /></Block>
      <Block x={274} y={224} w={74} h={166} at={0.4}><path className="icon" d="M262 212l12-12 14 14-12 12zM260 210l-15-15-10 10 15 15M290 216l15 15-10 10-15-15M280 204l8-8M286 190a10 10 0 0 1 8 8" /></Block>
      <Block x={450} y={112} w={74} h={278} className="hot" at={0.7}><path className="icon" d="M450 82l22 9v15c0 14-10 22-22 28-12-6-22-14-22-28V91zM441 107l7 7 12-13" /></Block>
      <g className="tell" style={after(1.2)}><text x="100" y="272">B.Tech</text><text x="100" y="291" className="sub">2022 to 2026</text></g>
      <g className="tell" style={after(1.7)}><text x="274" y="164">ISRO LEOS</text><text x="274" y="183" className="sub">Intern, 2025</text></g>
      <g className="tell" style={after(2.2)}><text x="450" y="42">Warwick MSc</text><text x="450" y="61" className="sub">Now</text></g>
    </Art>
  );
}

const RULES = 39, fired = new Set([4, 5, 13, 22, 23, 31]);
const bars = Array.from({ length: RULES }, (_, i) => {
  const a = (i / RULES) * Math.PI * 2;
  return { i, x: 280 + Math.cos(a) * 168, y: 236 + Math.sin(a) * 84, h: fired.has(i) ? 92 : 26 + ((i * 17) % 23) };
}).sort((a, b) => a.y - b.y);

/** Logs flow into a ring of 39 rules and leave as one incident. */
export function Rules() {
  const bar = (b: (typeof bars)[number]) => (
    <g key={b.i} className={fired.has(b.i) ? "bar hot" : "bar"} style={after(0.3 + b.i * 0.035)}>
      <path className="halo" d={`M${b.x.toFixed(1)} ${b.y.toFixed(1)}v${-b.h}`} /><path d={`M${b.x.toFixed(1)} ${b.y.toFixed(1)}v${-b.h}`} />
    </g>
  );
  return (
    <Art>
      <ellipse className="plate" cx="280" cy="236" rx="204" ry="102" /><ellipse className="ring" cx="280" cy="236" rx="168" ry="84" />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} className="flow" style={after(i * -0.7)} d={`M-10 ${120 + i * 44} C90 ${120 + i * 44} 130 ${216 + i * 8} 262 ${228 + i * 4}`} />)}
      {bars.filter((b) => b.y < 236).map(bar)}
      <Block x={280} y={214} w={44} h={26} className="hot" at={1.8}><path className="icon" d="M280 194l17 29h-34zM280 204v8M280 217v1" /></Block>
      {bars.filter((b) => b.y >= 236).map(bar)}
      <Wire d="M320 232 C400 262 420 372 480 372 L570 372" tone="hot" at={2.3} />
      <g className="tell" style={after(0.2)}><text x="14" y="92" className="start">Logs in</text></g>
      <g className="tell" style={after(1.2)}><text x="280" y="376">39 rules</text></g>
      <g className="tell" style={after(2.8)}><text x="546" y="404" className="end">One incident out</text></g>
    </Art>
  );
}

const files: [name: string, id: string, icon: string][] = [
  ["Brute force", "T1110", "M-5-3a7 7 0 1 1 7 7L-10 16h-6v-6zM4-6v.5"],
  ["PowerShell", "T1059.001", "M-14-10l11 10-11 10M1 11h14"],
  ["Scheduled task", "T1053.005", "M0-15a15 15 0 1 0 .1 0M0-8V1l7 5"],
  ["Credentials", "Partial", "M-10-2h20v15h-20zM-6-2v-5a6 6 0 0 1 12 0v5"],
  ["Web attack", "SQL injection", "M-15-11h30v23h-30zM-15-4h30M-4 1l-4 3 4 3M4 1l4 3-4 3"],
  ["Data theft", "T1048.003", "M0-14V5M-7-2l7 7 7-7M-14 6v7h28V6"],
];

/** Six case plates on one trail. One is only partly proven, and says so. */
export function Cases() {
  const at = (i: number) => [96 + (i < 3 ? i : 5 - i) * 184, i < 3 ? 118 : 318];
  return (
    <Art>
      <Wire d="M-10 118H464C580 118 580 318 464 318H-10" tone="hot" at={0.2} />
      {files.map(([name, id, icon], i) => {
        const [x, y] = at(i), part = i === 3;
        return (
          <g key={name}>
            <Block x={x} y={y} w={68} h={20} className={part ? "hot" : ""} at={0.4 + i * 0.4}>
              <path className="icon" transform={`translate(${x} ${y - 4})`} d={icon} />
            </Block>
            <g className={part ? "stamp part" : "stamp"} style={after(1 + i * 0.4)}>
              <circle cx={x + 46} cy={y - 34} r="14" /><path d={part ? `M${x + 40} ${y - 34}h12` : `M${x + 40} ${y - 34}l4 5 8-9`} />
            </g>
            <g className="tell" style={after(0.7 + i * 0.4)}><text x={x} y={y + 80}>{name}</text><text x={x} y={y + 99} className="sub">{id}</text></g>
          </g>
        );
      })}
    </Art>
  );
}

const missed = new Set([27, 54, 81]);

/** One hundred tiles, one for each pound of fraud. Three get through. */
export function Pounds() {
  return (
    <Art>
      {Array.from({ length: 100 }, (_, n) => {
        const i = n % 10, j = Math.floor(n / 10), out = missed.has(n);
        return <Block key={n} x={280 + (i - j) * 26} y={104 + (i + j) * 13 + (out ? -34 : 0)} w={22} h={out ? 46 : 12} className={out ? "hot" : "calm"} at={(i + j) * 0.07 + (out ? 1.4 : 0)} />;
      })}
      <g className="tell" style={after(1.8)}><text x="280" y="46">Every tile is £1 of every £100 of fraud</text></g>
      <g className="tell" style={after(2.2)}><text x="60" y="404" className="start cool">97 flagged</text><text x="500" y="404" className="end warm">3 missed</text></g>
    </Art>
  );
}

const cell = (x: number, y: number, r: number) => Array.from({ length: 6 }, (_, k) => [x + Math.cos(k * Math.PI / 3) * r, y + Math.sin(k * Math.PI / 3) * r * 0.56]);

/** Three models agree on a score, and the suspect lands in a honeycomb. */
export function Hive() {
  const cells = [[0, 0], [0, -1], [0, 1], [1, -0.5], [1, 0.5], [-1, -0.5], [-1, 0.5]].map(([a, b]) => [400 + a * 69, 250 + b * 45]).sort((a, b) => a[1] - b[1]);
  const models = ["XGBoost", "CNN-LSTM", "Deep Q-Network"];
  return (
    <Art>
      {models.map((m, i) => (
        <g key={m}>
          <Wire d={`M118 ${76 + i * 128} C230 ${76 + i * 128} 220 212 ${i === 1 ? 300 : 320} 212 L400 236`} at={0.8 + i * 0.3} />
          <Block x={78} y={76 + i * 128} w={44} h={16} at={0.1 + i * 0.3}>
            <path className="icon" transform={`translate(78 ${74 + i * 128})`} d={["M0-12V-4M0-4l-11 9M0-4l11 9M-11 5v6M11 5v6", "M-14-3L0-10 14-3 0 4zM-14 3L0 10 14 3M-14 9L0 16 14 9", "M11-6A13 10 0 1 0 13 4M13-11l-1 7-7-1"][i]} />
          </Block>
          <g className="tell" style={after(0.4 + i * 0.3)}><text x="78" y={132 + i * 128}>{m}</text></g>
        </g>
      ))}
      {cells.map(([x, y], i) => {
        const mid = x === 400 && y === 250, top = cell(x, y - (mid ? 0 : 26), 42), low = cell(x, y, 42);
        return (
          <g key={i} className={mid ? "block hot" : "block"} style={after(1.6 + i * 0.12)}>
            {!mid && [0, 1, 2].map((k) => <polygon key={k} className={k === 0 ? "right" : "left"} points={pts([top[k], top[k + 1], low[k + 1], low[k]])} />)}
            <polygon className="top" points={pts(top)} />
          </g>
        );
      })}
      <g className="tell" style={after(2.8)}><text x="400" y="256" className="warm">Trapped</text></g>
      <g className="tell" style={after(2.4)}><text x="400" y="372">A decoy, not the real network</text></g>
    </Art>
  );
}

/** The nine certificates as a wall. */
export function Wall() {
  return <div className="hx-wall" aria-hidden="true"><div>{certifications.map((c, i) => <span key={c.id} style={after(0.1 + i * 0.13)}><Certificate of={c} sizes="200px" eager /></span>)}</div></div>;
}
