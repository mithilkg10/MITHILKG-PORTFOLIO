import type { MapNode } from "@/lib/data/homeData";

type Box = { id: MapNode; x: number; y: number; w: number; title: string; sub: string };

const boxes: Box[] = [
  { id: "kali", x: 20, y: 44, w: 146, title: "Kali", sub: "Request source" },
  { id: "windows", x: 187, y: 44, w: 146, title: "Windows", sub: "Endpoint" },
  { id: "webapp", x: 354, y: 44, w: 146, title: "Lab web app", sub: "Built to be broken" },
  { id: "telemetry", x: 104, y: 164, w: 229, title: "Endpoint telemetry", sub: "Sysmon, Security, PowerShell" },
  { id: "applog", x: 354, y: 164, w: 146, title: "Request log", sub: "Application JSON" },
  { id: "wazuh", x: 104, y: 284, w: 146, title: "Wazuh", sub: "1 custom rule" },
  { id: "sigma", x: 297, y: 284, w: 146, title: "Sigma", sub: "10 written, 7 matched" },
  { id: "vyomrix", x: 187, y: 404, w: 170, title: "VYOMRIX", sub: "Cases and response" },
  { id: "report", x: 187, y: 508, w: 170, title: "Case report", sub: "Timeline to retest" },
  { id: "medtechnx", x: 20, y: 640, w: 146, title: "MedTechnX", sub: "Four-router network" },
  { id: "abhedya", x: 187, y: 640, w: 146, title: "ABHEDYA", sub: "AI scoring, honeypot" },
  { id: "veto", x: 354, y: 640, w: 146, title: "Veto", sub: "Fraud triage" },
];

const wires: { from: MapNode; to: MapNode; d: string }[] = [
  { from: "kali", to: "webapp", d: "M93 44V22H427V44" },
  { from: "windows", to: "telemetry", d: "M260 100V164" },
  { from: "webapp", to: "applog", d: "M427 100V164" },
  { from: "telemetry", to: "wazuh", d: "M177 220V284" },
  { from: "telemetry", to: "sigma", d: "M315 220V284" },
  { from: "applog", to: "sigma", d: "M427 220V284" },
  { from: "wazuh", to: "vyomrix", d: "M177 340V372H240V404" },
  { from: "sigma", to: "vyomrix", d: "M370 340V372H304V404" },
  { from: "vyomrix", to: "report", d: "M272 460V508" },
];

export function SystemMap({ active }: { active: MapNode[] }) {
  const on = new Set(active);
  return (
    <svg className="hx-map" viewBox="0 0 520 712" role="img" aria-label="System map. Kali and Windows machines produce telemetry, Wazuh and Sigma detect it, VYOMRIX turns it into a case, and the case ends in a report. MedTechnX, ABHEDYA and Veto are separate builds.">
      {wires.map((w) => (
        <path key={w.from + w.to} d={w.d} className={on.has(w.from) && on.has(w.to) ? "wire on" : "wire"} />
      ))}
      {boxes.map((b) => (
        <g key={b.id} className={on.has(b.id) ? "node on" : "node"} transform={`translate(${b.x} ${b.y})`}>
          <rect width={b.w} height="56" rx="6" />
          <text x="12" y="24" className="t">{b.title}</text>
          <text x="12" y="43" className="s">{b.sub}</text>
        </g>
      ))}
      <path className="rule" d="M20 604H188M332 604H500" />
      <text x="260" y="609" textAnchor="middle" className="s">Separate builds</text>
    </svg>
  );
}
