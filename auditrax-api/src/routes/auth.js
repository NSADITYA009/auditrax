import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { Organization, User, Account } from "../models/index.js";

const router = Router();

async function syncSignedInUser(req, res) {
  const {
    email = req.user?.email,
    name = req.user?.name,
    image = req.user?.image,
    provider = "google",
    provider_account_id = req.user?.user_id || req.user?.email,
    access_token,
    refresh_token,
    expires_at,
  } = req.body || {};

  if (!email) {
    return res.status(400).json({ error: { message: "email is required" } });
  }

  const cleanEmail = email.toLowerCase().trim();
  const displayName = name || cleanEmail.split("@")[0] || "Auditrax User";
  const domain = cleanEmail.split("@")[1] || "default";
  const orgName = `${domain} Organization`;

  let org = await Organization.findOne({ name: orgName });
  if (!org) {
    org = await Organization.create({ name: orgName });
    console.log(`[auth] created org: ${orgName} (${org._id})`);
  }

  let user = await User.findOne({ email: cleanEmail });
  if (!user) {
    user = await User.create({
      org_id: org._id,
      email: cleanEmail,
      name: displayName,
      image,
      role: "admin",
    });
    console.log(`[auth] created user: ${cleanEmail} (${user._id})`);
  } else {
    user.org_id = user.org_id || org._id;
    user.name = displayName;
    user.image = image;
    await user.save();
  }

  let account = null;
  if (provider && provider_account_id) {
    account = await Account.findOne({ provider, provider_account_id });

    if (!account) {
      account = await Account.create({
        user_id: user._id,
        provider,
        provider_account_id,
        access_token,
        refresh_token,
        expires_at,
      });
      console.log(`[auth] linked ${provider} account for ${cleanEmail}`);
    } else {
      account.user_id = user._id;
      account.access_token = access_token;
      account.refresh_token = refresh_token;
      account.expires_at = expires_at;
      await account.save();
    }
  }

  return res.json({
    message: "User synced successfully",
    organization: org,
    user,
    account,
    user_id: user._id.toString(),
    org_id: org._id.toString(),
    email: user.email,
    name: user.name,
    role: user.role,
  });
}

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// Preferred endpoint for frontend after Google login.
router.post("/sync", requireAuth, async (req, res, next) => {
  try {
    await syncSignedInUser(req, res);
  } catch (err) {
    next(err);
  }
});

// Backwards-compatible endpoint used by current frontend auth.js.
router.post("/signin-callback", requireAuth, async (req, res, next) => {
  try {
    await syncSignedInUser(req, res);
  } catch (err) {
    next(err);
  }
});

export default router;
