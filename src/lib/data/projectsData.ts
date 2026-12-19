import { projects } from "./portfolioOverrides";

export interface ProjectData {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  overview: string;
  problemStatement: string;
  motivation: string;
  architectureText: string;
  architectureDiagram: string;
  technologyStack: string[];
  implementation: string;
  securityConsiderations: string;
  mlPipeline?: string;
  systemDesignText: string;
  apiDesign?: string;
  databaseDesign?: string;
  databaseDiagram?: string;
  sequenceDiagram?: string;
  deploymentStrategy: string;
  deploymentDiagram?: string;
  testing: string;
  performance: string;
  scalability: string;
  challenges: string;
  tradeOffs: string;
  futureImprovements: string;
  researchPaperUrl?: string;
  githubUrl?: string;
  reportUrl?: string;
  fileUrl?: string;
  liveDemoUrl?: string;
  technicalDocsUrl?: string;
}

const details: Record<string, {
  architecture: string;
  diagram: string;
  testing: string;
  deployment: string;
  limitations: string;
}> = {
  "vyomrix-security-platform": {
    architecture: "Next.js analyst interface → FastAPI security services → PostgreSQL persistence and Redis-supported workflows. Wazuh and other security products connect through explicit integration boundaries.",
    diagram: "flowchart LR\n  W[Wazuh and security providers] --> A[FastAPI services]\n  A --> P[PostgreSQL]\n  A --> R[Redis]\n  A --> U[Next.js analyst interface]",
    testing: "The repository contains backend tests and an end-to-end CI workflow; its current run status should be checked on GitHub. The linked Cyber Defense Lab documents six investigation cases.",
    deployment: "Docker-based development and deployment assets are documented in the repository. External providers require configuration.",
    limitations: "Some integrations are unavailable without provider credentials and production configuration. The project is an actively engineered security platform, not a claim of a deployed enterprise SOC.",
  },
  "honeybee-distributed-ai-defense": {
    architecture: "TShark and PyShark capture → Kafka or direct prediction → XGBoost, CNN-LSTM, and DQN decision layer → dashboard and optional deception trigger → separate Flask honeypot.",
    diagram: "flowchart LR\n  N[Network telemetry] --> T[TShark and PyShark]\n  T --> K[Kafka or direct path]\n  K --> D[Hybrid decision layer]\n  D --> H[Dashboard]\n  D --> P[Honeypot service]",
    testing: "The repository documents dependency-light CI contract checks. Full integration requires Kafka, TShark, model artifacts, and SQLite.",
    deployment: "The current integrated startup is Windows-oriented and expects local Kafka and ZooKeeper.",
    limitations: "Research prototype. DQN adaptation lacks an independent holdout benchmark, explanations are rule-based, and production authorization and transport hardening remain future work.",
  },
  "carbon-credit-exchange": {
    architecture: "Next.js application → trading and passport workflows → company and regulator views with authentication and audit logging.",
    diagram: "flowchart LR\n  U[Company and regulator users] --> A[Next.js application]\n  A --> T[Trading and passport workflows]\n  T --> L[Audit logging]",
    testing: "A reproducible performance or security evaluation is not documented in the public README.",
    deployment: "The repository documents local npm setup and a demonstration deployment; sign-in requires configured deployment secrets.",
    limitations: "Prototype with demonstration data and storage paths. It is not a production financial exchange or certified cryptographic system.",
  },
  "mkg-cyber-defense-lab": {
    architecture: "Isolated Windows and Kali range → endpoint and application telemetry → Wazuh and Sigma detection → VYOMRIX investigation → sanitized case evidence.",
    diagram: "flowchart LR\n  W[Windows and application events] --> Z[Wazuh and Sigma]\n  Z --> V[VYOMRIX investigation]\n  V --> E[Sanitized evidence and retest]",
    testing: "Six controlled incident case studies are documented with telemetry, detection logic, and retests. Five are PASS and INC-004 remains PARTIAL.",
    deployment: "The live portfolio range is a safe evidence replay. VM capture and response remain local to the isolated lab.",
    limitations: "This is a controlled lab, not a production SOC or evidence of real-world compromise. The public replay does not expose the private VMs.",
  },
  "veto-financial-crime-triage": {
    architecture: "Data source adapter → point in time feature store → rules and scoring as pure functions → platform layer for cases, audit and role checks → React interface that only reads selectors.",
    diagram: "flowchart LR\n  D[Data source adapter] --> F[Feature store]\n  F --> R[Rules and scoring]\n  R --> P[Cases, audit and roles]\n  P --> U[Investigator desks]",
    testing: "Measured on a seeded synthetic bank over 30 days with rule set v1. Ground truth labels sit in a separate map read only by the measurement code.",
    deployment: "Runs fully in the browser on Vercel; nothing leaves the visitor's tab.",
    limitations: "Research prototype on synthetic data. The bank and every customer are fictional, and the detection figures have not been tested on real payment traffic.",
  },
  "medtechnx-secure-enterprise-network": {
    architecture: "R CORE links three branch routers over OSPF area 0: R TECH for Development, QA and IT, R BUSINESS for Finance, HR and Executive, and R SERVICES for the shared servers, file server and Training Laboratory. Management, conference and the simulated internet sit directly on R CORE.",
    diagram: "flowchart TB\n  I[Simulated internet] --> C[R CORE: ZPF and IPS]\n  C --> M[Management and AAA]\n  C --> CF[Conference]\n  C --> T[R TECH: Dev, QA, IT]\n  C --> B[R BUSINESS: Finance, HR, Exec]\n  C --> S[R SERVICES: servers, files, training]",
    testing: "Tested permitted and blocked paths between departments, DHCP relay, DNS, web, two way mail with a partner domain, FTP permissions, SSH with RADIUS on all four routers, local fallback during a RADIUS outage, and IPS alerts. Most negative tests used ICMP; FTP and Telnet were also tested.",
    deployment: "Built and tested in Cisco Packet Tracer 9.0.1. The Packet Tracer file and the full report are available to download.",
    limitations: "R CORE and each server are single points of failure, some rules still use permit ip, wireless uses shared WPA2 keys, and a simulation cannot show behaviour under real load or real attacks. The next step is a second core path with backup DHCP, DNS and AAA servers.",
  },
};

export const detailedProjects: ProjectData[] = projects.map((project) => {
  const detail = details[project.slug];
  return {
    id: project.id,
    slug: project.slug,
    title: project.title,
    tagline: project.solution,
    overview: project.solution,
    problemStatement: project.problem,
    motivation: project.problem,
    architectureText: detail.architecture,
    architectureDiagram: detail.diagram,
    technologyStack: project.techStack,
    implementation: project.solution,
    securityConsiderations: project.securityFeatures.join("; "),
    systemDesignText: detail.architecture,
    deploymentStrategy: detail.deployment,
    testing: detail.testing,
    performance: "No independently verified production performance metric is claimed.",
    scalability: "Production scale has not been independently validated.",
    challenges: project.challenges,
    tradeOffs: detail.limitations,
    futureImprovements: detail.limitations,
    githubUrl: "github" in project ? project.github : undefined,
    reportUrl: "reportUrl" in project ? project.reportUrl : undefined,
    fileUrl: "fileUrl" in project ? project.fileUrl : undefined,
    liveDemoUrl: "liveDemo" in project ? project.liveDemo ?? undefined : undefined,
  };
});
