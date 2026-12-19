/**
 * Legal page content — OFFICIAL, verbatim from the document supplied by the
 * project owner: "SHIELD-X Privacy Policy and Terms of Service", Version 1.0,
 * December 2026 (shield_x_term_and_conditions.docx). The supplied document
 * contains BOTH documents: Part 1 is the Privacy Policy, Part 2 is the Terms
 * of Service. Text below was extracted programmatically (python-docx) in
 * document order, including both tables, with no summarizing, rewriting or
 * removal. Bracketed placeholders (e.g. [privacy contact email]) appear in
 * the original and are preserved exactly — the owner must fill them before
 * launch. To update: replace the document in public/legal/, re-extract, and
 * regenerate this file; do not hand-edit legal wording here.
 * Original document: /legal/shield-x-privacy-and-terms.pdf (view) and
 * /legal/shield-x-privacy-and-terms.docx (download).
 */
export type LegalBlock =
  | { kind: 'h1' | 'h2' | 'h3' | 'p' | 'li'; text: string }
  | { kind: 'table'; rows: string[][] };

export interface LegalDocument {
  title: string;
  /** Cover lines + document-information table, verbatim from the document. */
  cover: LegalBlock[];
  blocks: LegalBlock[];
  pdfPath: string;
  docxPath: string;
}

const cover: LegalBlock[] = [
  {
    "kind": "p",
    "text": "SHIELD-X"
  },
  {
    "kind": "p",
    "text": "PRIVACY POLICY\nAND\nTERMS OF SERVICE"
  },
  {
    "kind": "p",
    "text": "VibeGuard Source-Code Security Scanner"
  },
  {
    "kind": "p",
    "text": "Prepared by: SHIELD-X Development Team (ST Solutions)\nVersion: 1.0  |  December 2026\nApplies to: SHIELD-X platform and VibeGuard source-code security scanner\n(prototype and future releases, subject to the scope described herein)"
  },
  {
    "kind": "h1",
    "text": "Document information"
  },
  {
    "kind": "table",
    "rows": [
      [
        "Document",
        "Privacy Policy and Terms of Service"
      ],
      [
        "Platform",
        "SHIELD-X / VibeGuard"
      ],
      [
        "Prepared by",
        "SHIELD-X Development Team (ST Solutions)"
      ],
      [
        "Version and date",
        "Version 1.0 — December 2026"
      ]
    ]
  }
];
const pdfPath = '/legal/shield-x-privacy-and-terms.pdf';
const docxPath = '/legal/shield-x-privacy-and-terms.docx';

export const privacyDocument: LegalDocument = {
  title: 'Privacy Policy',
  cover,
  blocks: [
  {
    "kind": "h1",
    "text": "PRIVACY POLICY"
  },
  {
    "kind": "p",
    "text": "This Privacy Policy explains how SHIELD-X collects, uses, stores, and discloses information when you access or use the SHIELD-X platform and VibeGuard source-code security scanner (collectively, the “Services”). You may access the Services through our website, web application, APIs, or supported third-party integrations."
  },
  {
    "kind": "p",
    "text": "A “Device” means any computer or electronic device used to access the Services, including a desktop computer, laptop, mobile phone, or tablet. “Information” means the personal information, repository content, technical data, scan data, and other information described in this Policy."
  },
  {
    "kind": "p",
    "text": "By using the Services, you acknowledge that you have read this Policy. Where applicable law requires consent for a particular processing activity, we will obtain that consent or identify another lawful basis before carrying out the activity."
  },
  {
    "kind": "h2",
    "text": "1. The Information We Collect and Store"
  },
  {
    "kind": "p",
    "text": "We collect information reasonably necessary to operate, secure, and improve the Services. Our MVP database is designed around four principal data groups: Users, Projects_Scans, Findings, and Reports. The exact information collected may vary by enabled feature and configuration."
  },
  {
    "kind": "h3",
    "text": "1.1 Information You Provide to SHIELD-X"
  },
  {
    "kind": "p",
    "text": "Account registration. When you create an account, we may collect your full name, email address, password or authentication credentials, and account creation timestamp. Where local password authentication is used, passwords are stored as secure cryptographic hashes, not plaintext. If authentication is provided by a third party, that provider may process your authentication information under its own privacy terms."
  },
  {
    "kind": "p",
    "text": "Repository submission. To request a scan, you provide a project name, Git repository URL, and optionally a branch or other supported scan settings. You must confirm that you own the repository or have permission to submit it for scanning. We store the confirmation with the relevant scan record. If private repository access is enabled through a supported authorization mechanism, related authorization data is stored separately and protected using appropriate safeguards. Do not place access tokens, passwords, or other credentials in the repository URL field."
  },
  {
    "kind": "p",
    "text": "Communications. If you contact us, request support, report a problem, or provide feedback, we collect the information and attachments you choose to send."
  },
  {
    "kind": "h3",
    "text": "1.2 Automatically Collected Information"
  },
  {
    "kind": "p",
    "text": "When you use the Services, we and our infrastructure providers may automatically collect technical information such as IP address, access times, browser type and language, operating system, referring page, pages or screens accessed, locale preferences, device or session identifiers, and interactions with the Services."
  },
  {
    "kind": "h3",
    "text": "1.3 Log Data"
  },
  {
    "kind": "p",
    "text": "We use logs to operate the Services, troubleshoot errors, detect abuse, investigate security incidents, and enforce rate limits. Logs may include IP addresses, timestamps, request metadata, system configuration details, and relevant interactions. We do not disclose IP addresses to third parties for their independent marketing purposes."
  },
  {
    "kind": "p",
    "text": "We aim to redact secrets and sensitive repository content from application and error logs. Logs should not contain plaintext passwords, access tokens, private keys, or full secret values. Redaction reduces risk but cannot guarantee that every sensitive value will always be identified."
  },
  {
    "kind": "h3",
    "text": "1.4 Repository Content and Scan Results"
  },
  {
    "kind": "p",
    "text": "When you authorize a repository scan, the Services may process:"
  },
  {
    "kind": "li",
    "text": "Repository files, directory structure, dependency manifests, and related metadata retrieved into a temporary, isolated processing environment with configured resource limits, file-size restrictions, and timeouts."
  },
  {
    "kind": "li",
    "text": "Scanner output and deterministic rule results, including rule identifier, finding title, severity, confidence, affected file path and line number, evidence, and finding status."
  },
  {
    "kind": "li",
    "text": "AI-assisted explanations, potential impact descriptions, remediation suggestions, and verification guidance generated from relevant finding information."
  },
  {
    "kind": "li",
    "text": "Reports, including report format, generation timestamp, summary, and report content."
  },
  {
    "kind": "p",
    "text": "Repository content is treated as untrusted input. The intended scanning workflow does not execute repository application code, repository scripts, package installation hooks, or build commands. The team must ensure that implementation and deployment controls uphold this commitment."
  },
  {
    "kind": "p",
    "text": "Secrets detected during scanning, such as API keys, passwords, and credentials, should be redacted from logs, stored evidence, and AI requests. Where feasible, only a masked value, secret type, file location, or other redacted signal is retained. Some scanners may need to inspect secret-like values locally to detect them."
  },
  {
    "kind": "h3",
    "text": "1.5 Information We Deliberately Avoid Collecting"
  },
  {
    "kind": "li",
    "text": "We do not ask users to enter access tokens, passwords, or credentials in the repository URL field."
  },
  {
    "kind": "li",
    "text": "The intended scanning process does not execute submitted repository code."
  },
  {
    "kind": "li",
    "text": "We do not use submitted repository code to train AI models."
  },
  {
    "kind": "li",
    "text": "We aim to minimize the collection and retention of repository content and secret values."
  },
  {
    "kind": "h2",
    "text": "2. How We Use Personal Information"
  },
  {
    "kind": "p",
    "text": "We use information for the following purposes:"
  },
  {
    "kind": "li",
    "text": "To create and manage user accounts, authenticate users, and enforce authorization and ownership checks on protected API endpoints."
  },
  {
    "kind": "li",
    "text": "To validate repository URLs, retrieve authorized repositories, run supported scanners and deterministic security rules, and generate findings and reports."
  },
  {
    "kind": "li",
    "text": "To generate AI-assisted explanations and remediation guidance from relevant finding data, with detected secrets redacted before transmission where technically feasible."
  },
  {
    "kind": "li",
    "text": "To maintain scan history, display prior results, and support follow-up scans or fix verification."
  },
  {
    "kind": "li",
    "text": "To respond to support requests, feedback, complaints, and other communications."
  },
  {
    "kind": "li",
    "text": "To monitor service health, troubleshoot errors, prevent abuse, investigate incidents, and protect the Services and users."
  },
  {
    "kind": "li",
    "text": "To communicate service announcements, policy updates, and product information, subject to applicable marketing and consent requirements."
  },
  {
    "kind": "li",
    "text": "To comply with applicable law, enforce our Terms, and protect our legal rights."
  },
  {
    "kind": "p",
    "text": "We do not sell personal information. We do not use repository source code to train AI models."
  },
  {
    "kind": "h2",
    "text": "3. AI-Assisted Explanations — How Your Data Is Processed"
  },
  {
    "kind": "p",
    "text": "Security detection is performed primarily by supported scanning tools and deterministic security rules. AI is used as an assistive feature to explain scanner findings, describe potential impact, and suggest remediation and verification steps."
  },
  {
    "kind": "p",
    "text": "Relevant finding information may be sent to our AI service provider to generate explanations. The intended design does not send the full repository to the AI provider for this purpose. Detected secrets are redacted before transmission where technically feasible. The AI provider processes the information to return the requested output and may act as our service provider under contractual terms."
  },
  {
    "kind": "p",
    "text": "AI output is advisory and may be incomplete, inaccurate, or unsuitable for your environment. Users must review suggestions before applying them. A vulnerability should be treated as resolved only after appropriate validation, such as a follow-up scan and, where necessary, manual review."
  },
  {
    "kind": "p",
    "text": "[Before launch, identify the AI provider, its processing locations, retention settings, and contractual data-use commitments. Confirm whether prompts and outputs are retained by the provider and for how long.]"
  },
  {
    "kind": "h2",
    "text": "4. Service Providers and Third Parties"
  },
  {
    "kind": "p",
    "text": "We may use trusted service providers to host, maintain, secure, analyze, and support the Services. Depending on the features enabled, these providers may include:"
  },
  {
    "kind": "li",
    "text": "Git hosting providers used to access repositories that users authorize for scanning;"
  },
  {
    "kind": "li",
    "text": "Scanning tools such as Semgrep, Gitleaks, and npm audit;"
  },
  {
    "kind": "li",
    "text": "Managed PostgreSQL or other database and infrastructure providers;"
  },
  {
    "kind": "li",
    "text": "Cloud hosting, storage, monitoring, and email providers; and"
  },
  {
    "kind": "li",
    "text": "An AI API provider used to generate explanations and remediation guidance."
  },
  {
    "kind": "p",
    "text": "Service providers may process information only as necessary to provide services to us and subject to appropriate contractual and security obligations. A current list of subprocessors may be requested at [privacy contact email]."
  },
  {
    "kind": "p",
    "text": "The Services may contain links to third-party websites or services. Their privacy practices are governed by their own policies, not this Policy. Review those policies before providing information to third parties."
  },
  {
    "kind": "h2",
    "text": "5. Disclosure of Information"
  },
  {
    "kind": "p",
    "text": "We may disclose information when reasonably necessary to:"
  },
  {
    "kind": "li",
    "text": "Comply with applicable law, regulation, legal process, or a valid government request;"
  },
  {
    "kind": "li",
    "text": "Protect the rights, property, safety, and security of SHIELD-X, our users, or others;"
  },
  {
    "kind": "li",
    "text": "Detect, prevent, or address fraud, abuse, security, or technical issues;"
  },
  {
    "kind": "li",
    "text": "Enforce our Terms or investigate potential violations; or"
  },
  {
    "kind": "li",
    "text": "Complete a merger, acquisition, financing, reorganization, or sale of all or part of our business, subject to appropriate safeguards."
  },
  {
    "kind": "p",
    "text": "We do not disclose personal information to third parties for their own independent marketing purposes."
  },
  {
    "kind": "h2",
    "text": "6. Data Retention"
  },
  {
    "kind": "p",
    "text": "We retain information only for as long as reasonably necessary for the purposes described in this Policy, unless a longer period is required or permitted by law. The following periods are proposed targets and must be confirmed against actual system configuration before launch."
  },
  {
    "kind": "table",
    "rows": [
      [
        "Data category",
        "Proposed retention period"
      ],
      [
        "Temporary cloned repository copies",
        "Delete promptly after scan completion; proposed maximum: [24 hours]."
      ],
      [
        "Scan records, findings, and reports",
        "While the account is active and for [12 months] after last activity, unless deleted earlier or otherwise required."
      ],
      [
        "Account data",
        "While the account is active; target deletion within [30 days] after a verified deletion request, subject to legal obligations."
      ],
      [
        "Security and audit logs",
        "[90 days], unless a longer period is needed for an incident, investigation, or legal obligation."
      ],
      [
        "Aggregated, de-identified statistics",
        "May be retained for service analysis if they cannot reasonably identify an individual."
      ]
    ]
  },
  {
    "kind": "p",
    "text": "Deletion may be subject to legal retention requirements, security needs, and the time required for backup systems to cycle out data. We will document and follow an operational deletion schedule."
  },
  {
    "kind": "h2",
    "text": "7. Security Measures"
  },
  {
    "kind": "p",
    "text": "We use technical and organizational measures designed to protect information. Depending on the deployed feature and environment, these may include:"
  },
  {
    "kind": "li",
    "text": "Secure authentication and authorization, including ownership checks on protected API endpoints;"
  },
  {
    "kind": "li",
    "text": "Password hashing where local password authentication is used;"
  },
  {
    "kind": "li",
    "text": "Parameterized database queries and backend validation of API inputs;"
  },
  {
    "kind": "li",
    "text": "Repository URL validation and server-side request forgery (SSRF) protections designed to block localhost, internal networks, and cloud metadata endpoints;"
  },
  {
    "kind": "li",
    "text": "Isolated repository retrieval and scanning environments with resource limits, file-size limits, and timeouts;"
  },
  {
    "kind": "li",
    "text": "Rate limiting and abuse monitoring on sensitive endpoints;"
  },
  {
    "kind": "li",
    "text": "Redaction of detected secrets from logs, stored evidence, and AI requests where technically feasible;"
  },
  {
    "kind": "li",
    "text": "Protection of API keys and other secrets through environment or secrets-management facilities; and"
  },
  {
    "kind": "li",
    "text": "Error handling designed to avoid exposing stack traces or sensitive information to users."
  },
  {
    "kind": "p",
    "text": "No method of transmission or storage is completely secure. We cannot guarantee absolute security. If a personal-data breach occurs, we will investigate and provide notifications to affected individuals and authorities where required by applicable law."
  },
  {
    "kind": "h2",
    "text": "8. Your Privacy Rights and Choices"
  },
  {
    "kind": "p",
    "text": "Depending on your location and applicable law, you may have rights to:"
  },
  {
    "kind": "li",
    "text": "Request access to personal information we hold about you;"
  },
  {
    "kind": "li",
    "text": "Request correction of inaccurate or incomplete information;"
  },
  {
    "kind": "li",
    "text": "Request deletion of personal information, subject to lawful exceptions;"
  },
  {
    "kind": "li",
    "text": "Object to or request restriction of certain processing;"
  },
  {
    "kind": "li",
    "text": "Request a copy of certain information in a structured, commonly used format;"
  },
  {
    "kind": "li",
    "text": "Withdraw consent where processing is based on consent; and"
  },
  {
    "kind": "li",
    "text": "Opt out of direct marketing communications."
  },
  {
    "kind": "p",
    "text": "To exercise a right or raise a privacy complaint, contact us at [privacy contact email]. We may need to verify your identity before responding. We will respond within the period required by applicable law. You may also have the right to complain to your local data-protection authority."
  },
  {
    "kind": "h2",
    "text": "9. International Data Transfers"
  },
  {
    "kind": "p",
    "text": "Our service providers may process information in countries other than the country in which you are located. Where required by applicable law, we will use an appropriate transfer mechanism or safeguard, such as Standard Contractual Clauses or an equivalent lawful mechanism."
  },
  {
    "kind": "p",
    "text": "[Specify hosting, database, backup, Git-provider, and AI-provider processing locations and the transfer safeguards used before launch.]"
  },
  {
    "kind": "h2",
    "text": "10. Cookies and Local Storage"
  },
  {
    "kind": "p",
    "text": "The Services may use strictly necessary cookies, session tokens, or local storage to authenticate users, maintain sessions, protect the application, and remember essential preferences. If analytics, advertising, or other non-essential tracking technologies are introduced, we will update this Policy and obtain consent where required by law."
  },
  {
    "kind": "p",
    "text": "[Confirm the exact cookies, local-storage keys, analytics tools, and consent controls used by the production application.]"
  },
  {
    "kind": "h2",
    "text": "11. Children and Minors"
  },
  {
    "kind": "p",
    "text": "The Services are not intended for children under the age of [16 / applicable local minimum age]. We do not knowingly collect personal information from children in violation of applicable law. If you believe a child has provided personal information to us, contact [privacy contact email] so we can review and take appropriate action."
  },
  {
    "kind": "h2",
    "text": "12. Changes to This Privacy Policy"
  },
  {
    "kind": "p",
    "text": "We may update this Policy as the Services, laws, or our practices change. We will update the version or “last updated” date and, where changes are material, provide additional notice through the Services or by email where appropriate. Your continued use of the Services after an updated Policy becomes effective is subject to the updated Policy, to the extent permitted by law."
  },
  {
    "kind": "h2",
    "text": "13. Contact Us"
  },
  {
    "kind": "p",
    "text": "For privacy questions, requests, or complaints, contact:"
  },
  {
    "kind": "p",
    "text": "SHIELD-X Development Team (ST Solutions)\nEmail: [privacy contact email]\nPostal address: [business address]\nPrivacy contact / representative: [name or role, if applicable]"
  }
],
  pdfPath,
  docxPath,
};

export const termsDocument: LegalDocument = {
  title: 'Terms & Conditions',
  cover,
  blocks: [
  {
    "kind": "h1",
    "text": "PART 2 — TERMS OF SERVICE"
  },
  {
    "kind": "p",
    "text": "Thank you for your interest in SHIELD-X. These Terms of Service (“Terms”) govern your access to and use of the SHIELD-X platform and VibeGuard source-code security scanner (collectively, the “Services”), operated by the SHIELD-X Development Team (ST Solutions) (“SHIELD-X,” “we,” “us,” or “our”)."
  },
  {
    "kind": "p",
    "text": "By creating an account, accessing, or using the Services, you agree to these Terms. If you use the Services on behalf of a company or other organization, you represent that you are authorized to accept these Terms on its behalf. If you do not agree, do not access or use the Services."
  },
  {
    "kind": "h2",
    "text": "1. Description of the Services"
  },
  {
    "kind": "p",
    "text": "SHIELD-X is an AI-assisted application security platform. The initial prototype focuses on VibeGuard, a source-code security scanner. The Services accept an authorized Git repository URL, validate it, retrieve the repository in an isolated environment, run selected security-scanning tools and deterministic rules, normalize results into structured findings, use a third-party AI service to explain findings and suggest remediation guidance, store scan records and findings, and generate a structured security report."
  },
  {
    "kind": "p",
    "text": "The Services are security-assistance tools. They do not guarantee that an application is completely secure and are not a substitute for a professional security audit, penetration test, secure code review, legal compliance assessment, or formal certification."
  },
  {
    "kind": "h2",
    "text": "2. Eligibility and Account Responsibilities"
  },
  {
    "kind": "p",
    "text": "You must be legally able to enter into a binding agreement in your jurisdiction to use the Services. You agree to provide accurate registration information, keep it reasonably current, maintain the confidentiality of your login credentials, and promptly notify us at [support contact email] if you suspect unauthorized access to your account."
  },
  {
    "kind": "p",
    "text": "You are responsible for activity conducted through your account, except to the extent caused by our breach of these Terms or applicable law. Do not share account credentials or permit unauthorized access."
  },
  {
    "kind": "h2",
    "text": "3. Acceptable Use and Repository Authorization"
  },
  {
    "kind": "p",
    "text": "You may submit only repositories that you own or that you have explicit permission and legal authority to scan. By submitting a repository, you represent and warrant that the submission and scan are authorized and do not violate any law, contract, confidentiality obligation, intellectual-property right, or third-party right."
  },
  {
    "kind": "p",
    "text": "Private repositories may be accessed only through a secure authorization mechanism that SHIELD-X makes available. Do not submit access tokens, passwords, private keys, or other credentials in a repository URL or ordinary text field."
  },
  {
    "kind": "p",
    "text": "You agree not to:"
  },
  {
    "kind": "li",
    "text": "Probe, attack, damage, disrupt, or gain unauthorized access to any system, network, account, or the Services;"
  },
  {
    "kind": "li",
    "text": "Interfere with the operation, availability, or security of the Services or connected infrastructure;"
  },
  {
    "kind": "li",
    "text": "Bypass or attempt to bypass authentication, authorization, isolation, resource limits, timeouts, or rate limits;"
  },
  {
    "kind": "li",
    "text": "Submit repositories that you are not authorized to scan or that are intended to attack, exploit, or probe SHIELD-X or third parties;"
  },
  {
    "kind": "li",
    "text": "Submit malicious content designed to exploit the scanning environment, including scripts or package-install hooks intended to execute during processing;"
  },
  {
    "kind": "li",
    "text": "Use the Services to transmit malware, viruses, worms, corrupted files, or other harmful code;"
  },
  {
    "kind": "li",
    "text": "Attempt prompt injection or other manipulation intended to override application security rules, extract secrets, or cause the AI feature to produce unsafe or unauthorized actions;"
  },
  {
    "kind": "li",
    "text": "Reverse engineer, decompile, disassemble, copy, modify, or create derivative works of the Services except to the extent such restriction is prohibited by law;"
  },
  {
    "kind": "li",
    "text": "Use the Services to infringe intellectual-property, privacy, confidentiality, or other rights;"
  },
  {
    "kind": "li",
    "text": "Transmit unlawful, threatening, harassing, deceptive, defamatory, or otherwise prohibited material;"
  },
  {
    "kind": "li",
    "text": "Send spam, unsolicited promotions, or other unauthorized solicitations;"
  },
  {
    "kind": "li",
    "text": "Impersonate another person or misrepresent your identity or authority; or"
  },
  {
    "kind": "li",
    "text": "Use the Services in violation of applicable laws or regulations."
  },
  {
    "kind": "p",
    "text": "We may investigate suspected violations, restrict or suspend access, remove prohibited material where applicable, and report unlawful conduct to competent authorities where appropriate or legally required."
  },
  {
    "kind": "h2",
    "text": "4. AI-Assisted Explanations — Nature and Limitations"
  },
  {
    "kind": "p",
    "text": "Security detection is performed primarily by supported scanning tools and deterministic security rules. AI is used to explain findings, describe potential impact, and suggest remediation and verification steps."
  },
  {
    "kind": "p",
    "text": "AI-generated explanations and remediation guidance are advisory only. They may be incomplete, imprecise, outdated, or unsuitable for your specific codebase. You must independently evaluate any suggested change, test it, and ensure it does not introduce new defects or security issues."
  },
  {
    "kind": "p",
    "text": "AI output must be considered alongside the underlying scanner result and evidence. A vulnerability should not be treated as resolved solely because an AI explanation says it is fixed. Appropriate follow-up scanning and, where necessary, manual validation should be performed."
  },
  {
    "kind": "h2",
    "text": "5. Supported Technologies and Known Limitations"
  },
  {
    "kind": "p",
    "text": "The prototype supports a limited set of languages, frameworks, and security checks. Initial intended support includes React, Next.js, Node.js, and Express-based projects, together with supported dependency manifests. Support for additional frameworks and checks may be added over time."
  },
  {
    "kind": "p",
    "text": "The Services may produce false positives (reporting a possible issue that is not a vulnerability) and false negatives (failing to identify an actual vulnerability). Findings may be categorized by severity and confidence and may distinguish verified findings, potential risks, and checks that could not be performed. A scan is not proof that a repository is free from vulnerabilities."
  },
  {
    "kind": "p",
    "text": "The following capabilities are roadmap items and are not included unless expressly made available and separately agreed: full AI coding-assistant integrations, automated pull-request checks, complete deployment-readiness assessment, runtime monitoring, incident management, gateway traffic blocking, advanced policy management, endpoint monitoring, and enterprise integrations."
  },
  {
    "kind": "p",
    "text": "The Services require internet access for cloud APIs and online dependency checks. Availability of third-party services, package registries, Git providers, and AI services may affect scan completeness or timing."
  },
  {
    "kind": "h2",
    "text": "6. Your Content and License to SHIELD-X"
  },
  {
    "kind": "p",
    "text": "You retain ownership of the repositories, source code, and other content that you submit (“Your Content”). These Terms do not transfer ownership of Your Content to SHIELD-X."
  },
  {
    "kind": "p",
    "text": "You grant SHIELD-X a limited, non-exclusive, worldwide, royalty-free license to access, retrieve, host temporarily, reproduce as technically necessary, process, analyze, and display Your Content solely to provide, secure, troubleshoot, and support the Services you request. This license ends when the relevant processing and retention are complete, except for copies retained in backups or as required by law."
  },
  {
    "kind": "p",
    "text": "You represent that you have all rights and permissions necessary to grant this license and to submit Your Content for scanning. You are responsible for ensuring that Your Content does not violate third-party rights or applicable law."
  },
  {
    "kind": "p",
    "text": "We do not claim ownership of Your Content and do not use repository source code to train AI models. Any use of third-party tools or providers is subject to the safeguards described in the Privacy Policy."
  },
  {
    "kind": "h2",
    "text": "7. SHIELD-X Intellectual Property"
  },
  {
    "kind": "p",
    "text": "The Services, including their software, design, branding, documentation, interfaces, and underlying technology, are owned by SHIELD-X or its licensors and are protected by intellectual-property laws. Except for the limited right to use the Services in accordance with these Terms, no ownership or other intellectual-property rights are transferred to you."
  },
  {
    "kind": "p",
    "text": "You may not remove or obscure proprietary notices displayed in or with the Services. “SHIELD-X,” “VibeGuard,” and related names or logos may be trademarks or service marks of their respective owners. No trademark license is granted except as necessary for ordinary use of the Services."
  },
  {
    "kind": "h2",
    "text": "8. Reports and Feedback"
  },
  {
    "kind": "p",
    "text": "Subject to these Terms, you may use reports generated for your submitted repositories for your internal business, educational, or development purposes. You are responsible for reviewing reports before relying on or distributing them and for ensuring that sharing a report does not disclose secrets, confidential information, or third-party material."
  },
  {
    "kind": "p",
    "text": "If you provide suggestions, ideas, or feedback, you grant SHIELD-X a non-exclusive, worldwide, royalty-free right to use and incorporate that feedback to improve the Services, without compensation or obligation to you. This does not grant SHIELD-X ownership of Your Content."
  },
  {
    "kind": "h2",
    "text": "9. Fees and Payment"
  },
  {
    "kind": "p",
    "text": "[Choose and complete the applicable model before launch.] The Services may be offered free of charge during the prototype or evaluation period. If paid plans, usage-based charges, or subscriptions are introduced, pricing, billing intervals, taxes, renewal terms, cancellation rules, and refund terms will be disclosed before you make a purchase. You authorize the applicable charges only by completing the relevant purchase or subscription process."
  },
  {
    "kind": "p",
    "text": "Unless stated otherwise at the time of purchase, fees are non-refundable except where required by applicable law or expressly stated in a separate written agreement."
  },
  {
    "kind": "h2",
    "text": "10. Third-Party Services"
  },
  {
    "kind": "p",
    "text": "The Services may rely on or interoperate with third-party Git hosting providers, scanning tools, package registries, cloud infrastructure, databases, and AI providers. Third-party services are not controlled by SHIELD-X and may be subject to separate terms, privacy policies, availability limits, or service interruptions."
  },
  {
    "kind": "p",
    "text": "We are not responsible for third-party services to the extent permitted by law. Your use of a third-party service may require a separate account or acceptance of that provider’s terms."
  },
  {
    "kind": "h2",
    "text": "11. Service Availability, Changes, and Support"
  },
  {
    "kind": "p",
    "text": "We aim to keep the Services available and reliable but do not guarantee uninterrupted, error-free, or continuous availability. We may modify, suspend, or discontinue any feature to maintain security, comply with law, address technical issues, or improve the Services."
  },
  {
    "kind": "p",
    "text": "Support is provided through [support contact email or support channel], subject to the support level, if any, described in a separate plan or agreement. We may perform maintenance and updates that temporarily affect availability."
  },
  {
    "kind": "h2",
    "text": "12. Suspension and Termination"
  },
  {
    "kind": "p",
    "text": "You may stop using the Services at any time and may request account deletion through [account deletion method or contact email]. We may suspend or terminate access if we reasonably believe you have violated these Terms, created a security risk, failed to pay applicable fees, or if suspension is necessary to comply with law or protect the Services, users, or third parties."
  },
  {
    "kind": "p",
    "text": "Where reasonably practicable and legally permitted, we will provide notice and an opportunity to address the issue before termination. On termination, your right to use the Services ends. Data handling and deletion will be governed by the Privacy Policy and applicable law. Provisions that by their nature should survive termination will remain in effect, including provisions concerning ownership, disclaimers, limitation of liability, indemnification, and dispute resolution."
  },
  {
    "kind": "h2",
    "text": "13. Disclaimers"
  },
  {
    "kind": "p",
    "text": "TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, THE SERVICES ARE PROVIDED “AS IS” AND “AS AVAILABLE,” WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS, IMPLIED, STATUTORY, OR OTHERWISE. SHIELD-X DISCLAIMS IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, AND NON-INFRINGEMENT."
  },
  {
    "kind": "p",
    "text": "SHIELD-X DOES NOT WARRANT THAT THE SERVICES WILL IDENTIFY EVERY VULNERABILITY, THAT SCAN RESULTS WILL BE COMPLETE OR ACCURATE, THAT AI-GENERATED GUIDANCE WILL BE CORRECT, OR THAT THE SERVICES WILL MEET EVERY REQUIREMENT OF YOUR ENVIRONMENT. YOU ARE RESPONSIBLE FOR YOUR SECURITY DECISIONS, CODE CHANGES, TESTING, DEPLOYMENT, AND COMPLIANCE OBLIGATIONS."
  },
  {
    "kind": "p",
    "text": "Nothing in these Terms excludes a warranty or right that cannot lawfully be excluded."
  },
  {
    "kind": "h2",
    "text": "14. Limitation of Liability"
  },
  {
    "kind": "p",
    "text": "TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, SHIELD-X AND ITS TEAM MEMBERS, AFFILIATES, LICENSORS, AND SERVICE PROVIDERS WILL NOT BE LIABLE for indirect, incidental, special, consequential, exemplary, or punitive damages, or for loss of profits, revenue, business opportunities, goodwill, data, or anticipated savings, arising out of or related to the Services or these Terms."
  },
  {
    "kind": "p",
    "text": "TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, THE TOTAL AGGREGATE LIABILITY OF SHIELD-X FOR ALL CLAIMS ARISING OUT OF OR RELATING TO THE SERVICES OR THESE TERMS WILL NOT EXCEED [AMOUNT OR FEES PAID DURING THE PREVIOUS 12 MONTHS — SELECT AFTER LEGAL REVIEW]."
  },
  {
    "kind": "p",
    "text": "These limitations apply regardless of the legal theory and even if a party has been advised of the possibility of such damages. They do not apply to liability that cannot be limited or excluded under applicable law."
  },
  {
    "kind": "h2",
    "text": "15. Indemnification"
  },
  {
    "kind": "p",
    "text": "To the extent permitted by applicable law, you agree to defend, indemnify, and hold harmless SHIELD-X and its team members, affiliates, and service providers from third-party claims, liabilities, damages, losses, and reasonable expenses (including legal fees) arising from or related to: (a) Your Content; (b) your unauthorized submission or scanning of a repository; (c) your violation of these Terms or applicable law; or (d) your infringement of a third party’s rights."
  },
  {
    "kind": "p",
    "text": "We will provide reasonable notice of a claim and cooperate, at your expense, with the defense. You may not settle a claim in a way that imposes an obligation or admission on SHIELD-X without our prior written consent. This section is subject to applicable law."
  },
  {
    "kind": "h2",
    "text": "16. Privacy"
  },
  {
    "kind": "p",
    "text": "Our collection and use of personal information are described in the SHIELD-X Privacy Policy, which forms part of the overall terms governing your use of the Services. If there is a conflict between these Terms and the Privacy Policy concerning personal-data processing, the Privacy Policy will govern that subject, subject to applicable law."
  },
  {
    "kind": "h2",
    "text": "17. Notices and Electronic Communications"
  },
  {
    "kind": "p",
    "text": "We may send service-related communications, including account notices, security alerts, scan updates, policy changes, and support responses, by email, through the Services, or by another reasonable electronic method. You agree to receive these service-related communications electronically. Marketing communications, if any, will be sent in accordance with applicable consent and opt-out requirements."
  },
  {
    "kind": "h2",
    "text": "18. Governing Law and Dispute Resolution"
  },
  {
    "kind": "p",
    "text": "These Terms are governed by the laws of [jurisdiction], without regard to conflict-of-law rules, except where mandatory consumer or data-protection laws provide otherwise. The courts located in [city, jurisdiction] will have [exclusive / non-exclusive] jurisdiction over disputes arising from these Terms, subject to mandatory rights under applicable law."
  },
  {
    "kind": "h2",
    "text": "19. Changes to These Terms"
  },
  {
    "kind": "p",
    "text": "We may update these Terms to reflect changes to the Services, legal requirements, or business practices. We will update the version or effective date and provide additional notice of material changes where appropriate. If you do not agree to revised Terms, you must stop using the Services. Continued use after the effective date of revised Terms constitutes acceptance to the extent permitted by law."
  },
  {
    "kind": "h2",
    "text": "20. General Provisions"
  },
  {
    "kind": "p",
    "text": "Entire agreement. These Terms and the Privacy Policy, together with any applicable order form or written agreement, form the entire agreement between you and SHIELD-X concerning the Services and replace prior agreements on that subject."
  },
  {
    "kind": "p",
    "text": "Severability. If any provision is held unenforceable, it will be modified to the minimum extent necessary or severed, and the remaining provisions will remain in effect."
  },
  {
    "kind": "p",
    "text": "No waiver. A failure or delay in enforcing a provision is not a waiver of the right to enforce it later."
  },
  {
    "kind": "p",
    "text": "Assignment. You may not assign or transfer these Terms without our prior written consent. SHIELD-X may assign these Terms as part of a merger, acquisition, reorganization, or transfer of substantially all relevant assets, subject to applicable law."
  },
  {
    "kind": "p",
    "text": "No agency. These Terms do not create a partnership, joint venture, employment, or agency relationship between you and SHIELD-X."
  },
  {
    "kind": "p",
    "text": "Force majeure. SHIELD-X is not responsible for delay or failure caused by events beyond its reasonable control, including natural disasters, widespread internet or infrastructure failures, labor disputes, governmental actions, or interruptions of third-party services."
  },
  {
    "kind": "p",
    "text": "Language. [Specify the controlling language if translations are provided.]"
  },
  {
    "kind": "h2",
    "text": "21. Contact Information"
  },
  {
    "kind": "p",
    "text": "For questions about these Terms or the Services, contact:"
  },
  {
    "kind": "p",
    "text": "SHIELD-X Development Team (ST Solutions)\nEmail: [support contact email]\nBusiness address: [business address]\nWebsite: [official website URL]"
  }
],
  pdfPath,
  docxPath,
};
