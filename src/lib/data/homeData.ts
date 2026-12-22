/** Homepage content. Every figure here is taken from a public repository or the preserved lab evidence. */

export const links = {
  vyomrixDemo: "https://vyomrix.vercel.app/demo-login",
  vyomrixCode: "https://github.com/mithilkg10/VYOMRIX",
  labCode: "https://github.com/mithilkg10/MKG-Cyber-Defense-Lab",
  vetoDemo: "https://veto-six.vercel.app",
  vetoCode: "https://github.com/mithilkg10/VETO",
  abhedyaCode: "https://github.com/mithilkg10/Multi-Agent-AI-Cyber-Defense-Framework",
  carbonDemo: "https://carbon-ex-platform.vercel.app/login",
  carbonCode: "https://github.com/mithilkg10/CARBON-EX-PLATFORM",
};

/** Ids of nodes in the system map that light up while a skill is being read. */
export type MapNode =
  | "kali" | "windows" | "webapp" | "telemetry" | "applog" | "wazuh" | "sigma"
  | "vyomrix" | "report" | "medtechnx" | "abhedya" | "veto";

export type SkillId =
  | "detection" | "siem" | "incident" | "appsec" | "engineering" | "network" | "ai";

export interface Skill {
  id: SkillId;
  name: string;
  summary: string;
  nodes: MapNode[];
  tools: string[];
  proof: { label: string; href: string }[];
}

export const skills: Skill[] = [
  {
    id: "detection",
    name: "Detection engineering",
    summary:
      "I write Sigma rules and Wazuh correlations, then test them against recorded events. In the lab, 7 of 10 authored Sigma rules matched preserved evidence, and the three that never triggered are published as not triggered.",
    nodes: ["telemetry", "sigma", "wazuh"],
    tools: ["Sigma", "Wazuh", "YAML", "MITRE ATT&CK"],
    proof: [
      { label: "Lab detection ledger", href: "/lab#detections" },
      { label: "Wazuh rule 100201", href: "/lab/evidence/detections/wazuh/phase3_auth_rules.xml" },
    ],
  },
  {
    id: "siem",
    name: "SIEM and log analysis",
    summary:
      "I read Windows Security, PowerShell and Sysmon records at event level and follow each one to the alert it raised, including the cases where the alert is only supporting context.",
    nodes: ["windows", "telemetry", "wazuh"],
    tools: ["Wazuh", "Sysmon", "Windows Security log", "PowerShell 4104", "Wireshark"],
    proof: [{ label: "Evidence vault", href: "/evidence" }],
  },
  {
    id: "incident",
    name: "Incident investigation",
    summary:
      "Six controlled incidents, each with a timeline, containment, remediation, retest and a list of limits. Five passed. INC-004 is marked partial because the credential access attempt was denied before the expected event existed.",
    nodes: ["vyomrix", "report"],
    tools: ["VYOMRIX", "Case timelines", "Containment", "Reporting"],
    proof: [{ label: "All six investigations", href: "/evidence" }],
  },
  {
    id: "appsec",
    name: "Application security",
    summary:
      "I attacked a purpose-built lab application with SQL injection and path traversal, then wrote the Sigma rules that find both in its request log.",
    nodes: ["kali", "webapp", "applog", "sigma"],
    tools: ["Kali Linux", "OWASP Top 10", "WAF rules", "Request logging"],
    proof: [
      { label: "INC-005 case file", href: "/lab/evidence/incidents/INC-005-web-attack/README.md" },
      { label: "Injection rule", href: "/lab/evidence/detections/sigma/web_sql_injection.yml" },
    ],
  },
  {
    id: "engineering",
    name: "Security engineering",
    summary:
      "I build the tools as well as use them. VYOMRIX compiles Sigma with a parser I wrote, and a second evaluator in Python has to agree with it on every one of 593 exported events.",
    nodes: ["vyomrix", "veto"],
    tools: ["Python", "TypeScript", "FastAPI", "PostgreSQL", "Redis", "Docker", "Linux"],
    proof: [
      { label: "VYOMRIX source", href: links.vyomrixCode },
      { label: "Veto source", href: links.vetoCode },
    ],
  },
  {
    id: "network",
    name: "Network security",
    summary:
      "I designed a four-router network for a 180-person healthcare company brief and built it in Cisco Packet Tracer. Each department has its own subnet, and zone firewalls and access lists decide what crosses between them.",
    nodes: ["medtechnx"],
    tools: ["Zone-based firewall", "Extended ACLs", "OSPF", "RADIUS", "Cisco IOS IPS"],
    proof: [{ label: "Network report (PDF)", href: "/projects/medtechnx/medtechnx_network_security_case_study.pdf" }],
  },
  {
    id: "ai",
    name: "AI for security",
    summary:
      "ABHEDYA scores packet telemetry with three models and can redirect a suspect to a honeypot. The work was accepted for oral presentation at ICIICE 2026 and as a book chapter, both as first author.",
    nodes: ["abhedya"],
    tools: ["XGBoost", "CNN-LSTM", "Deep Q-Network", "Kafka", "PyShark"],
    proof: [
      { label: "Book chapter (PDF)", href: "/research/abhedya_book_chapter.pdf" },
      { label: "ABHEDYA source", href: links.abhedyaCode },
    ],
  },
];

export const logRows = [
  { event: "Security 4625", what: "Failed logon", rule: "100201", kind: "custom" },
  { event: "PowerShell 4104", what: "Encoded command", rule: "92057", kind: "built in" },
  { event: "Security 4698", what: "Task registered", rule: "60228", kind: "built in" },
  { event: "PowerShell 4104", what: "Transfer script", rule: "91819", kind: "context only" },
];

export interface Screen { label: string; src: string; note: string }

/** Real screens of each platform, captured at twice normal resolution on its own demo data. */
export const vyomrixScreens: Screen[] = [
  { label: "Incident", src: "/showcase/hd/vyomrix-incident.webp", note: "15 alerts become one incident, with its attack path, timeline and containment actions." },
  { label: "Process tree", src: "/showcase/hd/vyomrix-process-tree.webp", note: "Word starts PowerShell, PowerShell starts the rest. The hidden command is decoded in place." },
  { label: "ATT&CK coverage", src: "/showcase/hd/vyomrix-attack-coverage.webp", note: "33 of 49 tracked techniques have a detection. The gaps stay visible." },
  { label: "Threat hunting", src: "/showcase/hd/vyomrix-hunting.webp", note: "Search every event with a query language, or start from a saved hunt." },
  { label: "Web firewall", src: "/showcase/hd/vyomrix-firewall.webp", note: "Each request is scored and blocked at five points. Any request can be tested by hand." },
  { label: "SSH honeypot", src: "/showcase/hd/vyomrix-honeypot.webp", note: "A decoy server records what an attacker types after getting in." },
];

export const vetoScreens: Screen[] = [
  { label: "Case", src: "/showcase/hd/veto-case.webp", note: "Every point of the score is explained, and a person makes the decision." },
  { label: "Mule network", src: "/showcase/hd/veto-mule-network.webp", note: "Accounts that collect money from many people stand out as hubs." },
  { label: "Rules studio", src: "/showcase/hd/veto-rules.webp", note: "Change a threshold and see the effect on fraud caught and customers disturbed before publishing." },
  { label: "Customer app", src: "/showcase/hd/veto-customer.webp", note: "Send a payment as the customer and see what the bank decides." },
  { label: "Command centre", src: "/showcase/hd/veto-command.webp", note: "Live payments, money on hold and how quickly cases are decided." },
  { label: "Fairness", src: "/showcase/hd/veto-fairness.webp", note: "Checks whether any age group, region or length of custom is interrupted more often." },
];

export const carbonScreens: Screen[] = [
  { label: "Audit log", src: "/showcase/hd/carbon-ledger.webp", note: "The ledger is recomputed with SHA-256 on every load." },
  { label: "Dashboard", src: "/showcase/hd/carbon-dashboard.webp", note: "Price, credits held and market volume for a company." },
  { label: "Carbon passport", src: "/showcase/hd/carbon-passport.webp", note: "Emissions, credits and the shortfall in one record." },
  { label: "Regulator", src: "/showcase/hd/carbon-regulator.webp", note: "Compliance by industry, open reviews and alerts." },
  { label: "Emissions", src: "/showcase/hd/carbon-emissions.webp", note: "Scope 1, 2 and 3 reports by month." },
  { label: "Trading", src: "/showcase/hd/carbon-trading.webp", note: "Buy, list and track credits with a demo balance." },
];
