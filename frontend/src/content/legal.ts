/**
 * Legal content scoped to the currently implemented prototype. It must be
 * reviewed by the project owner and qualified counsel before release. Contact,
 * jurisdiction, liability, and website placeholders still require completion.
 */
export type LegalBlock =
  | { kind: 'h1' | 'h2' | 'h3' | 'p' | 'li'; text: string }
  | { kind: 'table'; rows: string[][] };

export interface LegalDocument {
  title: string;
  /** Cover lines and document-information table. */
  cover: LegalBlock[];
  blocks: LegalBlock[];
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
    "text": "SHIELD-X Application Security Platform"
  },
  {
    "kind": "p",
    "text": "Prepared by: SHIELD-X Development Team (ST Solutions)\nVersion: 1.0  |  December 2026\nApplies to: Current SHIELD-X prototype functionality described in these pages"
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
        "SHIELD-X"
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
    "text": "This Privacy Policy describes information processed by the current SHIELD-X web application and its authenticated scan API. The prototype supports account registration and sign-in, public GitHub repository scans, stored scan findings, and scan reports."
  },
  {
    "kind": "p",
    "text": "A “Device” means any computer or electronic device used to access the Services, including a desktop computer, laptop, mobile phone, or tablet. “Information” means the personal information, repository content, technical data, scan data, and other information described in this Policy."
  },
  {
    "kind": "p",
    "text": "Use of the Services is subject to applicable privacy law. The service operator must determine and document the lawful basis and any required consent before production deployment."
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
    "text": "Account registration. Registration collects your full name, email address, and password for submission to the configured Supabase authentication service. The frontend does not persist the password. Authentication data is handled by Supabase under its applicable terms and privacy policy."
  },
  {
    "kind": "p",
    "text": "Repository submission. The current scan endpoint accepts a public github.com HTTPS repository URL only. The repository name is derived from the URL, and the backend retrieves the default branch; branch selection and private repository access are not supported. The frontend asks you to confirm authorization before submitting, but that confirmation is not included in the API request or stored with the scan. The repository URL and scan results are persisted. Do not place credentials in the URL."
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
    "text": "The application and its hosting or infrastructure providers may process request and error logs to operate and troubleshoot the service. Log contents and retention depend on the deployed infrastructure; this frontend does not configure or provide a log-retention schedule."
  },
  {
    "kind": "p",
    "text": "Do not submit passwords, access tokens, or private keys in repository URLs or ordinary form fields. The AI-report service applies pattern-based redaction to selected finding text before sending it to the configured AI provider; this does not establish that all secret-like content is identified or redacted in every system log or stored report."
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
    "text": "Repository content and dependency metadata downloaded temporarily for scanner processing. The backend attempts to remove the downloaded temporary directory after the scan."
  },
  {
    "kind": "li",
    "text": "Scanner findings and outcomes. Finding records include fields such as scanner, rule identifier, title, description, severity, status, recommendation, and optional file and line location. Confidence and category fields are not stored in finding records. The report JSON stores scanner output and may contain data such as source excerpts returned by a scanner."
  },
  {
    "kind": "li",
    "text": "AI-assisted explanation, potential impact, and remediation text when report generation succeeds. The API does not produce fix-verification results."
  },
  {
    "kind": "li",
    "text": "Reports, including report format, generation timestamp, summary, and report content."
  },
  {
    "kind": "p",
    "text": "The current scanner workflow downloads repository content and invokes the configured scanners; the npm audit command uses --ignore-scripts and does not install dependencies. Scanner coverage and outcomes depend on the repository and each scanner's returned status."
  },
  {
    "kind": "p",
    "text": "The AI-report service applies pattern-based redaction to selected finding fields before sending them to its provider. Scanner results are also included in report JSON, so do not submit repositories containing secrets unless you are authorized to do so and have assessed the associated data-handling risk."
  },
  {
    "kind": "h3",
    "text": "1.5 Current Product Limitations"
  },
  {
    "kind": "li",
    "text": "We do not ask users to enter access tokens, passwords, or credentials in the repository URL field."
  },
  {
    "kind": "li",
    "text": "Private repository access, branch selection, rescanning, and finding-status changes are not available in the current application."
  },
  {
    "kind": "li",
    "text": "The AI provider's processing and retention practices are governed by its own terms and configuration; review those before submitting repository data."
  },
  {
    "kind": "li",
    "text": "The application stores scan records, finding records, and report JSON in its configured database. The current API does not offer self-service deletion or export."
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
    "text": "To generate AI-assisted explanations, impact, and remediation from selected finding data; pattern-based redaction is applied to selected text fields before the AI request."
  },
  {
    "kind": "li",
    "text": "To maintain scan history and display stored scan findings and reports."
  },
  {
    "kind": "li",
    "text": "To respond to support requests, feedback, complaints, and other communications."
  },
  {
    "kind": "li",
    "text": "To operate the service and troubleshoot scan or account errors."
  },
  {
    "kind": "li",
    "text": "To display service and policy information in the application."
  },
  {
    "kind": "li",
    "text": "To comply with applicable law, enforce our Terms, and protect our legal rights."
  },
  {
    "kind": "p",
    "text": "The current frontend does not include advertising, repository rescan, account deletion, or data-export controls. Processing by the authentication, database, hosting, and AI providers is subject to their own terms and configuration."
  },
  {
    "kind": "h2",
    "text": "3. AI-Assisted Explanations — How Your Data Is Processed"
  },
  {
    "kind": "p",
    "text": "Security findings are produced by configured scanners. When report generation succeeds, AI may return an explanation, potential impact, and remediation for scanner findings. AI does not return verification results."
  },
  {
    "kind": "p",
    "text": "The backend sends selected finding fields, including titles, descriptions, severity, scanner, rule, location, and scanner recommendations, to the configured Groq AI service to generate report text. Pattern-based redaction is applied to selected text fields. The full repository is not included in that AI request. Groq's handling of request data is governed by its applicable policies and configuration."
  },
  {
    "kind": "p",
    "text": "AI output is advisory and may be incomplete, inaccurate, or unsuitable for your environment. Review suggestions before applying them. The application does not verify fixes; independently validate any remediation."
  },
  {
    "kind": "p",
    "text": "Before production use, review the AI provider's current data-processing terms and retention settings."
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
    "text": "The authentication, database, hosting, and AI providers may process information under their own terms and configuration. Contact details for provider inquiries must be completed before production."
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
    "text": "Information may be processed by the service providers used to run authentication, database, hosting, scanning, and AI-report features. Their own terms and configuration govern their processing."
  },
  {
    "kind": "h2",
    "text": "6. Data Retention"
  },
  {
    "kind": "p",
    "text": "The current application has no configured retention schedule exposed to users and no self-service account or scan deletion feature. Scan records, findings, and report JSON are saved in the configured database. The hosting and database configuration determines how long records and logs remain available; no specific period is promised here."
  },
  {
    "kind": "table",
    "rows": [
      [
        "Data category",
        "Current application behavior"
      ],
      [
        "Temporary cloned repository copies",
        "The backend attempts to remove the temporary downloaded repository directory after scanning."
      ],
      [
        "Scan records, findings, and reports",
        "Saved in the configured database; no retention period or self-service deletion is provided by the current API."
      ],
      [
        "Account data",
        "Authentication records are managed by the configured Supabase service; no in-app account deletion is available."
      ],
      [
        "Security and audit logs",
        "Retention depends on the deployed infrastructure and is not specified by the frontend."
      ]
    ]
  },
  {
    "kind": "p",
    "text": "For data-access, correction, or deletion requests, use the contact details below. The application has no self-service export or deletion controls; request handling and any applicable legal timelines must be confirmed by the service operator."
  },
  {
    "kind": "h2",
    "text": "7. Security Measures"
  },
  {
    "kind": "p",
    "text": "The current implementation uses Supabase authentication, requires authentication for scan routes, scopes scan history and detail requests to the authenticated user, uses parameterized database queries, and attempts to remove temporary repository downloads after scanning. These implementation details do not constitute an independent security audit or certification."
  },
  {
    "kind": "li",
    "text": "Supabase authentication and authenticated scan endpoints;"
  },
  {
    "kind": "li",
    "text": "Scan ownership checks for history and detail requests;"
  },
  {
    "kind": "li",
    "text": "Parameterized database queries;"
  },
  {
    "kind": "li",
    "text": "Backend validation that scan URLs use the supported public GitHub repository format;"
  },
  {
    "kind": "li",
    "text": "Pattern-based redaction of selected finding text fields sent to the AI-report service;"
  },
  {
    "kind": "li",
    "text": "Temporary repository-directory cleanup attempted after a scan;"
  },
  {
    "kind": "li",
    "text": "Frontend session tokens are sent to the backend as bearer tokens;"
  },
  {
    "kind": "li",
    "text": "AI provider credentials are configured on the backend, not exposed in frontend code; and"
  },
  {
    "kind": "li",
    "text": "Additional security controls depend on deployment and have not been independently assessed."
  },
  {
    "kind": "p",
    "text": "No method of transmission or storage can be represented as completely secure. This prototype makes no security certification or absolute-security promise. Incident response and notifications are handled by the service operator as required by applicable law."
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
    "text": "To exercise a right or raise a privacy complaint, contact us at [privacy contact email]. The service operator may need to verify your identity. Request handling is subject to applicable law. You may also have the right to complain to your local data-protection authority."
  },
  {
    "kind": "h2",
    "text": "9. International Data Transfers"
  },
  {
    "kind": "p",
    "text": "Service providers may process information in countries other than the country in which you are located. Processing locations and transfer safeguards depend on provider configuration and are not specified by this frontend; review the providers' current terms."
  },
  {
    "kind": "p",
    "text": "Specific hosting, database, backup, Git-provider, and AI-provider processing locations and transfer safeguards have not been documented here; confirm them with the service operator and providers before production."
  },
  {
    "kind": "h2",
    "text": "10. Cookies and Local Storage"
  },
  {
    "kind": "p",
    "text": "The frontend stores the authentication session token in browser localStorage or sessionStorage according to the Remember me choice. This implementation does not describe the cookies or storage practices of hosting, authentication, or other providers; consult their applicable notices."
  },
  {
    "kind": "p",
    "text": "No analytics or advertising behavior is described by this frontend policy. Review the deployed application and its providers before production use."
  },
  {
    "kind": "h2",
    "text": "11. Children and Minors"
  },
  {
    "kind": "p",
    "text": "The current application does not enforce an age check. The service operator must determine the applicable minimum age and related obligations before production use. For privacy questions, contact [privacy contact email]."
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
    "text": "These Terms of Service (“Terms”) govern use of the current SHIELD-X web application and scan API, operated by the SHIELD-X Development Team (ST Solutions) (“SHIELD-X,” “we,” “us,” or “our”)."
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
    "text": "The current prototype accepts public github.com HTTPS repository URLs and scans the repository default branch synchronously using Semgrep, Gitleaks, and npm audit where its required root package-lock.json is present. Scan, finding, and report data are stored by the backend. A report may include AI-generated explanations, impact, and remediation. The application does not currently provide private-repository access, branch selection, live scan progress, re-scan, finding-status updates, or fix-verification results."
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
    "text": "The current scan API does not support private repositories. Do not submit access tokens, passwords, private keys, or other credentials in a repository URL or ordinary text field."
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
    "text": "Bypass or attempt to bypass authentication or authorization controls;"
  },
  {
    "kind": "li",
    "text": "Submit repositories that you are not authorized to scan or that are intended to attack, exploit, or probe SHIELD-X or third parties;"
  },
  {
    "kind": "li",
    "text": "Submit content intended to disrupt or compromise the Services or third-party systems;"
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
    "text": "Configured scanners produce findings. When AI report generation succeeds, AI may explain findings, describe potential impact, and suggest remediation; it does not provide verification results."
  },
  {
    "kind": "p",
    "text": "AI-generated explanations and remediation guidance are advisory only. They may be incomplete, imprecise, outdated, or unsuitable for your specific codebase. You must independently evaluate any suggested change, test it, and ensure it does not introduce new defects or security issues."
  },
  {
    "kind": "p",
    "text": "AI output is advisory and may be incomplete or inaccurate. Review suggestions before use. The application does not verify that a remediation fixed a finding; absence from a later scan is not proof of a fix."
  },
  {
    "kind": "h2",
    "text": "5. Supported Technologies and Known Limitations"
  },
  {
    "kind": "p",
    "text": "Scanner coverage depends on the contents of the submitted repository and the status returned by each scanner. npm audit is skipped when the repository root does not contain package-lock.json. The application reports scanner outcomes, including completed, skipped, or failed checks; a skipped or failed scanner has not completed that check."
  },
  {
    "kind": "p",
    "text": "The Services may produce false positives and false negatives. Live finding records include severity and available scanner metadata, but do not store confidence or category fields. A scan is not proof that a repository is free from vulnerabilities."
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
    "text": "You grant SHIELD-X permission to retrieve and process the submitted public repository content to perform the requested scan and generate its report. Scanner findings and report JSON are saved in the backend database. Temporary repository files are cleaned up by a backend cleanup attempt after scanning; no retention duration is promised for database or infrastructure data."
  },
  {
    "kind": "p",
    "text": "You represent that you have all rights and permissions necessary to grant this license and to submit Your Content for scanning. You are responsible for ensuring that Your Content does not violate third-party rights or applicable law."
  },
  {
    "kind": "p",
    "text": "You retain ownership of your repository content. Selected finding fields are sent to the configured AI provider as described in the Privacy Policy; that provider's data handling is governed by its own terms and configuration."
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
    "text": "You may not remove or obscure proprietary notices displayed in or with the Services. “SHIELD-X” and related names or logos may be trademarks or service marks of their respective owners. No trademark license is granted except as necessary for ordinary use of the Services."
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
    "text": "The current application does not expose a payment or subscription flow. Any future paid offering would require separate pricing and terms before purchase."
  },
  {
    "kind": "p",
    "text": "No fees are collected through the current application."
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
    "text": "You may stop using the Services at any time. The current application does not expose an account-deletion flow; contact details for the service operator must be completed before production. Access may be restricted where required by law or to address a security or service issue."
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
};
