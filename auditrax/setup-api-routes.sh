#!/bin/bash
# Setup script to create API routes for Auditrax backend integration
# This script should be run from the project root directory

# Create directories
mkdir -p src/app/api/organisations/join
mkdir -p src/app/api/assess

echo "✓ Created API directories"

# Create organisations/route.js
cat > src/app/api/organisations/route.js << 'EOF'
import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { Organization, User } from '@/lib/models.js';
import { randomBytes } from 'crypto';

function generateInviteCode() {
  return randomBytes(4).toString('hex').toUpperCase();
}

export async function POST(request) {
  await ensureDb();
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  try {
    const body = await request.json().catch(() => ({}));
    const { name, industry, size, region } = body;

    if (!name) return Response.json({ error: { message: 'name is required' } }, { status: 400 });
    if (!industry) return Response.json({ error: { message: 'industry is required' } }, { status: 400 });
    if (!size) return Response.json({ error: { message: 'size is required' } }, { status: 400 });
    if (!region) return Response.json({ error: { message: 'region is required' } }, { status: 400 });

    const inviteCode = generateInviteCode();

    const organization = await Organization.create({
      name,
      industry,
      size,
      region,
      invite_code: inviteCode,
      created_by: user.id,
    });

    await User.findByIdAndUpdate(user.id, { org_id: organization._id });

    return Response.json(
      {
        message: 'Organisation created successfully',
        organisation: {
          id: organization._id,
          name: organization.name,
          invite_code: inviteCode,
          created_at: organization.created_at,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Organisation creation error:', err);
    return Response.json({ error: { message: err.message } }, { status: 500 });
  }
}

export async function GET(request) {
  await ensureDb();
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  try {
    const organization = await Organization.findById(user.org_id).lean();
    if (!organization) {
      return Response.json({ error: { message: 'Organisation not found' } }, { status: 404 });
    }

    return Response.json({
      organisation: {
        id: organization._id,
        name: organization.name,
        industry: organization.industry,
        size: organization.size,
        region: organization.region,
        invite_code: organization.invite_code,
        created_at: organization.created_at,
      },
    });
  } catch (err) {
    console.error('Organisation fetch error:', err);
    return Response.json({ error: { message: err.message } }, { status: 500 });
  }
}
EOF

# Create organisations/join/route.js
cat > src/app/api/organisations/join/route.js << 'EOF'
import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { Organization, User } from '@/lib/models.js';

export async function POST(request) {
  await ensureDb();
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  try {
    const body = await request.json().catch(() => ({}));
    const { invite_code } = body;

    if (!invite_code) {
      return Response.json({ error: { message: 'invite_code is required' } }, { status: 400 });
    }

    const organization = await Organization.findOne({ invite_code: invite_code.toUpperCase() });
    if (!organization) {
      return Response.json({ error: { message: 'Invalid invite code' } }, { status: 404 });
    }

    await User.findByIdAndUpdate(user.id, { org_id: organization._id });

    return Response.json({
      message: 'Successfully joined organisation',
      organisation: {
        id: organization._id,
        name: organization.name,
        industry: organization.industry,
        size: organization.size,
        region: organization.region,
      },
    });
  } catch (err) {
    console.error('Join organisation error:', err);
    return Response.json({ error: { message: err.message } }, { status: 500 });
  }
}
EOF

echo "✓ Created organisations API routes"

# Create assess/status/route.js
cat > src/app/api/assess/status/route.js << 'EOF'
import { getDb } from '@/lib/mongodb.js';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const jobId = searchParams.get('jobId');

    if (!jobId) {
      return NextResponse.json({ error: 'jobId is required' }, { status: 400 });
    }

    const db = await getDb();
    const job = await db.collection('jobs').findOne({ jobId });

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    return NextResponse.json({
      jobId,
      status: job.status,
      progress: job.progress || 0,
      total: job.total || 0,
      createdAt: job.createdAt,
      completedAt: job.completedAt,
    });
  } catch (err) {
    console.error('Status check error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
EOF

echo "✓ Created assess status route"

echo ""
echo "✅ Setup complete! All API routes have been created."
echo ""
echo "Next steps:"
echo "1. Update src/app/onboarding/page.js to call /api/organisations"
echo "2. Update src/app/app/evidence-hub/page.js to call /api/documents"
echo "3. Update services.js to call real APIs instead of mock data"
echo "4. Test the integration end-to-end"
