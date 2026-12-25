"use client";

import { useEffect, useRef, useState } from "react";

/**
 * MedTechnX access policy as a working map. Results come from Table 1 and the tests in the
 * public report; each one says whether it was tested or follows from the written policy.
 */
type Zone = "dev" | "qa" | "it" | "fin" | "hr" | "exec" | "servers" | "files" | "train" | "conf" | "net";
type Router = "core" | "tech" | "biz" | "serv";
type Id = Zone | Router | "mgmt";

const names: Record<Id, string> = {
  dev: "Development", qa: "QA", it: "IT", fin: "Finance", hr: "HR", exec: "Executive",
  servers: "Web server", files: "File server", train: "Training lab", conf: "Conference", net: "Partner site",
  mgmt: "RADIUS", core: "R-CORE", tech: "R-TECH", biz: "R-BUSINESS", serv: "R-SERVICES",
};
const subnets: Partial<Record<Id, string>> = {
  dev: "172.16.10.0/25", qa: "172.16.10.128/26", it: "172.16.11.64/27", fin: "172.16.10.192/26", hr: "172.16.11.0/26",
  exec: "172.16.11.96/27", servers: "172.16.11.131", files: "172.16.11.146", train: "172.16.11.192/28",
  conf: "172.16.11.180", net: "8.20.1.10", mgmt: "172.16.11.162",
};
const home: Record<Zone, Router> = {
  dev: "tech", qa: "tech", it: "tech", fin: "biz", hr: "biz", exec: "biz",
  servers: "serv", files: "serv", train: "serv", conf: "core", net: "core",
};
const sources: Zone[] = ["dev", "qa", "it", "fin", "hr", "exec", "train"];
const departments: Zone[] = ["dev", "qa", "it", "fin", "hr", "exec"];
const peers: Partial<Record<Zone, Zone[]>> = { dev: ["qa"], qa: ["dev"], fin: ["hr"], hr: ["fin"], exec: ["hr", "fin"], it: ["dev", "qa", "fin", "hr", "exec"] };
const tested = new Set(["dev>qa", "fin>hr", "fin>qa", "dev>servers", "fin>servers", "dev>net", "train>servers", "train>files",
  ...departments.flatMap((d) => [`${d}>conf`, `${d}>train`])]);
const traffic: Partial<Record<Zone, string>> = { servers: "open the internal web page", files: "transfer a file", net: "open the partner web page" };

function decide(from: Zone, to: Zone): { ok: boolean; at: Router; why: string } {
  if (from === "train") {
    return to === "servers"
      ? { ok: true, at: "serv", why: "The training zone may use the DHCP, web and mail servers." }
      : { ok: false, at: "serv", why: "The training zone may only reach the DHCP, web and mail servers." };
  }
  if (to === "train") {
    const ok = ["dev", "qa", "exec"].includes(from);
    return { ok, at: "serv", why: ok ? "The training access list on R-SERVICES permits this subnet." : "The training access list on R-SERVICES permits only Development, QA and Executive." };
  }
  if (!departments.includes(to)) return { ok: true, at: home[to], why: "Every department may use this shared service." };
  const ok = !!peers[from]?.includes(to);
  return { ok, at: home[from], why: ok ? "The access policy allows these two departments to talk." : `The access list on ${names[home[from]]} has no rule that allows it.` };
}

const wide: Record<Id, [number, number]> = {
  net: [500, 34], core: [500, 134], mgmt: [250, 134], conf: [750, 134], tech: [156, 250], biz: [500, 250], serv: [844, 250],
  dev: [51, 372], qa: [156, 372], it: [261, 372], fin: [395, 372], hr: [500, 372], exec: [605, 372],
  servers: [739, 372], files: [844, 372], train: [949, 372],
};
const narrow: Record<Id, [number, number]> = {
  net: [180, 30], core: [180, 118], mgmt: [55, 118], conf: [305, 118], tech: [55, 222], biz: [180, 222], serv: [305, 222],
  dev: [55, 312], qa: [55, 372], it: [55, 432], fin: [180, 312], hr: [180, 372], exec: [180, 432],
  servers: [305, 312], files: [305, 372], train: [305, 432],
};
const wires: [Id, Id][] = [["net", "core"], ["mgmt", "core"], ["core", "conf"], ["core", "tech"], ["core", "biz"], ["core", "serv"],
  ["tech", "dev"], ["tech", "qa"], ["tech", "it"], ["biz", "fin"], ["biz", "hr"], ["biz", "exec"], ["serv", "servers"], ["serv", "files"], ["serv", "train"]];

function route(from: Zone, to: Zone, stop: Router | null): Id[] {
  const path: Id[] = [from, home[from]];
  if (home[from] !== home[to]) {
    if (home[from] !== "core") path.push("core");
    if (home[to] !== "core") path.push(home[to]);
  }
  path.push(to);
  return stop ? path.slice(0, path.indexOf(stop) + 1) : path;
}

export function NetworkModel() {
  const [from, setFrom] = useState<Zone>("fin");
  const [to, setTo] = useState<Zone>("qa");
  const [send, setSend] = useState(0);
  const [small, setSmall] = useState(false);
  const [radius, setRadius] = useState(true);
  const motion = useRef<SVGAnimateMotionElement>(null);
  const fade = useRef<SVGAnimateElement>(null);

  useEffect(() => {
    const q = window.matchMedia("(max-width: 860px)");
    const set = () => setSmall(q.matches);
    set();
    q.addEventListener("change", set);
    return () => q.removeEventListener("change", set);
  }, []);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    motion.current?.beginElement();
    fade.current?.beginElement();
  }, [from, to, send, small]);

  const at = small ? narrow : wide;
  const [w, h] = small ? [104, 44] : [98, 52];
  // Elbow joints on wide screens, straight stacks on narrow ones.
  const link = (a: Id, b: Id) => {
    const [x1, y1] = at[a], [x2, y2] = at[b];
    if (x1 === x2 || y1 === y2) return `L${x2} ${y2}`;
    const mid = (y1 + y2) / 2;
    return `L${x1} ${mid}L${x2} ${mid}L${x2} ${y2}`;
  };
  const draw = (ids: Id[]) => `M${at[ids[0]].join(" ")}` + ids.slice(1).map((id, i) => link(ids[i], id)).join("");

  const result = decide(from, to);
  const path = draw(route(from, to, result.ok ? null : result.at));
  const isTested = tested.has(`${from}>${to}`);
  const choose = (z: Zone) => { if (z !== from) { setTo(z); setSend(send + 1); } };
  const [bx, by] = at[result.at];

  return (
    <div className="hx-model hx-netmodel">
      <div className="hx-chips" role="group" aria-label="Send traffic from">
        <span>Send from</span>
        {sources.map((z) => (
          <button key={z} type="button" aria-pressed={z === from} onClick={() => { setFrom(z); if (z === to) setTo("servers"); setSend(send + 1); }}>{names[z]}</button>
        ))}
      </div>
      <p className="hx-hint">Now press any place on the map. Solid outlines are allowed, dashed ones are blocked.</p>
      <svg viewBox={small ? "0 0 360 462" : "0 0 1000 410"} role="group" aria-label="Network map">
        {wires.map(([a, b]) => <path key={a + b} className="wire" d={draw([a, b])} />)}
        <path className={result.ok ? "route" : "route no"} d={path} />
        {(Object.keys(at) as Id[]).map((id) => {
          const zone = id in home ? (id as Zone) : null;
          const target = zone && zone !== from;
          const cls = !zone ? (id === "mgmt" ? "aux" : id === result.at ? (result.ok ? "router" : "router stop") : "router")
            : zone === from ? "from" : `${decide(from, zone).ok ? "yes" : "no"}${zone === to ? " to" : ""}`;
          return (
            <g key={id} className={cls} transform={`translate(${at[id][0] - w / 2} ${at[id][1] - h / 2})`}
              {...(target ? {
                role: "button", tabIndex: 0, "aria-pressed": zone === to, "aria-label": `Send to ${names[id]}`,
                onClick: () => choose(zone),
                onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(zone); } },
              } : {})}>
              <rect width={w} height={h} rx={zone ? 6 : 26} />
              <text x={w / 2} y={small || !subnets[id] ? h / 2 + 5 : h / 2 - 2}>{names[id]}</text>
              {!small && subnets[id] && <text className="s" x={w / 2} y={h / 2 + 15}>{subnets[id]}</text>}
            </g>
          );
        })}
        <circle className={result.ok ? "packet" : "packet no"} r="8" opacity="0">
          <animateMotion ref={motion} dur="1.1s" begin="indefinite" fill="freeze" path={path} calcMode="linear" />
          <animate ref={fade} attributeName="opacity" values="1;1;0" keyTimes="0;.85;1" dur="1.1s" begin="indefinite" fill="freeze" />
        </circle>
        {!result.ok && <g className="cross" transform={`translate(${bx + w / 2 - 4} ${by - h / 2 + 4})`}><circle r="13" /><path d="M-5-5 5 5M5-5-5 5" /></g>}
      </svg>
      <div className={result.ok ? "hx-verdict big" : "hx-verdict big no"} role="status">
        <b>{result.ok ? "Allowed" : "Blocked"}</b>
        <p>{names[from]} tries to {traffic[to] ?? `ping ${names[to]}`}. {result.why}</p>
        <small>{isTested ? "Tested in the report" : "From the written access policy"}</small>
      </div>
      <div className="hx-radius">
        <div>
          <h4>What if the login server fails?</h4>
          <p role="status">{radius
            ? "An IT administrator connects over SSH version 2. The router checks the name and password with the RADIUS server. Telnet is refused."
            : "The RADIUS server does not answer, so the router falls back to its own local accounts and administrators keep access."}</p>
        </div>
        <ol aria-hidden="true">
          <li>IT PC</li><li>Any router</li><li className={radius ? "" : "down"}>{radius ? "RADIUS server" : "RADIUS stopped"}</li>
          <li className="end">{radius ? "RADIUS login" : "Local login"}</li>
        </ol>
        <button type="button" aria-pressed={!radius} onClick={() => setRadius(!radius)}>{radius ? "Stop the RADIUS server" : "Start it again"}</button>
      </div>
    </div>
  );
}
