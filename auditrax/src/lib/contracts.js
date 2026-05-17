/**
 * @typedef {"compliant" | "partial" | "missing" | "not_assessed"} ComplianceStatus
 */

/**
 * @typedef {"admin" | "member" | "auditor"} UserRole
 */

/**
 * @typedef {Object} User
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {UserRole} role
 */

/**
 * @typedef {Object} Organisation
 * @property {string} id
 * @property {string} name
 * @property {string} industry
 * @property {string} createdAt
 */

/**
 * @typedef {"built-in" | "custom"} StandardType
 */

/**
 * @typedef {Object} Standard
 * @property {string} id
 * @property {string} name
 * @property {StandardType} type
 * @property {string} description
 * @property {number} controlCount
 */

/**
 * @typedef {Object} Control
 * @property {string} id
 * @property {string} category
 * @property {string} title
 * @property {string} description
 */

/**
 * @typedef {Object} Assessment
 * @property {string} id
 * @property {string} controlId
 * @property {string} category
 * @property {string} title
 * @property {ComplianceStatus} status
 * @property {number} confidence
 * @property {string} report
 * @property {string[]} suggestions
 * @property {string} lastEvaluated
 */

/**
 * @typedef {"google_drive" | "upload"} EvidenceSource
 */

/**
 * @typedef {"indexed" | "processing" | "error"} EvidenceProcessingStatus
 */

/**
 * @typedef {Object} EvidenceItem
 * @property {string} id
 * @property {string} name
 * @property {EvidenceSource} source
 * @property {EvidenceProcessingStatus} processingStatus
 * @property {string[]} linkedControlIds
 * @property {string} uploadedAt
 */

export const COMPLIANCE_STATUSES = [
  "compliant",
  "partial",
  "missing",
  "not_assessed",
];

export const USER_ROLES = ["admin", "member", "auditor"];


