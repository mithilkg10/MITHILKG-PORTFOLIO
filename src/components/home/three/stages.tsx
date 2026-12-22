"use client";

import { attacks, score } from "@/lib/data/networkAttacks";
import { Stage } from "./Stage";

const soc = () => import("./soc").then((m) => m.default);
const network = () => import("./network").then((m) => m.default);
const fraud = () => import("./fraud").then((m) => m.default);
const hive = () => import("./honeycomb").then((m) => m.default);
const chain = () => import("./chain").then((m) => m.default);

export const SocStage = () => (
  <Stage load={soc} still={2} describe="Three rising plates. An attacker takes over two of eleven hosts. Events from every host pass 39 rule keys, the hostile ones light up and join into one incident beside an analyst, and the response seals both hosts."
    steps={[
      { title: "Collect", text: "Windows, Linux, web and DNS events arrive from 11 hosts.", seconds: 5 },
      { title: "Detect", text: "39 rules test every event. The hostile ones light up.", seconds: 6 },
      { title: "Connect", text: "Separate alerts join into one incident with one story.", seconds: 6 },
      { title: "Contain", text: "The response cuts the attacker off from both machines.", seconds: 7 },
    ]} />
);

export const NetworkStage = () => (
  <Stage load={network} still={1} className="tall" rail="attacks" steps={attacks.map((a) => ({ title: a.title, text: a.text, seconds: 7.5, score: score(a) }))}
    describe="The MedTechnX network as floating plates: the outside world, the core firewall, and three branches with departments, servers and a training lab. An attack runs along a thick amber path, takes over what the access rules let it reach, and breaks against the firewall that stops it." />
);

export const FraudStage = () => (
  <Stage load={fraud} still={2} describe="Payments leave customers' phones and pass a circle of 35 bars, one for each scoring rule. Risky ones are led to an investigator's desk and held there. The rest reach the bank."
    steps={[
      { title: "Payments arrive", text: "Most are ordinary and should not be slowed down.", seconds: 5 },
      { title: "35 rules look", text: "Taller bars carry more weight. Blue ones build trust.", seconds: 6 },
      { title: "Risk is held", text: "Suspicious payments stop before the money leaves.", seconds: 6 },
      { title: "A person decides", text: "Genuine ones are released. Fraud is refused.", seconds: 6 },
    ]} />
);

export const HiveStage = () => (
  <Stage load={hive} still={3} className="square" describe="A field of honeycomb cells. A suspect crosses it, three cells rise to score it, and it is led into an amber honeypot cell that records it."
    steps={[
      { title: "Capture", text: "Packets cross the hive.", seconds: 5 },
      { title: "Score", text: "Three models vote.", seconds: 5 },
      { title: "Redirect", text: "A suspect is led away.", seconds: 6 },
      { title: "Record", text: "The decoy keeps notes.", seconds: 6 },
    ]} />
);

export const ChainStage = () => (
  <Stage load={chain} still={3} className="square" describe="A rising helix of linked blocks. A new trade locks onto the end, someone edits an old block, and the check climbing the chain stops at it."
    steps={[
      { title: "Trade", text: "A new block arrives.", seconds: 5 },
      { title: "Seal", text: "SHA-256 locks it on.", seconds: 6 },
      { title: "Tamper", text: "An old record is edited.", seconds: 5 },
      { title: "Verify", text: "The check stops there.", seconds: 6 },
    ]} />
);
