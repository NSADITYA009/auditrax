import mongoose from 'mongoose';
import ensureDb from '@/lib/db.js';
import { DataSource } from '@/lib/models.js';
import { env } from '@/lib/env.js';
import { getTokensFromCode } from '@/lib/googleDrive.js';

export async function GET(request) {
  await ensureDb();
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');

  try {
    if (!code || !state) return Response.redirect(`${env.frontendUrl}/documents?error=missing_params`);

    const stateData = JSON.parse(Buffer.from(state, 'base64').toString('utf8'));
    const { org_id } = stateData;
    if (!org_id || !mongoose.Types.ObjectId.isValid(org_id)) {
      return Response.redirect(`${env.frontendUrl}/documents?error=invalid_org_id`);
    }

    const tokens = await getTokensFromCode(code);
    const dataSource = await DataSource.create({
      org_id: new mongoose.Types.ObjectId(org_id),
      type: 'google_drive',
      drive_folder_id: null,
      oauth_token_enc: JSON.stringify(tokens),
      sync_status: 'idle',
    });

    return Response.redirect(`${env.frontendUrl}/documents?drive=connected&source_id=${dataSource._id}`);
  } catch {
    return Response.redirect(`${env.frontendUrl}/documents?error=auth_failed`);
  }
}
