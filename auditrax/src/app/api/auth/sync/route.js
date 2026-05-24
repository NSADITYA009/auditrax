import ensureDb from '@/lib/db.js';
import { isEmailWhitelisted } from '@/lib/email-whitelist.js';
import { Organization, User, Account } from '@/lib/models.js';

export async function POST(request) {
  try {
    await ensureDb();
    const body = await request.json().catch(() => ({}));

    const {
      email,
      name,
      image,
      provider = 'google',
      provider_account_id = body?.provider_account_id || body?.email,
      access_token,
      refresh_token,
      expires_at,
    } = body || {};

    if (!email) return Response.json({ error: { message: 'email is required' } }, { status: 400 });

    const cleanEmail = email.toLowerCase().trim();
    const displayName = name || cleanEmail.split('@')[0] || 'Auditrax User';
    const domain = cleanEmail.split('@')[1] || 'default';
    const orgName = `${domain} Organization`;

    let user = await User.findOne({ email: cleanEmail });
    if (!user) {
      const canCreateAccount = await isEmailWhitelisted(cleanEmail);
      if (!canCreateAccount) {
        return Response.json({ error: { message: 'This account is not authorised.' } }, { status: 403 });
      }

      let org = await Organization.findOne({ name: orgName });
      if (!org) org = await Organization.create({ name: orgName });

      user = await User.create({ org_id: org._id, email: cleanEmail, name: displayName, image, role: 'admin' });
    } else {
      let org = null;
      if (!user.org_id) {
        org = await Organization.findOne({ name: orgName });
        if (!org) org = await Organization.create({ name: orgName });
      }

      user.org_id = user.org_id || org._id;
      user.name = displayName;
      user.image = image;
      await user.save();
    }

    const org = user.org_id ? await Organization.findById(user.org_id) : null;

    let account = null;
    if (provider && provider_account_id) {
      account = await Account.findOne({ provider, provider_account_id });
      if (!account) {
        account = await Account.create({ user_id: user._id, provider, provider_account_id, access_token, refresh_token, expires_at });
      } else {
        account.user_id = user._id;
        account.access_token = access_token;
        account.refresh_token = refresh_token;
        account.expires_at = expires_at;
        await account.save();
      }
    }

    return Response.json({
      message: 'User synced successfully',
      organization: org,
      user,
      account,
      user_id: user._id.toString(),
      org_id: org?._id?.toString() ?? user.org_id?.toString() ?? null,
      email: user.email,
      name: user.name,
      role: user.role,
    });
  } catch (err) {
    return Response.json({ error: { message: err.message } }, { status: 500 });
  }
}
