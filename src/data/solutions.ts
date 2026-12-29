export type BuyerRole =
  | 'All'
  | 'Security & Cloud'
  | 'Legal & Compliance'
  | 'Finance & Real Estate'
  | 'Healthcare Ops'
  | 'Supply Chain';

export const BUYER_ROLES: BuyerRole[] = [
  'All',
  'Security & Cloud',
  'Legal & Compliance',
  'Finance & Real Estate',
  'Healthcare Ops',
  'Supply Chain',
];

export const DELIVERY_CHANNELS = [
  'CLI / PowerShell',
  'Cognito Portal',
  'CI/CD SARIF',
  'MCP Server',
] as const;

export type DeliveryChannel = (typeof DELIVERY_CHANNELS)[number];

export interface SolutionPlatform {
  id: string;
  name: string;
  subdomain: string;
  url: string;
  category: string;
  buyerRoles: Exclude<BuyerRole, 'All'>[];
  summary: string;
  trigger: string;
  artifacts: string[];
  channels: readonly DeliveryChannel[];
}

export interface ArchitectureChannel {
  id: string;
  title: string;
  badge: string;
  summary: string;
  capabilities: string[];
}

export const SOLUTIONS: SolutionPlatform[] = [
  {
    id: 'quantumready',
    name: 'QuantumReady',
    subdomain: 'pqc.velatrix.io',
    url: 'https://pqc.velatrix.io',
    category: 'Post-Quantum Cryptography',
    buyerRoles: ['Security & Cloud', 'Legal & Compliance'],
    summary:
      'Multi-cloud cryptographic discovery, Mosca Harvest-Now-Decrypt-Later (HNDL) risk scoring, and NIST PQC migration planning across AWS, Azure, GCP, OCI, and on-premises environments.',
    trigger:
      'NIST IR 8547 deprecation deadlines, CNSA 2.0 mandates, and multi-cloud TLS/KMS/PKI quantum exposure.',
    artifacts: [
      'CycloneDX 1.6 CBOM (JSON)',
      'Mosca HNDL Risk Matrix',
      'SARIF 2.1.0 Findings',
      'Executive HTML & CSV Audit Reports',
    ],
    channels: DELIVERY_CHANNELS,
  },
  {
    id: 'accessready',
    name: 'AccessReady',
    subdomain: 'access.velatrix.io',
    url: 'https://access.velatrix.io',
    category: 'Digital Accessibility Compliance',
    buyerRoles: ['Legal & Compliance', 'Security & Cloud'],
    summary:
      'Deterministic web and application accessibility auditing against WCAG 2.2 AA/AAA, ADA Title II/III, and EU European Accessibility Act (EAA) requirements.',
    trigger:
      'DOJ ADA Title II/III enforcement dates, EU EAA compliance deadlines, and enterprise procurement VPAT gates.',
    artifacts: [
      'Automated VPAT 2.5 / ACR',
      'WCAG 2.2 AA/AAA Violation Ledger',
      'SARIF 2.1.0 CI Gate Output',
      'Prioritized Remediation Playbook',
    ],
    channels: DELIVERY_CHANNELS,
  },
  {
    id: 'leaseready',
    name: 'LeaseReady',
    subdomain: 'lease.velatrix.io',
    url: 'https://lease.velatrix.io',
    category: 'Commercial Real Estate & CAM Audit',
    buyerRoles: ['Finance & Real Estate', 'Legal & Compliance'],
    summary:
      'Commercial lease abstraction, Common Area Maintenance (CAM) reconciliation auditing, NNN overcharge recovery calculation, and critical option/notice date tracking.',
    trigger:
      'Annual landlord CAM true-up statements, NNN cap/exclusion disputes, and missed renewal or termination notice windows.',
    artifacts: [
      'CAM Variance & Overcharge Ledger',
      'NNN Exclusion Audit Schedule',
      'Critical Notice Date Calendar (ICS/CSV)',
      'Dispute Evidence Pack (HTML/JSON)',
    ],
    channels: DELIVERY_CHANNELS,
  },
  {
    id: 'claimready',
    name: 'ClaimReady',
    subdomain: 'claim.velatrix.io',
    url: 'https://claim.velatrix.io',
    category: 'Healthcare Revenue Cycle & Claims',
    buyerRoles: ['Healthcare Ops', 'Finance & Real Estate'],
    summary:
      'Pre-submission healthcare claim scrubber enforcing NCCI and modifier edits, paired with CARC/RARC denial recovery and appeal packet generation with HIPAA zero-PHI-egress execution.',
    trigger:
      'Payer claim rejections, NCCI/modifier coding denials, timely-filing recovery windows, and strict HIPAA PHI residency.',
    artifacts: [
      'NCCI & Modifier Scrubbing Report',
      'CARC/RARC Denial Recovery Queue',
      'Payer Appeal Evidence Packets',
      'HIPAA Zero-PHI-Egress Audit Trail',
    ],
    channels: DELIVERY_CHANNELS,
  },
  {
    id: 'tradeready',
    name: 'TradeReady',
    subdomain: 'trade.velatrix.io',
    url: 'https://trade.velatrix.io',
    category: 'Trade Compliance & Carbon Border Reporting',
    buyerRoles: ['Supply Chain', 'Legal & Compliance', 'Finance & Real Estate'],
    summary:
      'EU CBAM embedded emissions calculations, US Section 301/232 tariff exposure modeling, and deterministic CSRD / California SB-253 supply chain compliance evidence packs.',
    trigger:
      'EU CBAM quarterly reporting and certificate obligations, Section 301/232 duty changes, and CSRD/SB-253 disclosure audits.',
    artifacts: [
      'EU CBAM Embedded Emissions XML/JSON',
      'Section 301/232 Tariff Exposure Model',
      'CSRD & SB-253 Scope 3 Evidence Pack',
      'Supplier Verification Audit Trail',
    ],
    channels: DELIVERY_CHANNELS,
  },
  {
    id: 'licenseready',
    name: 'LicenseReady',
    subdomain: 'license.velatrix.io',
    url: 'https://license.velatrix.io',
    category: 'Software Licensing & M&A IP Audit',
    buyerRoles: ['Legal & Compliance', 'Finance & Real Estate', 'Security & Cloud'],
    summary:
      'SPDX open-source copyleft M&A due diligence, Oracle Java SE and Broadcom VMware audit defense baselines, and enterprise SaaS shelfware reclamation analysis.',
    trigger:
      'M&A software IP due diligence, vendor true-up and audit letters (Oracle/Broadcom), and software renewal cost optimization.',
    artifacts: [
      'SPDX 2.3 Copyleft Risk Inventory',
      'Oracle Java SE / Broadcom Defense Baseline',
      'SaaS Shelfware Cost-Recovery Report',
      'SARIF 2.1.0 License Policy Findings',
    ],
    channels: DELIVERY_CHANNELS,
  },
];

export const ARCHITECTURE_CHANNELS: ArchitectureChannel[] = [
  {
    id: 'cli',
    title: 'Standalone CLI / CloudShell / PowerShell',
    badge: 'Channel 1',
    summary:
      'Single-runtime, zero-data-egress local execution inside AWS CloudShell, Windows PowerShell 5.1+, Linux, or air-gapped networks.',
    capabilities: [
      'Dual env-var and interactive execution modes',
      'Timestamped HTML, JSON, and CSV evidence outputs',
      'Read-only dry-run audit defaults with rollback support',
    ],
  },
  {
    id: 'portal',
    title: 'Hosted Cognito PKCE Portal',
    badge: 'Channel 2',
    summary:
      'Self-contained HTTPS web portals backed by Amazon Cognito OAuth2 PKCE authentication, private S3 origins, and CloudFront OAC with TLS 1.3.',
    capabilities: [
      'BYOC AWS CloudFormation deployment or managed *.velatrix.io HTTPS',
      'Role-scoped dashboards with zero hardcoded sample data',
      'CloudWatch audit logging and strict CSP/HSTS headers',
    ],
  },
  {
    id: 'cicd',
    title: 'CI/CD GitHub Action with SARIF',
    badge: 'Channel 3',
    summary:
      'Deterministic policy-as-code gates for GitHub Actions and enterprise CI pipelines emitting standard SARIF 2.1.0 diagnostics.',
    capabilities: [
      'Native GitHub Code Scanning SARIF upload',
      'Configurable severity thresholds for pull request checks',
      'Repeatable offline rule evaluation without external SaaS calls',
    ],
  },
  {
    id: 'mcp',
    title: 'JSON-RPC 2.0 MCP Server + AI Agent Skills',
    badge: 'Channel 4',
    summary:
      'Standardized Model Context Protocol (MCP) servers and agent skills that expose deterministic audit engines to enterprise AI assistants.',
    capabilities: [
      'JSON-RPC 2.0 tool schemas with strict input validation',
      'Deterministic calculation offload (zero LLM hallucination in scoring)',
      'Structured citations and machine-readable remediation payloads',
    ],
  },
];
