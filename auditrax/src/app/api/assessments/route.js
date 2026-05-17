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
