#!/usr/bin/env node

import { connectDatabase } from './src/lib/database.js';
import { Assessment, Job, Organization, User, Evaluation } from './src/lib/models.js';
import { randomUUID } from 'crypto';

async function testAssessmentWorkflow() {
  console.log('Starting assessment workflow test...\n');

  try {
    // Connect to database
    await connectDatabase();
    console.log('✓ Connected to database\n');

    // Create test organization
    const org = await Organization.create({
      name: 'Test Organization',
      industry: 'Technology',
      size: 'Medium',
      region: 'US',
    });
    console.log(`✓ Created organization: ${org._id}\n`);

    // Create test user
    const user = await User.create({
      org_id: org._id,
      email: `testuser-${Date.now()}@example.com`,
      name: 'Test User',
      passwordHash: 'hashed_password',
      role: 'admin',
    });
    console.log(`✓ Created user: ${user._id}\n`);

    // Create test assessment
    const assessment = await Assessment.create({
      org_id: org._id,
      created_by: user._id,
      name: `Test Assessment ${new Date().toISOString()}`,
      status: 'running',
      compliant_count: 0,
      partial_count: 0,
      non_compliant_count: 0,
      insufficient_count: 0,
      overall_score: 0,
    });
    console.log(`✓ Created assessment: ${assessment._id}\n`);

    // Create test job
    const jobId = randomUUID();
    const job = await Job.create({
      jobId,
      org_id: org._id,
      assessment_id: assessment._id,
      status: 'running',
      progress: 0,
      total: 0,
    });
    console.log(`✓ Created job: ${jobId}\n`);

    // Test Evaluation model with new fields
    const evaluation = await Evaluation.create({
      assessment_id: assessment._id,
      control_id: '5.1',
      control_title: 'Policies for information security',
      compliance: 'compliant',
      confidence_score: 0.95,
      rationale: 'Test rationale',
      suggested_action: 'Continue monitoring',
    });
    console.log(`✓ Created evaluation: ${evaluation._id}\n`);

    // Query the evaluation to verify
    const queriedEval = await Evaluation.findById(evaluation._id);
    console.log('Evaluation details:');
    console.log(`  - Control ID: ${queriedEval.control_id}`);
    console.log(`  - Control Title: ${queriedEval.control_title}`);
    console.log(`  - Compliance: ${queriedEval.compliance}`);
    console.log(`  - Confidence: ${queriedEval.confidence_score * 100}%`);
    console.log(`  - Rationale: ${queriedEval.rationale}\n`);

    // Verify job structure
    const queriedJob = await Job.findOne({ jobId });
    console.log('Job details:');
    console.log(`  - Status: ${queriedJob.status}`);
    console.log(`  - Progress: ${queriedJob.progress}/${queriedJob.total}`);
    console.log(`  - Created At: ${queriedJob.created_at}\n`);

    // Test status update
    await Job.updateOne(
      { jobId },
      { $set: { status: 'running', total: 45, progress: 5 } }
    );
    const updatedJob = await Job.findOne({ jobId });
    console.log('Updated job status:');
    console.log(`  - Status: ${updatedJob.status}`);
    console.log(`  - Progress: ${updatedJob.progress}/${updatedJob.total}\n`);

    // Test assessment update
    await Assessment.updateOne(
      { _id: assessment._id },
      {
        $set: {
          status: 'completed',
          compliant_count: 30,
          partial_count: 10,
          non_compliant_count: 5,
          insufficient_count: 0,
          overall_score: 87,
          completed_at: new Date(),
        }
      }
    );
    const updatedAssessment = await Assessment.findById(assessment._id);
    console.log('Updated assessment:');
    console.log(`  - Status: ${updatedAssessment.status}`);
    console.log(`  - Compliant: ${updatedAssessment.compliant_count}`);
    console.log(`  - Partial: ${updatedAssessment.partial_count}`);
    console.log(`  - Non-Compliant: ${updatedAssessment.non_compliant_count}`);
    console.log(`  - Insufficient: ${updatedAssessment.insufficient_count}`);
    console.log(`  - Overall Score: ${updatedAssessment.overall_score}%\n`);

    console.log('✓ All tests passed!\n');
    console.log('Assessment workflow is properly configured and ready for use.');

    process.exit(0);
  } catch (err) {
    console.error('✗ Test failed:', err.message);
    console.error(err);
    process.exit(1);
  }
}

testAssessmentWorkflow();
