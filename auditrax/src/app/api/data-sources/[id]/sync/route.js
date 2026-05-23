import fs from 'fs';
import path from 'path';
import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { DataSource, Document } from '@/lib/models.js';
import { listFilesInFolder, downloadFile, getFileType } from '@/lib/googleDrive.js';

export async function POST(request, { params }) {
  await ensureDb();
  const { id } = await params;
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  let dataSource = null;
  try {
    dataSource = await DataSource.findOne({ _id: id, org_id: user.org_id });
    if (!dataSource) return Response.json({ error: { message: 'Data source not found' } }, { status: 404 });
    if (!dataSource.drive_folder_id) return Response.json({ error: { message: 'No folder selected. Call select-folder first.' } }, { status: 400 });

    dataSource.sync_status = 'syncing';
    await dataSource.save();

    const tokens = JSON.parse(dataSource.oauth_token_enc || '{}');
    const driveFiles = await listFilesInFolder(tokens, dataSource.drive_folder_id);
    const storageDir = path.join(process.cwd(), 'storage', user.org_id);
    fs.mkdirSync(storageDir, { recursive: true });

    let synced = 0;
    let skipped = 0;

    for (const file of driveFiles) {
      const fileType = getFileType(file.mimeType, file.name);
      if (!fileType) {
        skipped++;
        continue;
      }

      const existingDoc = await Document.findOne({ drive_file_id: file.id, org_id: user.org_id });
      if (existingDoc) {
        skipped++;
        continue;
      }

      try {
        const content = await downloadFile(tokens, file.id, file.mimeType);
        const fileName = fileType === 'gdoc' ? `${file.name}.pdf` : file.name;
        const filePath = path.join(storageDir, `${file.id}_${fileName}`);
        fs.writeFileSync(filePath, content);

        await Document.create({
          source_id: dataSource._id,
          org_id: user.org_id,
          drive_file_id: file.id,
          file_name: file.name,
          file_type: fileType,
          status: 'pending',
          chunk_count: 0,
        });
        synced++;
      } catch {
        skipped++;
      }
    }

    dataSource.sync_status = 'idle';
    dataSource.last_synced_at = new Date();
    await dataSource.save();

    return Response.json({ synced, skipped, total_in_folder: driveFiles.length });
  } catch (err) {
    if (dataSource) {
      try {
        dataSource.sync_status = 'error';
        await dataSource.save();
      } catch {}
    }
    return Response.json({ error: { message: err.message } }, { status: 500 });
  }
}
