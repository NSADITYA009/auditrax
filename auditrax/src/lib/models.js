import mongoose from 'mongoose';

const { Schema, model, models } = mongoose;

const organizationSchema = new Schema(
  {
    name: { type: String, required: true },
    invite_code: { type: String, unique: true, sparse: true },
    invite_code_created_at: { type: Date },
    created_by: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

const organizationMemberSchema = new Schema(
  {
    org_id: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['owner', 'admin'], default: 'admin', required: true },
    invited_by: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

organizationMemberSchema.index({ org_id: 1, user_id: 1 }, { unique: true });

const userSchema = new Schema(
  {
    org_id: { type: Schema.Types.ObjectId, ref: 'Organization', required: false },
    email: { type: String, required: true, unique: true, lowercase: true },
    name: { type: String, required: true },
    image: { type: String },
    passwordHash: { type: String },
    role: { type: String, enum: ['admin', 'member', 'viewer'], default: 'admin' },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

const whitelistedEmailSchema = new Schema(
  {
    id: { type: String, unique: true, sparse: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    note: { type: String },
    added_at: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

whitelistedEmailSchema.pre('validate', function setWhitelistId(next) {
  if (!this.id) this.id = this._id.toString();
  next();
});

const accountSchema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    provider: { type: String, required: true },
    provider_account_id: { type: String, required: true },
    access_token: { type: String },
    refresh_token: { type: String },
    expires_at: { type: Number },
  },
  { timestamps: true }
);

const dataSourceSchema = new Schema(
  {
    org_id: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    type: { type: String, enum: ['google_drive', 'upload'], required: true },
    drive_folder_id: { type: String },
    oauth_token_enc: { type: String },
    sync_status: { type: String, enum: ['idle', 'syncing', 'error'], default: 'idle' },
    last_synced_at: { type: Date },
  },
  { timestamps: true }
);

const documentSchema = new Schema(
  {
    source_id: { type: Schema.Types.ObjectId, ref: 'DataSource', required: true },
    org_id: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    drive_file_id: { type: String },
    file_name: { type: String, required: true },
    file_type: { type: String, enum: ['pdf', 'docx', 'txt', 'gdoc'], required: true },
    status: { type: String, enum: ['pending', 'processing', 'ready', 'failed'], default: 'pending' },
    chunk_count: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

const documentChunkSchema = new Schema(
  {
    document_id: { type: Schema.Types.ObjectId, ref: 'Document', required: true },
    chunk_index: { type: Number, required: true },
    text: { type: String, required: true },
    pinecone_vector_id: { type: String },
    page_number: { type: Number },
    token_count: { type: Number },
  },
  { timestamps: true }
);

const isoRequirementSchema = new Schema(
  {
    code: { type: String, required: true, unique: true },
    type: { type: String, enum: ['clause', 'annex_a_control'], required: true },
    theme: { type: String },
    title: { type: String, required: true },
    description: { type: String },
    assessment_questions: [{ type: String }],
    expected_evidence: [{ type: String }],
    keywords: [{ type: String }],
  },
  { timestamps: true }
);

const assessmentSchema = new Schema(
  {
    org_id: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    created_by: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    status: { type: String, enum: ['running', 'completed', 'failed'], default: 'running' },
    total_controls: { type: Number, default: 0 },
    compliant_count: { type: Number, default: 0 },
    partial_count: { type: Number, default: 0 },
    non_compliant_count: { type: Number, default: 0 },
    insufficient_count: { type: Number, default: 0 },
    overall_score: { type: Number, default: 0 },
    evidence_coverage: { type: Number, default: 0 },
    confidence_floor: { type: Number, default: 0 },
    average_confidence: { type: Number, default: 0 },
    high_risk_gaps: { type: Number, default: 0 },
    completed_at: { type: Date },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

const assessmentSummarySchema = new Schema(
  {
    assessment_id: { type: Schema.Types.ObjectId, ref: 'Assessment', required: true },
    org_id: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    jobId: { type: String },
    status: { type: String, enum: ['running', 'completed', 'failed', 'canceled'], default: 'running' },
    total_controls: { type: Number, default: 0 },
    compliant_count: { type: Number, default: 0 },
    partial_count: { type: Number, default: 0 },
    non_compliant_count: { type: Number, default: 0 },
    insufficient_count: { type: Number, default: 0 },
    overall_score: { type: Number, default: 0 },
    evidence_coverage: { type: Number, default: 0 },
    confidence_floor: { type: Number, default: 0 },
    average_confidence: { type: Number, default: 0 },
    high_risk_gaps: { type: Number, default: 0 },
    by_theme: { type: Schema.Types.Mixed, default: {} },
    completed_at: { type: Date },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

const evaluationSchema = new Schema(
  {
    assessment_id: { type: Schema.Types.ObjectId, ref: 'Assessment', required: true },
    org_id: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    requirement_id: { type: Schema.Types.ObjectId, ref: 'IsoRequirement' },
    control_id: { type: String, required: true },
    control_title: { type: String },
    compliance: { type: String, enum: ['compliant', 'partial', 'non_compliant', 'insufficient_evidence'], required: true },
    confidence_score: { type: Number, min: 0, max: 1 },
    rationale: { type: String },
    evaluation_result: { type: Schema.Types.Mixed, default: {} },
    ai_summary: { type: String },
    audit_risk: { type: String },
    confidence_label: { type: String },
    evidence_used: {
      type: [
        {
          quote: { type: String },
          relevance: { type: String },
          source: { type: String },
          documentId: { type: Schema.Types.ObjectId, ref: 'Document' },
          chunkId: { type: Schema.Types.ObjectId, ref: 'DocumentChunk' },
          confidence: { type: Number },
        },
      ],
      default: [],
    },
    findings: {
      type: [
        {
          title: { type: String },
          severity: { type: String },
          detail: { type: String },
          evidence: { type: String },
        },
      ],
      default: [],
    },
    suggested_actions: { type: [String], default: [] },
    missing_evidence: { type: [String], default: [] },
    audit_trail: { type: [String], default: [] },
    evaluated_at: { type: Date },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

const evidenceSchema = new Schema(
  {
    evaluation_id: { type: Schema.Types.ObjectId, ref: 'Evaluation', required: true },
    document_id: { type: Schema.Types.ObjectId, ref: 'Document', required: true },
    chunk_id: { type: Schema.Types.ObjectId, ref: 'DocumentChunk', required: true },
    snippet: { type: String, required: true },
    relevance_score: { type: Number, min: 0, max: 1 },
  },
  { timestamps: true }
);

const reportSchema = new Schema(
  {
    assessment_id: { type: Schema.Types.ObjectId, ref: 'Assessment', required: true },
    org_id: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    type: { type: String, enum: ['full', 'gap_analysis'], required: true },
    storage_key: { type: String, required: true },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

const jobSchema = new Schema(
  {
    jobId: { type: String, required: true },
    org_id: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    assessment_id: { type: Schema.Types.ObjectId, ref: 'Assessment', required: true },
    status: { type: String, enum: ['running', 'completed', 'failed', 'canceled'], default: 'running' },
    progress: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    currentControl: { type: String },
    error: { type: String },
    completedAt: { type: Date },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

accountSchema.index({ provider: 1, provider_account_id: 1 }, { unique: true });
whitelistedEmailSchema.index({ email: 1 }, { unique: true });
documentSchema.index({ org_id: 1, status: 1 });
documentChunkSchema.index({ document_id: 1, chunk_index: 1 }, { unique: true });
assessmentSchema.index({ org_id: 1, created_at: -1 });
assessmentSummarySchema.index({ assessment_id: 1 }, { unique: true });
assessmentSummarySchema.index({ org_id: 1, created_at: -1 });
evaluationSchema.index({ assessment_id: 1, control_id: 1 }, { unique: true });
evaluationSchema.index({ assessment_id: 1 });
evaluationSchema.index({ org_id: 1 });
evidenceSchema.index({ evaluation_id: 1 });
jobSchema.index({ org_id: 1, jobId: 1 }, { unique: true });

export const Organization = models.Organization || model('Organization', organizationSchema, 'organizations');
export const OrganizationMember = models.OrganizationMember || model('OrganizationMember', organizationMemberSchema, 'organization_members');
export const User = models.User || model('User', userSchema, 'users');
export const WhitelistedEmail = models.WhitelistedEmail || model('WhitelistedEmail', whitelistedEmailSchema, 'whitelisted_emails');
export const Account = models.Account || model('Account', accountSchema, 'accounts');
export const DataSource = models.DataSource || model('DataSource', dataSourceSchema, 'data_sources');
export const Document = models.Document || model('Document', documentSchema, 'documents');
export const DocumentChunk = models.DocumentChunk || model('DocumentChunk', documentChunkSchema, 'document_chunks');
export const IsoRequirement = models.IsoRequirement || model('IsoRequirement', isoRequirementSchema, 'iso_requirements');
export const Assessment = models.Assessment || model('Assessment', assessmentSchema, 'assessments');
export const AssessmentSummary = models.AssessmentSummary || model('AssessmentSummary', assessmentSummarySchema, 'assessment_summaries');
export const Evaluation = models.Evaluation || model('Evaluation', evaluationSchema, 'evaluations');
export const Evidence = models.Evidence || model('Evidence', evidenceSchema, 'evidence');
export const Report = models.Report || model('Report', reportSchema, 'reports');
export const Job = models.Job || model('Job', jobSchema, 'jobs');
