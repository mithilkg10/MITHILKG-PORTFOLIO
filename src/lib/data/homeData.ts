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

/** Ids of nodes in the system map that light up while a role is being read. */
export type MapNode =
  | "kali" | "windows" | "webapp" | "telemetry" | "applog" | "wazuh" | "sigma"
  | "vyomrix" | "report" | "medtechnx" | "abhedya" | "veto";

export type RoleId =
  | "soc" | "detection" | "incident" | "hunting" | "intel" | "network" | "appsec" | "pentest"
  | "engineering" | "devsecops" | "cloud" | "identity" | "grc" | "fraud" | "ai";

/** How the work was done, so that lab and course work is never mistaken for employment. */
export type Basis = "Built it" | "Lab work" | "Coursework" | "Research" | "Learning";

export interface Role {
  id: RoleId;
  name: string;
  basis: Basis;
  summary: string;
  nodes: MapNode[];
  tools: string[];
  proof: { label: string; href: string }[];
}

export const roleGroups: { name: string; roles: RoleId[] }[] = [
  { name: "Build and secure", roles: ["engineering", "devsecops", "cloud", "ai"] },
  { name: "Test and protect", roles: ["network", "appsec", "pentest", "identity"] },
  { name: "Watch and respond", roles: ["soc", "detection", "incident", "hunting", "intel"] },
  { name: "Govern", roles: ["grc", "fraud"] },
];

const networkReport = "/projects/medtechnx/medtechnx_network_security_case_study.pdf";

export const roles: Role[] = [
  {
    id: "engineering", name: "Security engineer", basis: "Built it",
    summary: "I build the tools as well as use them. VYOMRIX compiles Sigma with a parser I wrote, and a second evaluator in Python has to agree with it on every one of 593 exported events.",
    nodes: ["vyomrix", "veto"],
    tools: ["Python", "TypeScript", "FastAPI", "PostgreSQL", "Redis", "Linux"],
    proof: [{ label: "VYOMRIX source", href: links.vyomrixCode }, { label: "Veto source", href: links.vetoCode }],
  },
  {
    id: "devsecops", name: "DevSecOps engineer", basis: "Built it",
    summary: "My repositories test themselves. VYOMRIX runs its backend and browser tests on each push with throwaway secrets, and ABHEDYA's checks fail if a packet capture or database is committed by mistake.",
    nodes: ["vyomrix", "abhedya"],
    tools: ["GitHub Actions", "Docker Compose", "Playwright", "pytest"],
    proof: [{ label: "VYOMRIX pipeline", href: `${links.vyomrixCode}/tree/master/.github/workflows` }, { label: "ABHEDYA checks", href: `${links.abhedyaCode}/tree/main/.github/workflows` }],
  },
  {
    id: "cloud", name: "Cloud security engineer", basis: "Learning",
    summary: "This is where I am still learning. I hold the NPTEL Google Cloud Computing Foundations certificate, and I run my platforms on Vercel with a strict content policy and security headers.",
    nodes: ["vyomrix", "veto"],
    tools: ["Google Cloud foundations", "Vercel", "Content security policy", "HTTPS headers"],
    proof: [{ label: "Course certificate", href: "/certificates/nptel_google_cloud_computing.jpg" }],
  },
  {
    id: "ai", name: "AI security engineer", basis: "Research",
    summary: "ABHEDYA scores packet telemetry with three models and can redirect a suspect to a honeypot. The work was accepted for oral presentation at ICIICE 2026 and as a book chapter, both as first author.",
    nodes: ["abhedya"],
    tools: ["XGBoost", "CNN-LSTM", "Deep Q-Network", "Kafka", "PyShark"],
    proof: [{ label: "Book chapter (PDF)", href: "/research/abhedya_book_chapter.pdf" }, { label: "ABHEDYA source", href: links.abhedyaCode }],
  },
  {
    id: "network", name: "Network security engineer", basis: "Coursework",
    summary: "I designed a four-router network for a 180-person healthcare company brief and built it in Cisco Packet Tracer. Each department has its own subnet, and zone firewalls and access lists decide what crosses between them.",
    nodes: ["medtechnx"],
    tools: ["Zone-based firewall", "Extended ACLs", "OSPF", "Cisco IOS IPS", "WPA2"],
    proof: [{ label: "Network report (PDF)", href: networkReport }, { label: "Attack the network", href: "#medtechnx" }],
  },
  {
    id: "appsec", name: "Application security engineer", basis: "Lab work",
    summary: "I attacked a purpose-built lab application with SQL injection and path traversal, then wrote the Sigma rules that find both in its request log. VYOMRIX also scores and blocks hostile web requests.",
    nodes: ["kali", "webapp", "applog", "sigma"],
    tools: ["OWASP Top 10", "WAF rules", "Request logging", "Secure headers"],
    proof: [{ label: "INC-005 case file", href: "/lab/evidence/incidents/INC-005-web-attack/README.md" }, { label: "Injection rule", href: "/lab/evidence/detections/sigma/web_sql_injection.yml" }],
  },
  {
    id: "pentest", name: "Penetration tester", basis: "Learning",
    summary: "I completed Cisco's Ethical Hacker course and practise only on my own isolated machines. The Kali requests, the results and the clean-up are all recorded in the lab.",
    nodes: ["kali", "webapp", "windows"],
    tools: ["Kali Linux", "SQL injection", "Path traversal", "Scoped testing"],
    proof: [{ label: "Course certificate", href: "/certificates/cisco_ethical_hacker_course.jpg" }, { label: "Attack paths in the lab", href: "/evidence" }],
  },
  {
    id: "identity", name: "Identity and access engineer", basis: "Coursework",
    summary: "On the MedTechnX network, administrators sign in over SSH with RADIUS, and routers fall back to local accounts if that server stops. In Veto, each role can do only its own job, and large payments need a second approver.",
    nodes: ["medtechnx", "veto"],
    tools: ["RADIUS", "SSH version 2", "Role-based access", "Four-eyes approval"],
    proof: [{ label: "Network report (PDF)", href: networkReport }, { label: "Veto source", href: links.vetoCode }],
  },
  {
    id: "soc", name: "SOC analyst", basis: "Lab work",
    summary: "I read Windows Security, PowerShell and Sysmon records at event level and follow each one to the alert it raised. I also built the console that an analyst would work in.",
    nodes: ["windows", "telemetry", "wazuh", "vyomrix"],
    tools: ["Wazuh", "Sysmon", "Windows Security log", "PowerShell 4104", "Wireshark"],
    proof: [{ label: "Evidence vault", href: "/evidence" }, { label: "Open the live demo", href: links.vyomrixDemo }],
  },
  {
    id: "detection", name: "Detection engineer", basis: "Lab work",
    summary: "I write Sigma rules and Wazuh correlations, then test them against recorded events. In the lab, 7 of 10 authored Sigma rules matched preserved evidence, and the three that never triggered are published as not triggered.",
    nodes: ["telemetry", "sigma", "wazuh"],
    tools: ["Sigma", "Wazuh", "YAML", "MITRE ATT&CK"],
    proof: [{ label: "Lab detection ledger", href: "/lab#detections" }, { label: "Wazuh rule 100201", href: "/lab/evidence/detections/wazuh/phase3_auth_rules.xml" }],
  },
  {
    id: "incident", name: "Incident responder and forensics", basis: "Lab work",
    summary: "Six controlled incidents, each with a timeline, preserved evidence, containment, remediation, retest and a list of limits. Five passed. INC-004 is marked partial because the credential access attempt was denied before the expected event existed.",
    nodes: ["windows", "telemetry", "vyomrix", "report"],
    tools: ["Case timelines", "Evidence hashing", "Containment", "Reporting"],
    proof: [{ label: "All six investigations", href: "/evidence" }],
  },
  {
    id: "hunting", name: "Threat hunter", basis: "Built it",
    summary: "I wrote a hunting language for VYOMRIX with field matching, wildcards and AND, OR and NOT. It searches every event in the platform, and saved hunts give a starting point.",
    nodes: ["telemetry", "vyomrix"],
    tools: ["Query design", "MITRE ATT&CK", "Event correlation"],
    proof: [{ label: "Hunt in the demo", href: links.vyomrixDemo }, { label: "Source code", href: links.vyomrixCode }],
  },
  {
    id: "intel", name: "Threat intelligence analyst", basis: "Built it",
    summary: "I publish sourced briefings on current attacks and map them to what I have tested. In VYOMRIX, every address, domain, URL and file hash is checked against an indicator store as it arrives.",
    nodes: ["vyomrix", "report"],
    tools: ["Indicator matching", "Source review", "Honeypot data", "Written briefings"],
    proof: [{ label: "Read the briefings", href: "/blog" }, { label: "Look up an indicator", href: links.vyomrixDemo }],
  },
  {
    id: "grc", name: "GRC and audit analyst", basis: "Coursework",
    summary: "I ranked the MedTechnX risks with their controls and what remains exposed, and set out improvements in order. In Veto, every action lands in a log where changing one past entry breaks every hash after it.",
    nodes: ["medtechnx", "veto", "report"],
    tools: ["Risk assessment", "NIST CSF 2.0", "ISO/IEC 27002", "Audit trails", "Threat modelling"],
    proof: [{ label: "Risk tables in the report", href: networkReport }, { label: "ABHEDYA threat model", href: `${links.abhedyaCode}/blob/main/docs/THREAT_MODEL.md` }],
  },
  {
    id: "fraud", name: "Fraud and financial crime analyst", basis: "Built it",
    summary: "Veto scores each payment with 35 readable rules, finds mule accounts by their connections and hands the case to a person. On its synthetic bank it flags 97% of fraud value.",
    nodes: ["veto"],
    tools: ["Payment scams", "Mule networks", "Case handling", "Fairness checks"],
    proof: [{ label: "Open the Veto demo", href: links.vetoDemo }, { label: "Source code", href: links.vetoCode }],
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
  { label: "Incident", src: "/pictures/vyomrix-incident", note: "15 alerts become one incident, with its attack path, timeline and containment actions." },
  { label: "Process tree", src: "/pictures/vyomrix-process-tree", note: "Word starts PowerShell, PowerShell starts the rest. The hidden command is decoded in place." },
  { label: "ATT&CK coverage", src: "/pictures/vyomrix-attack-coverage", note: "33 of 49 tracked techniques have a detection. The gaps stay visible." },
  { label: "Threat hunting", src: "/pictures/vyomrix-hunting", note: "Search every event with a query language, or start from a saved hunt." },
  { label: "Web firewall", src: "/pictures/vyomrix-firewall", note: "Each request is scored and blocked at five points. Any request can be tested by hand." },
  { label: "SSH honeypot", src: "/pictures/vyomrix-honeypot", note: "A decoy server records what an attacker types after getting in." },
];

export const vetoScreens: Screen[] = [
  { label: "Case", src: "/pictures/veto-case", note: "Every point of the score is explained, and a person makes the decision." },
  { label: "Mule network", src: "/pictures/veto-mule-network", note: "Accounts that collect money from many people stand out as hubs." },
  { label: "Rules studio", src: "/pictures/veto-rules", note: "Change a threshold and see the effect on fraud caught and customers disturbed before publishing." },
  { label: "Customer app", src: "/pictures/veto-customer", note: "Send a payment as the customer and see what the bank decides." },
  { label: "Command centre", src: "/pictures/veto-command", note: "Live payments, money on hold and how quickly cases are decided." },
  { label: "Fairness", src: "/pictures/veto-fairness", note: "Checks whether any age group, region or length of custom is interrupted more often." },
];

export const carbonScreens: Screen[] = [
  { label: "Audit log", src: "/pictures/carbon-ledger", note: "The ledger is recomputed with SHA-256 on every load." },
  { label: "Dashboard", src: "/pictures/carbon-dashboard", note: "Price, credits held and market volume for a company." },
  { label: "Carbon passport", src: "/pictures/carbon-passport", note: "Emissions, credits and the shortfall in one record." },
  { label: "Regulator", src: "/pictures/carbon-regulator", note: "Compliance by industry, open reviews and alerts." },
  { label: "Emissions", src: "/pictures/carbon-emissions", note: "Scope 1, 2 and 3 reports by month." },
  { label: "Trading", src: "/pictures/carbon-trading", note: "Buy, list and track credits with a demo balance." },
];
