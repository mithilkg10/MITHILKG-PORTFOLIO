"use client";

import { attacks, score, type Attack } from "@/lib/data/networkAttacks";
import { Stage } from "./Stage";

const soc = () => import("./soc").then((m) => m.default);
const network = () => import("./network").then((m) => m.default);
const fraud = () => import("./fraud").then((m) => m.default);
const hive = () => import("./honeycomb").then((m) => m.default);
const chain = () => import("./chain").then((m) => m.default);

const doors = { core: "the core firewall", biz: "the Business router", serv: "the Services router", tech: "the Technical router" };
const origins = [["An attacker scans from the internet", "Outside"], ["An attacker is using a laptop in HR", "Business"], ["A training PC is infected", "Services"], ["A developer's computer is taken over", "Technical"]];
const phases = (a: Attack) => {
  const [what, where] = origins[attacks.indexOf(a)], { reached, stopped } = score(a);
  return [
    { from: 0, title: "The attack starts", text: `${what}. Look at the ${where} plate.` },
    { from: 0.26, title: "The rules decide", text: `Its traffic meets ${doors[a.gate]}, which checks who may talk to whom.` },
    { from: 0.62, title: `${reached} reached, ${stopped} stopped`, text: a.text },
  ];
};

export const SocStage = () => (
  <Stage load={soc} still={2} describe="Three rising plates. An attacker takes over two of eleven hosts. Events from every host pass 39 rule keys, the hostile ones light up and join into one incident beside an analyst, and the response seals both hosts."
    steps={[
      { title: "Collect", text: "11 computers send their logs. The attacker has already taken over two of them.", seconds: 8 },
      { title: "Detect", text: "39 rules test every event. The rules that match hostile events rise and light up.", seconds: 9 },
      { title: "Connect", text: "Separate alerts join into one incident, so the analyst sees one story.", seconds: 9 },
      { title: "Contain", text: "The analyst responds. Both computers are sealed and the attacker is cut off.", seconds: 10 },
    ]} />
);

export const NetworkStage = () => (
  <Stage load={network} still={1} className="tall" rail="attacks" steps={attacks.map((a) => ({ title: a.title, text: a.text, seconds: 12, score: score(a), phases: phases(a) }))}
    describe="The MedTechnX network as floating plates: the outside world, the core firewall, and three branches with departments, servers and a training lab. An attack runs along a thick glowing path, takes over what the access rules let it reach, and breaks against the firewall that stops it." />
);

export const FraudStage = () => (
  <Stage load={fraud} still={2} describe="Payments leave customers' phones and pass a circle of 35 bars, one for each scoring rule. Risky ones are led to an investigator's desk and held there. The rest reach the bank."
    steps={[
      { title: "Pay", text: "Customers send payments. Most are ordinary and should not be slowed down.", seconds: 8 },
      { title: "Score", text: "35 rules look at each payment. A taller bar counts for more, and four of them lower the risk.", seconds: 9 },
      { title: "Hold", text: "A risky payment is held before the money leaves.", seconds: 8 },
      { title: "Decide", text: "A person checks it. Genuine payments go on to the bank and fraud is refused.", seconds: 9 },
    ]} />
);

export const HiveStage = () => (
  <Stage load={hive} still={3} describe="Four plates. Packets leave a small network, stream through three lanes and reach a scoring plate, where a tree, a stack of layers and a learning loop fill a glass column. The score passes the limit, so the suspect is led into a honeycomb that closes around a decoy server and reports to the dashboard."
    steps={[
      { title: "Capture", text: "Every packet on the network is captured and streamed on through Kafka.", seconds: 8 },
      { title: "Score", text: "Three AI models vote and their votes fill one column. It reaches 0.82, above the 0.65 limit.", seconds: 10 },
      { title: "Trap", text: "The attacker is led away from the real network and into a decoy, called a honeypot.", seconds: 8 },
      { title: "Record", text: "The decoy logs everything they try and sends it to the dashboard.", seconds: 8 },
    ]} />
);

export const ChainStage = () => (
  <Stage load={chain} still={3} describe="Four plates. A trade leaves a company, passes six gates and becomes the newest block in a chained ledger. Someone edits an old block. A check steps along the chain, stops at that block and alerts the regulator."
    steps={[
      { title: "Check", text: "A company sends a trade. It must pass six checks, and each lamp lights as it does.", seconds: 11 },
      { title: "Seal", text: "The trade becomes a new block. SHA-256 ties it to the block before it.", seconds: 9 },
      { title: "Tamper", text: "Someone secretly edits an old record, and the pattern on its lid changes.", seconds: 8 },
      { title: "Verify", text: "A check walks the chain, stops at the edited block and warns the regulator.", seconds: 10 },
    ]} />
);
