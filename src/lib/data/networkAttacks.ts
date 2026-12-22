/**
 * Four attacks on the MedTechnX design, worked out from the access rules in the public report:
 * Table 1 (who may reach whom), the R-CORE zone pairs and the training lab access list.
 * An attack "reaches" a place when the rules let its traffic through. It is a model, not a test result.
 */
export type Place = "attacker" | "dev" | "qa" | "it" | "fin" | "hr" | "exec" | "dhcp" | "web" | "mail" | "files" | "train" | "conf" | "radius";
/** The RADIUS server is drawn but not counted, because the report does not state who may reach it. */
export const targets: Place[] = ["dev", "qa", "it", "fin", "hr", "exec", "dhcp", "web", "mail", "files", "train", "conf"];

const shared: Place[] = ["dhcp", "web", "mail", "files", "conf"];
export interface Attack { title: string; text: string; from: Place; gate: "core" | "biz" | "tech" | "serv"; reached: Place[] }

export const attacks: Attack[] = [
  { title: "Internet scan", text: "Only inbound mail is let in. R-CORE drops everything else aimed inside.", from: "attacker", gate: "core", reached: ["mail"] },
  { title: "Stolen HR laptop", text: "It gets HR's own access: Finance and the shared services. R-BUSINESS blocks the rest.", from: "hr", gate: "biz", reached: ["fin", ...shared] },
  { title: "Infected training PC", text: "The lab may use three shared servers and nothing more. R-SERVICES stops it there.", from: "train", gate: "serv", reached: ["dhcp", "web", "mail"] },
  { title: "Compromised developer", text: "QA, the training lab and shared services are open to it. HR and Finance are not.", from: "dev", gate: "tech", reached: ["qa", "train", ...shared] },
];

export const score = (a: Attack) => {
  const others = targets.filter((x) => x !== a.from);
  return { reached: a.reached.length, stopped: others.length - a.reached.length };
};
