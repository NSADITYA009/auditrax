import { NextResponse } from 'next/server';
import { getAll } from '@/services/assessmentService';

export async function GET() {
  try {
    const assessments = await getAll();
    return NextResponse.json(assessments);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// import ensureDb from '@/lib/db.js';
// import { requireApiUser } from '@/lib/requireApiUser.js';
// import { Assessment, Evaluation, IsoRequirement } from '@/lib/models.js';

// export async function GET(request) {
//   await ensureDb();
//   const { user, error } = await requireApiUser(request);
//   if (error) return error;
//   const items = await Assessment.find({ org_id: user.org_id }).sort({ created_at: -1 }).lean();
//   return Response.json({ items, total: items.length });
// }

// export async function POST(request) {
//   await ensureDb();
//   const { user, error } = await requireApiUser(request);
//   if (error) return error;

//   try {
//     const body = await request.json().catch(() => ({}));
//     const name = body?.name || `ISO 27001 Assessment ${new Date().toISOString().slice(0, 10)}`;
//     const requirementIds = Array.isArray(body?.requirement_ids) ? body.requirement_ids : null;
//     const requirementFilter = requirementIds?.length ? { _id: { $in: requirementIds } } : {};
//     const requirements = await IsoRequirement.find(requirementFilter).sort({ code: 1 }).lean();

//     const assessment = await Assessment.create({ org_id: user.org_id, created_by: user.user_id, name, status: 'running' });
//     const statuses = ['compliant', 'partial', 'non_compliant', 'insufficient_evidence'];
//     const counts = { compliant: 0, partial: 0, non_compliant: 0, insufficient_evidence: 0 };

//     const evaluations = requirements.map((requirement, index) => {
//       const compliance = statuses[index % statuses.length];
//       counts[compliance]++;
//       return {
//         assessment_id: assessment._id,
//         requirement_id: requirement._id,
//         compliance,
//         confidence_score: compliance === 'insufficient_evidence' ? 0.35 : 0.75,
//         rationale: `MVP mock result for ${requirement.code}.`,
//         suggested_action: compliance === 'compliant' ? 'Maintain' : 'Upload stronger evidence',
//       };
//     });

//     if (evaluations.length) await Evaluation.insertMany(evaluations);

//     const total = requirements.length || 1;
//     assessment.status = 'completed';
//     assessment.compliant_count = counts.compliant;
//     assessment.partial_count = counts.partial;
//     assessment.non_compliant_count = counts.non_compliant;
//     assessment.insufficient_count = counts.insufficient_evidence;
//     assessment.overall_score = Math.round(((counts.compliant + counts.partial * 0.5) / total) * 100);
//     assessment.completed_at = new Date();
//     await assessment.save();

//     return Response.json({ message: 'Assessment created successfully', assessment }, { status: 201 });
//   } catch (err) {
//     return Response.json({ error: { message: err.message } }, { status: 500 });
//   }
// }
