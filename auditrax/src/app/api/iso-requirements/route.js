import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { IsoRequirement } from '@/lib/models.js';

export async function GET(request) {
  await ensureDb();
  const { error } = await requireApiUser(request);
  if (error) return error;

  const type = request.nextUrl.searchParams.get('type');
  const theme = request.nextUrl.searchParams.get('theme');
  const filter = {};
  if (type) filter.type = type;
  if (theme) filter.theme = theme;

  const items = await IsoRequirement.find(filter).sort({ code: 1 }).lean();
  return Response.json({ items, total: items.length });
}
