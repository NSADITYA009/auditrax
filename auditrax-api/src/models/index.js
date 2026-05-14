import mongoose from "mongoose";

const { Schema, model, models } = mongoose;

/* 1. ORGANIZATIONS */
const organizationSchema = new Schema(
  {
    name: { type: String, required: true },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

/* 2. USERS */
const userSchema = new Schema(
  {
    org_id: { type: Schema.Types.ObjectId, ref: "Organization", required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    name: { type: String, required: true },
    image: { type: String },
    role: { type: String, enum: ["admin", "member", "viewer"], default: "admin" },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

/* 3. ACCOUNTS */
const accountSchema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    provider: { type: String, required: true },
    provider_account_id: { type: String, required: true },
    access_token: { type: String },
    refresh_token: { type: String },
    expires_at: { type: Number },
  },
  { timestamps: true }
);

/* 4. DATA SOURCES */
const dataSourceSchema = new Schema(
  {
    org_id: { type: Schema.Types.ObjectId, ref: "Organization", required: true },
    type: { type: String, enum: ["google_drive", "upload"], required: true },
    drive_folder_id: { type: String },
    oauth_token_enc: { type: String },
    sync_status: {
      type: String,
      enum: ["idle", "syncing", "error"],
      default: "idle",
    },
    last_synced_at: { type: Date },
  },
  { timestamps: true }
);

/* 5. DOCUMENTS */
const documentSchema = new Schema(
  {
    source_id: { type: Schema.Types.ObjectId, ref: "DataSource", required: true },
    org_id: { type: Schema.Types.ObjectId, ref: "Organization", required: true },
    drive_file_id: { type: String },
    file_name: { type: String, required: true },
    file_type: {
      type: String,
      enum: ["pdf", "docx", "txt", "gdoc"],
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "processing", "ready", "failed"],
      default: "pending",
    },
    chunk_count: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

/* 6. DOCUMENT CHUNKS */
const documentChunkSchema = new Schema(
  {
    document_id: { type: Schema.Types.ObjectId, ref: "Document", required: true },
    chunk_index: { type: Number, required: true },
    text: { type: String, required: true },
    pinecone_vector_id: { type: String },
    page_number: { type: Number },
    token_count: { type: Number },
  },
  { timestamps: true }
);

/* 7. ISO REQUIREMENTS */
const isoRequirementSchema = new Schema(
  {
    code: { type: String, required: true, unique: true },
    type: {
      type: String,
      enum: ["clause", "annex_a_control"],
      required: true,
    },
    theme: { type: String },
    title: { type: String, required: true },
    description: { type: String },
    assessment_questions: [{ type: String }],
    expected_evidence: [{ type: String }],
    keywords: [{ type: String }],
  },
  { timestamps: true }
);

/* 8. ASSESSMENTS */
const assessmentSchema = new Schema(
  {
    org_id: { type: Schema.Types.ObjectId, ref: "Organization", required: true },
    created_by: { type: Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    status: {
      type: String,
      enum: ["running", "completed", "failed"],
      default: "running",
    },
    compliant_count: { type: Number, default: 0 },
    partial_count: { type: Number, default: 0 },
    non_compliant_count: { type: Number, default: 0 },
    insufficient_count: { type: Number, default: 0 },
    overall_score: { type: Number, default: 0 },
    completed_at: { type: Date },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

/* 9. EVALUATIONS */
const evaluationSchema = new Schema(
  {
    assessment_id: { type: Schema.Types.ObjectId, ref: "Assessment", required: true },
    requirement_id: { type: Schema.Types.ObjectId, ref: "IsoRequirement", required: true },
    compliance: {
      type: String,
      enum: ["compliant", "partial", "non_compliant", "insufficient_evidence"],
      required: true,
    },
    confidence_score: { type: Number, min: 0, max: 1 },
    rationale: { type: String },
    suggested_action: { type: String },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

/* 10. EVIDENCE */
const evidenceSchema = new Schema(
  {
    evaluation_id: { type: Schema.Types.ObjectId, ref: "Evaluation", required: true },
    document_id: { type: Schema.Types.ObjectId, ref: "Document", required: true },
    chunk_id: { type: Schema.Types.ObjectId, ref: "DocumentChunk", required: true },
    snippet: { type: String, required: true },
    relevance_score: { type: Number, min: 0, max: 1 },
  },
  { timestamps: true }
);

/* 11. REPORTS */
const reportSchema = new Schema(
  {
    assessment_id: { type: Schema.Types.ObjectId, ref: "Assessment", required: true },
    org_id: { type: Schema.Types.ObjectId, ref: "Organization", required: true },
    type: { type: String, enum: ["full", "gap_analysis"], required: true },
    storage_key: { type: String, required: true },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

/* Indexes */
accountSchema.index({ provider: 1, provider_account_id: 1 }, { unique: true });
documentSchema.index({ org_id: 1, status: 1 });
documentChunkSchema.index({ document_id: 1, chunk_index: 1 }, { unique: true });
assessmentSchema.index({ org_id: 1, created_at: -1 });
evaluationSchema.index({ assessment_id: 1, requirement_id: 1 }, { unique: true });
evidenceSchema.index({ evaluation_id: 1 });

export const Organization =
  models.Organization || model("Organization", organizationSchema, "organizations");

export const User =
  models.User || model("User", userSchema, "users");

export const Account =
  models.Account || model("Account", accountSchema, "accounts");

export const DataSource =
  models.DataSource || model("DataSource", dataSourceSchema, "data_sources");

export const Document =
  models.Document || model("Document", documentSchema, "documents");

export const DocumentChunk =
  models.DocumentChunk || model("DocumentChunk", documentChunkSchema, "document_chunks");

export const IsoRequirement =
  models.IsoRequirement || model("IsoRequirement", isoRequirementSchema, "iso_requirements");

export const Assessment =
  models.Assessment || model("Assessment", assessmentSchema, "assessments");

export const Evaluation =
  models.Evaluation || model("Evaluation", evaluationSchema, "evaluations");

export const Evidence =
  models.Evidence || model("Evidence", evidenceSchema, "evidence");

export const Report =
  models.Report || model("Report", reportSchema, "reports");