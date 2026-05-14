// Seeds the iso_requirements collection with all ISO 27001:2022 requirements.
// 93 Annex A controls (A.5.1 – A.8.34) + 7 mandatory clauses (4 – 10).
//
// Each requirement includes:
//   - assessment_questions: what the LLM should ask when evaluating compliance
//   - expected_evidence: what documents/artifacts prove compliance
//   - keywords: search terms for RAG retrieval from uploaded docs
//
// Run: npm run seed
// Safe to re-run: uses upsert (updates if code exists, inserts if not).

import mongoose from "mongoose";
import { IsoRequirement } from "../models/index.js";
import { env } from "../config/env.js";

const requirements = [
  // ══════════════════════════════════════════════════════════════════════
  // MANDATORY CLAUSES (4–10)
  // ══════════════════════════════════════════════════════════════════════
  {
    code: "4", type: "clause", theme: null,
    title: "Context of the organization",
    description: "The organization should understand internal and external issues, identify relevant interested parties, define the ISMS scope, and establish the ISMS.",
    assessment_questions: [
      "Has the organization identified internal and external issues relevant to information security?",
      "Has the organization identified interested parties and their requirements?",
      "Has the organization defined the scope of the ISMS?",
      "Has the organization established and maintained an ISMS?"
    ],
    expected_evidence: ["ISMS scope document", "Interested parties register", "Organizational context analysis", "Information security policy", "Risk management framework"],
    keywords: ["ISMS scope", "interested parties", "organizational context", "internal issues", "external issues", "information security management system"]
  },
  {
    code: "5", type: "clause", theme: null,
    title: "Leadership",
    description: "Top management shall demonstrate leadership and commitment to the ISMS, establish an information security policy, and assign roles and responsibilities.",
    assessment_questions: [
      "Does top management demonstrate leadership and commitment to the ISMS?",
      "Has an information security policy been established and communicated?",
      "Are information security roles and responsibilities assigned and communicated?"
    ],
    expected_evidence: ["Information security policy signed by management", "Management review meeting minutes", "ISMS roles and responsibilities matrix", "Leadership commitment statement"],
    keywords: ["leadership", "top management", "security policy", "commitment", "roles", "responsibilities", "management review"]
  },
  {
    code: "6", type: "clause", theme: null,
    title: "Planning",
    description: "The organization shall plan actions to address risks and opportunities, establish information security objectives, and plan changes to the ISMS.",
    assessment_questions: [
      "Has the organization performed an information security risk assessment?",
      "Has a risk treatment plan been developed?",
      "Are information security objectives defined and measurable?",
      "Are changes to the ISMS planned and controlled?"
    ],
    expected_evidence: ["Risk assessment report", "Risk treatment plan", "Statement of Applicability", "Information security objectives document", "Risk register"],
    keywords: ["risk assessment", "risk treatment", "security objectives", "statement of applicability", "risk register", "planning"]
  },
  {
    code: "7", type: "clause", theme: null,
    title: "Support",
    description: "The organization shall determine and provide resources, ensure competence, maintain awareness, establish communications, and control documented information.",
    assessment_questions: [
      "Are adequate resources allocated for the ISMS?",
      "Are personnel competent to perform their information security roles?",
      "Is there an information security awareness program?",
      "Is ISMS documentation controlled and maintained?"
    ],
    expected_evidence: ["Training records", "Competency matrix", "Security awareness program materials", "Document control procedure", "Communication plan"],
    keywords: ["resources", "competence", "awareness", "training", "documented information", "communication", "document control"]
  },
  {
    code: "8", type: "clause", theme: null,
    title: "Operation",
    description: "The organization shall plan, implement, and control processes to meet information security requirements, and perform risk assessments and treatment.",
    assessment_questions: [
      "Are operational processes planned and controlled?",
      "Are risk assessments performed at planned intervals?",
      "Is the risk treatment plan implemented?",
      "Are outsourced processes controlled?"
    ],
    expected_evidence: ["Operational procedures", "Risk assessment results", "Risk treatment implementation records", "Change management records"],
    keywords: ["operational planning", "risk assessment", "risk treatment", "process control", "outsourced processes", "change management"]
  },
  {
    code: "9", type: "clause", theme: null,
    title: "Performance evaluation",
    description: "The organization shall monitor, measure, analyse, and evaluate the ISMS performance, conduct internal audits, and perform management reviews.",
    assessment_questions: [
      "Is ISMS performance monitored and measured?",
      "Are internal audits conducted at planned intervals?",
      "Does management review the ISMS regularly?",
      "Are audit findings tracked and addressed?"
    ],
    expected_evidence: ["Internal audit reports", "Management review minutes", "Performance metrics dashboard", "Corrective action records", "Audit program"],
    keywords: ["monitoring", "measurement", "internal audit", "management review", "performance evaluation", "KPI", "metrics"]
  },
  {
    code: "10", type: "clause", theme: null,
    title: "Improvement",
    description: "The organization shall address nonconformities, take corrective actions, and continually improve the ISMS.",
    assessment_questions: [
      "Is there a process for handling nonconformities?",
      "Are corrective actions taken and documented?",
      "Is there evidence of continual improvement of the ISMS?"
    ],
    expected_evidence: ["Nonconformity log", "Corrective action records", "Improvement plan", "Trend analysis of incidents"],
    keywords: ["nonconformity", "corrective action", "continual improvement", "improvement plan"]
  },

  // ══════════════════════════════════════════════════════════════════════
  // ANNEX A.5 — ORGANISATIONAL CONTROLS (37 controls)
  // ══════════════════════════════════════════════════════════════════════
  {
    code: "A.5.1", type: "annex_a_control", theme: "organizational",
    title: "Policies for information security",
    description: "Information security policy and topic-specific policies shall be defined, approved by management, published, communicated, and reviewed.",
    assessment_questions: ["Is there an approved information security policy?", "Are topic-specific policies defined?", "Are policies communicated to all personnel?", "Are policies reviewed at planned intervals?"],
    expected_evidence: ["Information security policy document", "Policy approval records", "Policy communication records", "Policy review schedule"],
    keywords: ["information security policy", "policy review", "policy approval", "security policies"]
  },
  {
    code: "A.5.2", type: "annex_a_control", theme: "organizational",
    title: "Information security roles and responsibilities",
    description: "Information security roles and responsibilities shall be defined and allocated.",
    assessment_questions: ["Are information security roles clearly defined?", "Are responsibilities allocated to specific individuals?", "Is there a RACI matrix or equivalent?"],
    expected_evidence: ["Roles and responsibilities document", "RACI matrix", "Job descriptions with security responsibilities", "Organizational chart"],
    keywords: ["roles", "responsibilities", "RACI", "security officer", "CISO", "job description"]
  },
  {
    code: "A.5.3", type: "annex_a_control", theme: "organizational",
    title: "Segregation of duties",
    description: "Conflicting duties and areas of responsibility shall be segregated.",
    assessment_questions: ["Are conflicting duties identified?", "Are duties segregated to prevent fraud or error?", "Are compensating controls in place where segregation is not feasible?"],
    expected_evidence: ["Segregation of duties matrix", "Access control lists", "Workflow approvals documentation"],
    keywords: ["segregation of duties", "separation of duties", "conflicting duties", "dual control", "four eyes"]
  },
  {
    code: "A.5.4", type: "annex_a_control", theme: "organizational",
    title: "Management responsibilities",
    description: "Management shall require all personnel to apply information security in accordance with established policies and procedures.",
    assessment_questions: ["Does management actively enforce security policies?", "Are personnel required to acknowledge security policies?", "Is management commitment demonstrated?"],
    expected_evidence: ["Policy acknowledgment records", "Management directives", "Security policy sign-off forms"],
    keywords: ["management responsibilities", "policy enforcement", "management commitment", "personnel compliance"]
  },
  {
    code: "A.5.5", type: "annex_a_control", theme: "organizational",
    title: "Contact with authorities",
    description: "The organization shall establish and maintain contact with relevant authorities.",
    assessment_questions: ["Are relevant authorities identified?", "Are contact procedures documented?", "Is there a process for reporting incidents to authorities?"],
    expected_evidence: ["Authority contact list", "Incident reporting procedures", "Regulatory contact records"],
    keywords: ["contact with authorities", "regulatory bodies", "law enforcement", "incident reporting"]
  },
  {
    code: "A.5.6", type: "annex_a_control", theme: "organizational",
    title: "Contact with special interest groups",
    description: "The organization shall establish and maintain contact with special interest groups or specialist security forums.",
    assessment_questions: ["Has the organization identified relevant security forums?", "Is there active participation in security groups?"],
    expected_evidence: ["Membership records", "Meeting attendance records", "Security forum participation"],
    keywords: ["special interest groups", "security forums", "industry groups", "information sharing"]
  },
  {
    code: "A.5.7", type: "annex_a_control", theme: "organizational",
    title: "Threat intelligence",
    description: "Information relating to information security threats shall be collected and analysed to produce threat intelligence.",
    assessment_questions: ["Is threat intelligence collected and analysed?", "Are threat feeds or sources identified?", "Is threat intelligence used in risk assessments?"],
    expected_evidence: ["Threat intelligence reports", "Threat feed subscriptions", "Risk assessment updates based on threats"],
    keywords: ["threat intelligence", "threat feeds", "cyber threats", "threat analysis", "threat landscape"]
  },
  {
    code: "A.5.8", type: "annex_a_control", theme: "organizational",
    title: "Information security in project management",
    description: "Information security shall be integrated into project management.",
    assessment_questions: ["Is security considered in project planning?", "Are security requirements identified for projects?", "Are security reviews part of project milestones?"],
    expected_evidence: ["Project security assessment template", "Project management methodology with security gates", "Security review records"],
    keywords: ["project management", "security in projects", "project risk assessment", "security gates"]
  },
  {
    code: "A.5.9", type: "annex_a_control", theme: "organizational",
    title: "Inventory of information and other associated assets",
    description: "An inventory of information and other associated assets, including owners, shall be developed and maintained.",
    assessment_questions: ["Is there an asset inventory?", "Are asset owners assigned?", "Is the inventory kept up to date?"],
    expected_evidence: ["Asset register", "Asset ownership records", "Asset classification records"],
    keywords: ["asset inventory", "asset register", "asset owner", "information assets", "asset classification"]
  },
  {
    code: "A.5.10", type: "annex_a_control", theme: "organizational",
    title: "Acceptable use of information and other associated assets",
    description: "Rules for the acceptable use and procedures for handling information and other associated assets shall be identified, documented and implemented.",
    assessment_questions: ["Is there an acceptable use policy?", "Are handling procedures defined for classified information?", "Do personnel acknowledge the acceptable use policy?"],
    expected_evidence: ["Acceptable use policy", "Information handling procedures", "Policy acknowledgment records"],
    keywords: ["acceptable use", "information handling", "usage policy", "asset handling"]
  },
  {
    code: "A.5.11", type: "annex_a_control", theme: "organizational",
    title: "Return of assets",
    description: "Personnel shall return all organizational assets upon termination or change of employment.",
    assessment_questions: ["Is there a process for returning assets on termination?", "Are returned assets verified and recorded?"],
    expected_evidence: ["Asset return checklist", "Offboarding procedure", "Asset return records"],
    keywords: ["return of assets", "offboarding", "termination", "asset return checklist"]
  },
  {
    code: "A.5.12", type: "annex_a_control", theme: "organizational",
    title: "Classification of information",
    description: "Information shall be classified according to the information security needs of the organization.",
    assessment_questions: ["Is there an information classification scheme?", "Is information classified based on confidentiality, integrity, and availability?"],
    expected_evidence: ["Information classification policy", "Classification scheme document", "Classified asset examples"],
    keywords: ["information classification", "data classification", "confidential", "restricted", "public", "internal"]
  },
  {
    code: "A.5.13", type: "annex_a_control", theme: "organizational",
    title: "Labelling of information",
    description: "An appropriate set of procedures for information labelling shall be developed and implemented.",
    assessment_questions: ["Are labelling procedures defined?", "Is classified information properly labelled?"],
    expected_evidence: ["Labelling procedures", "Examples of labelled documents", "Labelling guidelines"],
    keywords: ["information labelling", "data labelling", "document marking", "classification labels"]
  },
  {
    code: "A.5.14", type: "annex_a_control", theme: "organizational",
    title: "Information transfer",
    description: "Information transfer rules, procedures, or agreements shall be in place for all types of transfer facilities.",
    assessment_questions: ["Are information transfer policies defined?", "Are secure transfer methods used?", "Are transfer agreements in place with external parties?"],
    expected_evidence: ["Information transfer policy", "Secure file transfer procedures", "Data exchange agreements"],
    keywords: ["information transfer", "data transfer", "secure transfer", "file sharing", "data exchange"]
  },
  {
    code: "A.5.15", type: "annex_a_control", theme: "organizational",
    title: "Access control",
    description: "Rules to control physical and logical access to information and other associated assets shall be established and implemented.",
    assessment_questions: ["Is there an access control policy?", "Is access based on business and security requirements?", "Is the principle of least privilege applied?"],
    expected_evidence: ["Access control policy", "Access control lists", "Role-based access matrix", "Access review records"],
    keywords: ["access control", "least privilege", "role-based access", "RBAC", "access policy", "authorization"]
  },
  {
    code: "A.5.16", type: "annex_a_control", theme: "organizational",
    title: "Identity management",
    description: "The full life cycle of identities shall be managed.",
    assessment_questions: ["Is there an identity management process?", "Are identities created, modified, and deactivated in a controlled manner?"],
    expected_evidence: ["Identity management procedure", "User provisioning records", "Identity lifecycle documentation"],
    keywords: ["identity management", "user provisioning", "identity lifecycle", "user accounts", "IAM"]
  },
  {
    code: "A.5.17", type: "annex_a_control", theme: "organizational",
    title: "Authentication information",
    description: "Allocation and management of authentication information shall be controlled.",
    assessment_questions: ["Is there a password policy?", "Is multi-factor authentication used for sensitive systems?", "Are default passwords changed?"],
    expected_evidence: ["Password policy", "MFA configuration records", "Authentication standards document"],
    keywords: ["authentication", "password policy", "MFA", "multi-factor", "credentials", "two-factor"]
  },
  {
    code: "A.5.18", type: "annex_a_control", theme: "organizational",
    title: "Access rights",
    description: "Access rights shall be provisioned, reviewed, modified and removed in accordance with policies.",
    assessment_questions: ["Are access rights regularly reviewed?", "Are access rights removed promptly on role change or termination?", "Is there an access request and approval process?"],
    expected_evidence: ["Access review records", "Access request forms", "Termination access removal records"],
    keywords: ["access rights", "access review", "user access", "access provisioning", "access removal"]
  },
  {
    code: "A.5.19", type: "annex_a_control", theme: "organizational",
    title: "Information security in supplier relationships",
    description: "Processes shall be defined to manage information security risks associated with supplier products or services.",
    assessment_questions: ["Are supplier security risks assessed?", "Are security requirements communicated to suppliers?"],
    expected_evidence: ["Supplier security policy", "Supplier risk assessments", "Vendor management procedures"],
    keywords: ["supplier security", "vendor management", "third party risk", "supplier relationships"]
  },
  {
    code: "A.5.20", type: "annex_a_control", theme: "organizational",
    title: "Addressing information security within supplier agreements",
    description: "Relevant information security requirements shall be established and agreed with each supplier.",
    assessment_questions: ["Do supplier agreements include security requirements?", "Are NDAs in place with suppliers?", "Are security clauses included in contracts?"],
    expected_evidence: ["Supplier agreements with security clauses", "NDAs", "Security requirements in contracts"],
    keywords: ["supplier agreements", "security clauses", "NDA", "contract security", "vendor agreements"]
  },
  {
    code: "A.5.21", type: "annex_a_control", theme: "organizational",
    title: "Managing information security in the ICT supply chain",
    description: "Processes shall be defined to manage information security risks associated with the ICT supply chain.",
    assessment_questions: ["Are ICT supply chain risks identified?", "Are security requirements defined for ICT suppliers?"],
    expected_evidence: ["ICT supply chain risk assessment", "Supplier security standards", "Supply chain security procedures"],
    keywords: ["ICT supply chain", "supply chain security", "vendor risk", "software supply chain"]
  },
  {
    code: "A.5.22", type: "annex_a_control", theme: "organizational",
    title: "Monitoring, review and change management of supplier services",
    description: "The organization shall regularly monitor, review, and manage change in supplier security practices.",
    assessment_questions: ["Are supplier services regularly monitored?", "Are changes in supplier services managed?", "Are supplier security performance reviews conducted?"],
    expected_evidence: ["Supplier review records", "Service level monitoring reports", "Change management records for suppliers"],
    keywords: ["supplier monitoring", "supplier review", "service level", "supplier performance", "vendor review"]
  },
  {
    code: "A.5.23", type: "annex_a_control", theme: "organizational",
    title: "Information security for use of cloud services",
    description: "Processes for acquisition, use, management and exit from cloud services shall be established.",
    assessment_questions: ["Is there a cloud security policy?", "Are cloud service risks assessed?", "Are cloud exit strategies defined?"],
    expected_evidence: ["Cloud security policy", "Cloud risk assessment", "Cloud service agreements", "Cloud exit plan"],
    keywords: ["cloud security", "cloud services", "SaaS", "IaaS", "PaaS", "cloud risk", "cloud exit"]
  },
  {
    code: "A.5.24", type: "annex_a_control", theme: "organizational",
    title: "Information security incident management planning and preparation",
    description: "The organization shall plan and prepare for managing information security incidents.",
    assessment_questions: ["Is there an incident management plan?", "Are incident response roles defined?", "Are incident procedures documented?"],
    expected_evidence: ["Incident response plan", "Incident response team roster", "Incident management procedures"],
    keywords: ["incident management", "incident response", "incident plan", "security incident", "IR plan"]
  },
  {
    code: "A.5.25", type: "annex_a_control", theme: "organizational",
    title: "Assessment and decision on information security events",
    description: "The organization shall assess information security events and decide if they are incidents.",
    assessment_questions: ["Is there a process for assessing security events?", "Are criteria defined for classifying events as incidents?"],
    expected_evidence: ["Event classification criteria", "Event assessment procedures", "Event logs"],
    keywords: ["security events", "event classification", "incident classification", "event assessment"]
  },
  {
    code: "A.5.26", type: "annex_a_control", theme: "organizational",
    title: "Response to information security incidents",
    description: "Information security incidents shall be responded to in accordance with documented procedures.",
    assessment_questions: ["Are incident response procedures followed?", "Are incidents responded to in a timely manner?"],
    expected_evidence: ["Incident response records", "Incident timeline documentation", "Post-incident reports"],
    keywords: ["incident response", "incident handling", "security response", "incident records"]
  },
  {
    code: "A.5.27", type: "annex_a_control", theme: "organizational",
    title: "Learning from information security incidents",
    description: "Knowledge gained from incidents shall be used to strengthen security controls.",
    assessment_questions: ["Are lessons learned documented after incidents?", "Are security controls improved based on incident findings?"],
    expected_evidence: ["Lessons learned reports", "Post-incident review records", "Control improvement records"],
    keywords: ["lessons learned", "post-incident review", "incident learning", "continuous improvement"]
  },
  {
    code: "A.5.28", type: "annex_a_control", theme: "organizational",
    title: "Collection of evidence",
    description: "Procedures for identification, collection, acquisition and preservation of evidence shall be established.",
    assessment_questions: ["Are evidence collection procedures defined?", "Is digital evidence preserved properly?"],
    expected_evidence: ["Evidence collection procedures", "Chain of custody records", "Forensic investigation guidelines"],
    keywords: ["evidence collection", "digital forensics", "chain of custody", "evidence preservation"]
  },
  {
    code: "A.5.29", type: "annex_a_control", theme: "organizational",
    title: "Information security during disruption",
    description: "The organization shall plan how to maintain information security during disruption.",
    assessment_questions: ["Is information security maintained during disruptions?", "Are business continuity plans aligned with security requirements?"],
    expected_evidence: ["Business continuity plan with security provisions", "Disruption response procedures"],
    keywords: ["business continuity", "disruption", "disaster recovery", "security during disruption"]
  },
  {
    code: "A.5.30", type: "annex_a_control", theme: "organizational",
    title: "ICT readiness for business continuity",
    description: "ICT readiness shall be planned, implemented, maintained and tested based on business continuity objectives.",
    assessment_questions: ["Are ICT continuity requirements defined?", "Are ICT recovery capabilities tested?"],
    expected_evidence: ["ICT continuity plan", "Disaster recovery test results", "Recovery time objectives"],
    keywords: ["ICT continuity", "disaster recovery", "RTO", "RPO", "business continuity testing"]
  },
  {
    code: "A.5.31", type: "annex_a_control", theme: "organizational",
    title: "Legal, statutory, regulatory and contractual requirements",
    description: "Legal and regulatory requirements relevant to information security shall be identified, documented and kept up to date.",
    assessment_questions: ["Are applicable legal requirements identified?", "Is compliance with legal requirements monitored?"],
    expected_evidence: ["Legal requirements register", "Compliance monitoring records", "Regulatory obligations list"],
    keywords: ["legal requirements", "regulatory compliance", "contractual requirements", "GDPR", "privacy law"]
  },
  {
    code: "A.5.32", type: "annex_a_control", theme: "organizational",
    title: "Intellectual property rights",
    description: "The organization shall implement appropriate procedures to protect intellectual property rights.",
    assessment_questions: ["Are intellectual property rights identified and protected?", "Is software licensing compliance monitored?"],
    expected_evidence: ["IP protection procedures", "Software license inventory", "Copyright compliance records"],
    keywords: ["intellectual property", "IP rights", "software licensing", "copyright", "patents"]
  },
  {
    code: "A.5.33", type: "annex_a_control", theme: "organizational",
    title: "Protection of records",
    description: "Records shall be protected from loss, destruction, falsification, unauthorized access and unauthorized release.",
    assessment_questions: ["Are records protected from unauthorized access?", "Is there a records retention policy?"],
    expected_evidence: ["Records management policy", "Retention schedule", "Records protection procedures"],
    keywords: ["records protection", "records management", "retention policy", "data retention"]
  },
  {
    code: "A.5.34", type: "annex_a_control", theme: "organizational",
    title: "Privacy and protection of PII",
    description: "The organization shall meet requirements regarding privacy and protection of personally identifiable information.",
    assessment_questions: ["Is PII identified and classified?", "Are privacy requirements met?", "Is there a privacy policy?"],
    expected_evidence: ["Privacy policy", "PII inventory", "Data protection impact assessment", "Privacy compliance records"],
    keywords: ["privacy", "PII", "personal data", "data protection", "GDPR", "privacy policy"]
  },
  {
    code: "A.5.35", type: "annex_a_control", theme: "organizational",
    title: "Independent review of information security",
    description: "The organization's approach to managing information security shall be reviewed independently at planned intervals.",
    assessment_questions: ["Are independent security reviews conducted?", "Are review findings addressed?"],
    expected_evidence: ["Independent audit reports", "External assessment results", "Review action plans"],
    keywords: ["independent review", "external audit", "security review", "third party audit"]
  },
  {
    code: "A.5.36", type: "annex_a_control", theme: "organizational",
    title: "Compliance with policies, rules and standards for information security",
    description: "Compliance with the organization's information security policies, rules and standards shall be regularly reviewed.",
    assessment_questions: ["Is policy compliance monitored?", "Are compliance reviews conducted regularly?"],
    expected_evidence: ["Compliance review reports", "Policy compliance audit results", "Non-compliance records"],
    keywords: ["policy compliance", "compliance review", "standards compliance", "compliance monitoring"]
  },
  {
    code: "A.5.37", type: "annex_a_control", theme: "organizational",
    title: "Documented operating procedures",
    description: "Operating procedures for information processing facilities shall be documented and made available.",
    assessment_questions: ["Are operating procedures documented?", "Are procedures accessible to relevant personnel?", "Are procedures kept up to date?"],
    expected_evidence: ["Standard operating procedures", "Runbooks", "Procedure documentation repository"],
    keywords: ["operating procedures", "SOP", "runbooks", "documented procedures", "work instructions"]
  },

  // ══════════════════════════════════════════════════════════════════════
  // ANNEX A.6 — PEOPLE CONTROLS (8 controls)
  // ══════════════════════════════════════════════════════════════════════
  {
    code: "A.6.1", type: "annex_a_control", theme: "people",
    title: "Screening",
    description: "Background verification checks on all candidates shall be carried out prior to joining the organization.",
    assessment_questions: ["Are background checks performed on new hires?", "Are screening requirements defined based on role sensitivity?"],
    expected_evidence: ["Background check policy", "Screening records", "Pre-employment verification procedures"],
    keywords: ["screening", "background check", "pre-employment", "verification", "vetting"]
  },
  {
    code: "A.6.2", type: "annex_a_control", theme: "people",
    title: "Terms and conditions of employment",
    description: "Employment agreements shall state the personnel's and organization's responsibilities for information security.",
    assessment_questions: ["Do employment contracts include security responsibilities?", "Are security obligations stated in terms of employment?"],
    expected_evidence: ["Employment contract templates with security clauses", "Terms of employment documents"],
    keywords: ["terms of employment", "employment contract", "security obligations", "employment agreement"]
  },
  {
    code: "A.6.3", type: "annex_a_control", theme: "people",
    title: "Information security awareness, education and training",
    description: "Personnel shall receive appropriate information security awareness, education and training.",
    assessment_questions: ["Is there a security awareness program?", "Do all personnel complete security training?", "Is training content regularly updated?"],
    expected_evidence: ["Training program documentation", "Training completion records", "Awareness campaign materials", "Training schedule"],
    keywords: ["security awareness", "security training", "education", "awareness program", "phishing training"]
  },
  {
    code: "A.6.4", type: "annex_a_control", theme: "people",
    title: "Disciplinary process",
    description: "A disciplinary process shall be formalized for information security policy violations.",
    assessment_questions: ["Is there a documented disciplinary process for security violations?", "Is the process communicated to personnel?"],
    expected_evidence: ["Disciplinary policy", "Disciplinary process documentation", "Communication records"],
    keywords: ["disciplinary process", "policy violation", "sanctions", "disciplinary action"]
  },
  {
    code: "A.6.5", type: "annex_a_control", theme: "people",
    title: "Responsibilities after termination or change of employment",
    description: "Information security responsibilities that remain valid after termination shall be defined and communicated.",
    assessment_questions: ["Are post-termination security responsibilities defined?", "Is there an offboarding process that covers security?"],
    expected_evidence: ["Offboarding checklist", "Post-termination obligations document", "Exit interview procedures"],
    keywords: ["termination", "offboarding", "post-employment", "exit process", "change of employment"]
  },
  {
    code: "A.6.6", type: "annex_a_control", theme: "people",
    title: "Confidentiality or non-disclosure agreements",
    description: "Confidentiality or non-disclosure agreements shall be identified, documented, and signed.",
    assessment_questions: ["Are NDAs required for personnel and contractors?", "Are NDAs regularly reviewed?"],
    expected_evidence: ["NDA templates", "Signed NDA records", "NDA review schedule"],
    keywords: ["NDA", "non-disclosure", "confidentiality agreement", "confidentiality"]
  },
  {
    code: "A.6.7", type: "annex_a_control", theme: "people",
    title: "Remote working",
    description: "Security measures shall be implemented when personnel are working remotely.",
    assessment_questions: ["Is there a remote working policy?", "Are secure remote access methods used?", "Are remote working risks assessed?"],
    expected_evidence: ["Remote working policy", "VPN configuration", "Remote access security guidelines"],
    keywords: ["remote working", "work from home", "VPN", "remote access", "teleworking"]
  },
  {
    code: "A.6.8", type: "annex_a_control", theme: "people",
    title: "Information security event reporting",
    description: "The organization shall provide a mechanism for personnel to report security events.",
    assessment_questions: ["Is there a mechanism for reporting security events?", "Are personnel aware of how to report?"],
    expected_evidence: ["Incident reporting procedure", "Reporting mechanism documentation", "Awareness materials about reporting"],
    keywords: ["event reporting", "incident reporting", "security event", "reporting mechanism"]
  },

  // ══════════════════════════════════════════════════════════════════════
  // ANNEX A.7 — PHYSICAL CONTROLS (14 controls)
  // ══════════════════════════════════════════════════════════════════════
  {
    code: "A.7.1", type: "annex_a_control", theme: "physical",
    title: "Physical security perimeters",
    description: "Security perimeters shall be defined and used to protect areas that contain information and other associated assets.",
    assessment_questions: ["Are physical security perimeters defined?", "Are secure areas protected by appropriate barriers?"],
    expected_evidence: ["Physical security perimeter maps", "Building security plans", "Perimeter protection documentation"],
    keywords: ["physical security", "security perimeter", "secure areas", "physical barriers"]
  },
  {
    code: "A.7.2", type: "annex_a_control", theme: "physical",
    title: "Physical entry",
    description: "Secure areas shall be protected by appropriate entry controls and access points.",
    assessment_questions: ["Are physical entry controls in place?", "Are visitors managed and escorted?", "Are access logs maintained?"],
    expected_evidence: ["Access control system records", "Visitor logs", "Physical access procedures"],
    keywords: ["physical entry", "access control", "visitor management", "badge access", "entry controls"]
  },
  {
    code: "A.7.3", type: "annex_a_control", theme: "physical",
    title: "Securing offices, rooms and facilities",
    description: "Physical security for offices, rooms and facilities shall be designed and implemented.",
    assessment_questions: ["Are offices and facilities physically secured?", "Are server rooms secured with appropriate controls?"],
    expected_evidence: ["Facility security design documents", "Server room access controls", "Office security procedures"],
    keywords: ["office security", "facility security", "server room", "physical protection"]
  },
  {
    code: "A.7.4", type: "annex_a_control", theme: "physical",
    title: "Physical security monitoring",
    description: "Premises shall be continuously monitored for unauthorized physical access.",
    assessment_questions: ["Are CCTV or monitoring systems in place?", "Are monitoring records retained?", "Is monitoring coverage adequate?"],
    expected_evidence: ["CCTV system documentation", "Monitoring records", "Security guard procedures"],
    keywords: ["security monitoring", "CCTV", "surveillance", "physical monitoring", "alarm systems"]
  },
  {
    code: "A.7.5", type: "annex_a_control", theme: "physical",
    title: "Protecting against physical and environmental threats",
    description: "Protection against physical and environmental threats shall be designed and implemented.",
    assessment_questions: ["Are environmental controls in place?", "Is there protection against fire, flood, and other threats?"],
    expected_evidence: ["Environmental risk assessment", "Fire suppression system records", "Environmental monitoring documentation"],
    keywords: ["environmental threats", "fire protection", "flood protection", "natural disaster", "environmental controls"]
  },
  {
    code: "A.7.6", type: "annex_a_control", theme: "physical",
    title: "Working in secure areas",
    description: "Security measures for working in secure areas shall be designed and implemented.",
    assessment_questions: ["Are rules for working in secure areas defined?", "Are secure area access restrictions enforced?"],
    expected_evidence: ["Secure area working procedures", "Access restriction records"],
    keywords: ["secure areas", "restricted areas", "clean room", "secure working"]
  },
  {
    code: "A.7.7", type: "annex_a_control", theme: "physical",
    title: "Clear desk and clear screen",
    description: "Clear desk rules for papers and clear screen rules for information processing facilities shall be enforced.",
    assessment_questions: ["Is there a clear desk and clear screen policy?", "Are screen lock timeouts configured?"],
    expected_evidence: ["Clear desk policy", "Screen lock configuration", "Policy compliance checks"],
    keywords: ["clear desk", "clear screen", "screen lock", "desk policy", "clean desk"]
  },
  {
    code: "A.7.8", type: "annex_a_control", theme: "physical",
    title: "Equipment siting and protection",
    description: "Equipment shall be sited securely and protected.",
    assessment_questions: ["Is equipment sited to reduce environmental risks?", "Is equipment protected from unauthorized access?"],
    expected_evidence: ["Equipment placement guidelines", "Physical protection measures documentation"],
    keywords: ["equipment siting", "equipment protection", "hardware security", "physical equipment"]
  },
  {
    code: "A.7.9", type: "annex_a_control", theme: "physical",
    title: "Security of assets off-premises",
    description: "Off-site assets shall be protected.",
    assessment_questions: ["Are off-site assets tracked?", "Are security measures applied to assets taken off-premises?"],
    expected_evidence: ["Off-site asset register", "Off-site asset protection procedures"],
    keywords: ["off-premises assets", "offsite security", "mobile assets", "asset tracking"]
  },
  {
    code: "A.7.10", type: "annex_a_control", theme: "physical",
    title: "Storage media",
    description: "Storage media shall be managed through their life cycle.",
    assessment_questions: ["Is there a storage media management procedure?", "Are media securely disposed of?"],
    expected_evidence: ["Media management procedures", "Media disposal records", "Media inventory"],
    keywords: ["storage media", "media disposal", "media management", "USB", "hard drive disposal"]
  },
  {
    code: "A.7.11", type: "annex_a_control", theme: "physical",
    title: "Supporting utilities",
    description: "Information processing facilities shall be protected from power failures and other disruptions.",
    assessment_questions: ["Are UPS systems in place?", "Are supporting utilities monitored?"],
    expected_evidence: ["UPS configuration records", "Power supply redundancy documentation", "Utility monitoring records"],
    keywords: ["supporting utilities", "UPS", "power supply", "power failure", "uninterruptible power"]
  },
  {
    code: "A.7.12", type: "annex_a_control", theme: "physical",
    title: "Cabling security",
    description: "Cables carrying power, data or supporting information services shall be protected.",
    assessment_questions: ["Are data and power cables protected from interception?", "Is cabling infrastructure documented?"],
    expected_evidence: ["Cabling diagrams", "Cable protection measures documentation"],
    keywords: ["cabling security", "cable protection", "network cables", "infrastructure cabling"]
  },
  {
    code: "A.7.13", type: "annex_a_control", theme: "physical",
    title: "Equipment maintenance",
    description: "Equipment shall be maintained correctly to ensure availability, integrity and confidentiality.",
    assessment_questions: ["Is there a maintenance schedule for equipment?", "Are maintenance records kept?"],
    expected_evidence: ["Maintenance schedule", "Maintenance logs", "Service agreements"],
    keywords: ["equipment maintenance", "preventive maintenance", "maintenance schedule", "service records"]
  },
  {
    code: "A.7.14", type: "annex_a_control", theme: "physical",
    title: "Secure disposal or re-use of equipment",
    description: "Equipment containing storage media shall be verified to ensure sensitive data is removed prior to disposal.",
    assessment_questions: ["Is there a secure disposal process?", "Are data wiping methods used before disposal?"],
    expected_evidence: ["Disposal procedures", "Data wiping certificates", "Disposal records"],
    keywords: ["secure disposal", "equipment disposal", "data wiping", "degaussing", "e-waste"]
  },

  // ══════════════════════════════════════════════════════════════════════
  // ANNEX A.8 — TECHNOLOGICAL CONTROLS (34 controls)
  // ══════════════════════════════════════════════════════════════════════
  {
    code: "A.8.1", type: "annex_a_control", theme: "technological",
    title: "User endpoint devices",
    description: "Information stored on, processed by or accessible via user endpoint devices shall be protected.",
    assessment_questions: ["Is there an endpoint security policy?", "Are endpoint protection tools deployed?", "Are mobile devices managed?"],
    expected_evidence: ["Endpoint security policy", "MDM configuration", "Endpoint protection deployment records"],
    keywords: ["endpoint devices", "endpoint security", "MDM", "mobile device management", "laptop security"]
  },
  {
    code: "A.8.2", type: "annex_a_control", theme: "technological",
    title: "Privileged access rights",
    description: "The allocation and use of privileged access rights shall be restricted and managed.",
    assessment_questions: ["Are privileged accounts identified and managed?", "Is privileged access regularly reviewed?", "Are admin credentials secured?"],
    expected_evidence: ["Privileged access management policy", "Admin account inventory", "Access review records"],
    keywords: ["privileged access", "admin rights", "root access", "privileged accounts", "PAM"]
  },
  {
    code: "A.8.3", type: "annex_a_control", theme: "technological",
    title: "Information access restriction",
    description: "Access to information shall be restricted in accordance with access control policy.",
    assessment_questions: ["Is access to sensitive information restricted?", "Are access controls enforced at the application level?"],
    expected_evidence: ["Access restriction configurations", "Application access control settings"],
    keywords: ["access restriction", "information access", "data access control", "need to know"]
  },
  {
    code: "A.8.4", type: "annex_a_control", theme: "technological",
    title: "Access to source code",
    description: "Read and write access to source code, development tools and software libraries shall be managed.",
    assessment_questions: ["Is source code access controlled?", "Are code repositories secured?", "Is access to production code restricted?"],
    expected_evidence: ["Source code access policy", "Repository access controls", "Code review procedures"],
    keywords: ["source code", "code repository", "Git access", "code access control", "repository security"]
  },
  {
    code: "A.8.5", type: "annex_a_control", theme: "technological",
    title: "Secure authentication",
    description: "Secure authentication technologies and procedures shall be established and implemented.",
    assessment_questions: ["Is MFA enabled for critical systems?", "Are authentication mechanisms appropriate for the risk level?"],
    expected_evidence: ["Authentication policy", "MFA deployment records", "SSO configuration"],
    keywords: ["secure authentication", "MFA", "multi-factor", "SSO", "single sign-on", "SAML", "OAuth"]
  },
  {
    code: "A.8.6", type: "annex_a_control", theme: "technological",
    title: "Capacity management",
    description: "The use of resources shall be monitored and adjusted in line with capacity requirements.",
    assessment_questions: ["Is resource capacity monitored?", "Are capacity plans in place?", "Are alerts configured for capacity thresholds?"],
    expected_evidence: ["Capacity monitoring dashboards", "Capacity planning documents", "Alert configuration records"],
    keywords: ["capacity management", "resource monitoring", "capacity planning", "scalability", "performance monitoring"]
  },
  {
    code: "A.8.7", type: "annex_a_control", theme: "technological",
    title: "Protection against malware",
    description: "Protection against malware shall be implemented and supported by appropriate user awareness.",
    assessment_questions: ["Is anti-malware software deployed?", "Are malware signatures kept up to date?", "Is there a malware incident response process?"],
    expected_evidence: ["Anti-malware deployment records", "Malware scan reports", "Malware incident procedures"],
    keywords: ["malware protection", "anti-malware", "antivirus", "ransomware", "malware scanning"]
  },
  {
    code: "A.8.8", type: "annex_a_control", theme: "technological",
    title: "Management of technical vulnerabilities",
    description: "Information about technical vulnerabilities shall be obtained and appropriate measures taken.",
    assessment_questions: ["Is there a vulnerability management program?", "Are vulnerability scans performed regularly?", "Are patches applied in a timely manner?"],
    expected_evidence: ["Vulnerability scan reports", "Patch management records", "Vulnerability management policy"],
    keywords: ["vulnerability management", "patch management", "vulnerability scanning", "CVE", "security patching"]
  },
  {
    code: "A.8.9", type: "annex_a_control", theme: "technological",
    title: "Configuration management",
    description: "Configurations of hardware, software, services and networks shall be established, documented and reviewed.",
    assessment_questions: ["Are baseline configurations defined?", "Are configuration changes controlled?", "Are configurations regularly reviewed?"],
    expected_evidence: ["Configuration baselines", "Configuration management database", "Change management records"],
    keywords: ["configuration management", "baseline configuration", "hardening", "system configuration", "CMDB"]
  },
  {
    code: "A.8.10", type: "annex_a_control", theme: "technological",
    title: "Information deletion",
    description: "Information stored in systems or storage media shall be deleted when no longer required.",
    assessment_questions: ["Is there a data deletion policy?", "Are deletion methods appropriate for data sensitivity?", "Is deletion verified?"],
    expected_evidence: ["Data deletion policy", "Deletion records", "Data retention schedule"],
    keywords: ["information deletion", "data deletion", "data erasure", "secure delete", "data retention"]
  },
  {
    code: "A.8.11", type: "annex_a_control", theme: "technological",
    title: "Data masking",
    description: "Data masking shall be used in accordance with access control policies and business requirements.",
    assessment_questions: ["Is data masking applied to sensitive data in non-production environments?", "Are masking techniques appropriate?"],
    expected_evidence: ["Data masking policy", "Masking implementation records", "Test data management procedures"],
    keywords: ["data masking", "data anonymization", "test data", "data obfuscation", "pseudonymization"]
  },
  {
    code: "A.8.12", type: "annex_a_control", theme: "technological",
    title: "Data leakage prevention",
    description: "Data leakage prevention measures shall be applied to systems, networks and devices.",
    assessment_questions: ["Is there a DLP solution in place?", "Are data leakage risks identified?", "Are DLP policies configured?"],
    expected_evidence: ["DLP policy", "DLP tool configuration", "DLP incident reports"],
    keywords: ["data leakage prevention", "DLP", "data loss prevention", "data exfiltration"]
  },
  {
    code: "A.8.13", type: "annex_a_control", theme: "technological",
    title: "Information backup",
    description: "Backup copies of information, software and systems shall be maintained and regularly tested.",
    assessment_questions: ["Are backups performed regularly?", "Are backup restoration tests conducted?", "Are backups stored securely?"],
    expected_evidence: ["Backup policy", "Backup logs", "Restoration test records", "Backup storage documentation"],
    keywords: ["backup", "data backup", "backup testing", "restoration", "recovery point", "backup policy"]
  },
  {
    code: "A.8.14", type: "annex_a_control", theme: "technological",
    title: "Redundancy of information processing facilities",
    description: "Information processing facilities shall be implemented with sufficient redundancy.",
    assessment_questions: ["Are critical systems redundant?", "Is there failover capability?", "Are redundancy measures tested?"],
    expected_evidence: ["High availability architecture documentation", "Failover test records", "Redundancy design documents"],
    keywords: ["redundancy", "high availability", "failover", "disaster recovery", "system redundancy"]
  },
  {
    code: "A.8.15", type: "annex_a_control", theme: "technological",
    title: "Logging",
    description: "Logs that record activities, exceptions, faults and other relevant events shall be produced, stored, protected and analysed.",
    assessment_questions: ["Are logging mechanisms in place for critical systems?", "Are logs protected from tampering?", "Are logs regularly reviewed?"],
    expected_evidence: ["Logging policy", "Log management system configuration", "Log review records"],
    keywords: ["logging", "audit logs", "event logs", "log management", "SIEM", "log review"]
  },
  {
    code: "A.8.16", type: "annex_a_control", theme: "technological",
    title: "Monitoring activities",
    description: "Networks, systems and applications shall be monitored for anomalous behaviour.",
    assessment_questions: ["Is there continuous monitoring of systems?", "Are anomaly detection tools deployed?", "Are monitoring alerts reviewed?"],
    expected_evidence: ["Monitoring tool configuration", "Alert records", "Anomaly detection reports"],
    keywords: ["monitoring", "anomaly detection", "network monitoring", "SIEM", "intrusion detection", "IDS"]
  },
  {
    code: "A.8.17", type: "annex_a_control", theme: "technological",
    title: "Clock synchronisation",
    description: "The clocks of information processing systems shall be synchronised to approved time sources.",
    assessment_questions: ["Are system clocks synchronized?", "Is NTP configured on all systems?"],
    expected_evidence: ["NTP configuration records", "Time synchronization policy"],
    keywords: ["clock synchronisation", "NTP", "time synchronization", "time source"]
  },
  {
    code: "A.8.18", type: "annex_a_control", theme: "technological",
    title: "Use of privileged utility programs",
    description: "The use of utility programs that could override system controls shall be restricted.",
    assessment_questions: ["Are privileged utilities identified?", "Is access to utility programs restricted?"],
    expected_evidence: ["Privileged utility inventory", "Access restriction configurations"],
    keywords: ["privileged utilities", "system utilities", "utility programs", "admin tools"]
  },
  {
    code: "A.8.19", type: "annex_a_control", theme: "technological",
    title: "Installation of software on operational systems",
    description: "Procedures shall be implemented to securely manage software installation on operational systems.",
    assessment_questions: ["Is software installation controlled?", "Is there an approved software list?", "Are unauthorized installations detected?"],
    expected_evidence: ["Software installation policy", "Approved software list", "Installation control mechanisms"],
    keywords: ["software installation", "approved software", "software control", "application whitelisting"]
  },
  {
    code: "A.8.20", type: "annex_a_control", theme: "technological",
    title: "Networks security",
    description: "Networks and network devices shall be secured, managed and controlled.",
    assessment_questions: ["Are network security controls in place?", "Are firewalls configured and maintained?", "Is network segmentation implemented?"],
    expected_evidence: ["Network security policy", "Firewall rules documentation", "Network architecture diagrams"],
    keywords: ["network security", "firewall", "network controls", "network segmentation", "network architecture"]
  },
  {
    code: "A.8.21", type: "annex_a_control", theme: "technological",
    title: "Security of network services",
    description: "Security mechanisms, service levels and service requirements of network services shall be managed.",
    assessment_questions: ["Are network service security requirements defined?", "Are network service agreements in place?"],
    expected_evidence: ["Network service agreements", "SLA documentation", "Network security configurations"],
    keywords: ["network services", "SLA", "network service security", "service level agreement"]
  },
  {
    code: "A.8.22", type: "annex_a_control", theme: "technological",
    title: "Segregation of networks",
    description: "Groups of information services, users and systems shall be segregated in networks.",
    assessment_questions: ["Is network segregation implemented?", "Are production and development networks separated?", "Are VLANs or equivalent used?"],
    expected_evidence: ["Network segmentation diagrams", "VLAN configurations", "Firewall zone documentation"],
    keywords: ["network segregation", "network segmentation", "VLAN", "DMZ", "network zones"]
  },
  {
    code: "A.8.23", type: "annex_a_control", theme: "technological",
    title: "Web filtering",
    description: "Access to external websites shall be managed to reduce exposure to malicious content.",
    assessment_questions: ["Is web filtering implemented?", "Are malicious websites blocked?", "Is web access monitored?"],
    expected_evidence: ["Web filtering policy", "Web filter configuration", "Blocked site categories"],
    keywords: ["web filtering", "URL filtering", "web proxy", "content filtering", "internet access control"]
  },
  {
    code: "A.8.24", type: "annex_a_control", theme: "technological",
    title: "Use of cryptography",
    description: "Rules for the effective use of cryptography, including key management, shall be defined and implemented.",
    assessment_questions: ["Is there a cryptography policy?", "Is data encrypted at rest and in transit?", "Is key management documented?"],
    expected_evidence: ["Cryptography policy", "Encryption configuration records", "Key management procedures"],
    keywords: ["cryptography", "encryption", "key management", "TLS", "SSL", "data encryption", "AES"]
  },
  {
    code: "A.8.25", type: "annex_a_control", theme: "technological",
    title: "Secure development life cycle",
    description: "Rules for the secure development of software and systems shall be established and applied.",
    assessment_questions: ["Is there a secure SDLC policy?", "Are security requirements included in development?", "Are security reviews part of the development process?"],
    expected_evidence: ["Secure SDLC policy", "Security requirements in user stories", "Security review records"],
    keywords: ["secure development", "SDLC", "secure coding", "DevSecOps", "security by design"]
  },
  {
    code: "A.8.26", type: "annex_a_control", theme: "technological",
    title: "Application security requirements",
    description: "Information security requirements shall be identified when developing or acquiring applications.",
    assessment_questions: ["Are security requirements defined for new applications?", "Are security assessments performed on acquired software?"],
    expected_evidence: ["Application security requirements document", "Security assessment reports", "Procurement security checklist"],
    keywords: ["application security", "security requirements", "secure procurement", "application assessment"]
  },
  {
    code: "A.8.27", type: "annex_a_control", theme: "technological",
    title: "Secure system architecture and engineering principles",
    description: "Principles for engineering secure systems shall be established, documented, and applied.",
    assessment_questions: ["Are secure architecture principles documented?", "Are security patterns applied in system design?"],
    expected_evidence: ["Secure architecture guidelines", "System design documents with security considerations", "Architecture review records"],
    keywords: ["secure architecture", "security engineering", "secure design", "architecture principles", "defense in depth"]
  },
  {
    code: "A.8.28", type: "annex_a_control", theme: "technological",
    title: "Secure coding",
    description: "Secure coding principles shall be applied to software development.",
    assessment_questions: ["Are secure coding standards defined?", "Is code reviewed for security vulnerabilities?", "Are developers trained in secure coding?"],
    expected_evidence: ["Secure coding guidelines", "Code review records", "SAST/DAST scan reports", "Developer security training records"],
    keywords: ["secure coding", "code review", "SAST", "DAST", "OWASP", "code security", "static analysis"]
  },
  {
    code: "A.8.29", type: "annex_a_control", theme: "technological",
    title: "Security testing in development and acceptance",
    description: "Security testing processes shall be defined and implemented in the development life cycle.",
    assessment_questions: ["Is security testing performed during development?", "Are penetration tests conducted?", "Are test results tracked and remediated?"],
    expected_evidence: ["Security testing plan", "Penetration test reports", "Test result tracking records"],
    keywords: ["security testing", "penetration testing", "pen test", "acceptance testing", "security QA"]
  },
  {
    code: "A.8.30", type: "annex_a_control", theme: "technological",
    title: "Outsourced development",
    description: "The organization shall direct, monitor and review outsourced system development.",
    assessment_questions: ["Are security requirements included in outsourced development contracts?", "Is outsourced code reviewed for security?"],
    expected_evidence: ["Outsourced development agreements", "Code review records", "Security acceptance criteria"],
    keywords: ["outsourced development", "third party development", "vendor development", "offshore development"]
  },
  {
    code: "A.8.31", type: "annex_a_control", theme: "technological",
    title: "Separation of development, test and production environments",
    description: "Development, testing and production environments shall be separated and secured.",
    assessment_questions: ["Are dev, test, and prod environments separated?", "Is production data used in non-production environments?"],
    expected_evidence: ["Environment separation documentation", "Access controls per environment", "Data handling procedures for test environments"],
    keywords: ["environment separation", "dev test prod", "staging", "production isolation", "environment segregation"]
  },
  {
    code: "A.8.32", type: "annex_a_control", theme: "technological",
    title: "Change management",
    description: "Changes to information processing facilities and systems shall be subject to change management procedures.",
    assessment_questions: ["Is there a change management process?", "Are changes tested before deployment?", "Are changes approved and documented?"],
    expected_evidence: ["Change management policy", "Change request records", "Change approval records", "Post-change review records"],
    keywords: ["change management", "change control", "change request", "CAB", "change advisory board"]
  },
  {
    code: "A.8.33", type: "annex_a_control", theme: "technological",
    title: "Test information",
    description: "Test information shall be appropriately selected, protected and managed.",
    assessment_questions: ["Is production data sanitized before use in testing?", "Is test data managed securely?"],
    expected_evidence: ["Test data management policy", "Data sanitization records", "Test data inventory"],
    keywords: ["test information", "test data", "data sanitization", "synthetic data", "test data management"]
  },
  {
    code: "A.8.34", type: "annex_a_control", theme: "technological",
    title: "Protection of information systems during audit testing",
    description: "Audit tests involving assessment of operational systems shall be planned and agreed.",
    assessment_questions: ["Are audit activities planned to minimize disruption?", "Are audit tools and access controlled?"],
    expected_evidence: ["Audit test plan", "Audit tool access records", "Audit impact assessment"],
    keywords: ["audit testing", "audit protection", "audit tools", "system audit", "audit planning"]
  },
];

async function seed() {
  try {
    console.log("[seed] connecting to database…");
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 10000 });
    console.log("[seed] connected");

    let inserted = 0;
    let updated = 0;

    for (const req of requirements) {
      const result = await IsoRequirement.updateOne(
        { code: req.code },
        { $set: req },
        { upsert: true }
      );
      if (result.upsertedCount > 0) inserted++;
      else if (result.modifiedCount > 0) updated++;
    }

    console.log(`[seed] done — ${inserted} inserted, ${updated} updated, ${requirements.length} total requirements`);
    console.log(`[seed] breakdown: 7 clauses + ${requirements.filter(r => r.type === "annex_a_control").length} Annex A controls`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error("[seed] error:", err.message);
    process.exit(1);
  }
}

seed();