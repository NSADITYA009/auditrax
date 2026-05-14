import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { Organization, User, Account } from "../models/index.js";

const router = Router();

router.get("/me", requireAuth, (req, res) => {
  res.json(req.user);
});

router.post("/signin-callback", requireAuth, async (req, res) => {
  try {
    const {
      email,
      name,
      image,
      provider,
      provider_account_id,
      access_token,
      refresh_token,
      expires_at,
    } = req.body;

    if (!email || !name) {
      return res.status(400).json({
        error: { message: "email and name are required" },
      });
    }

    const domain = email.split("@")[1] || "default";
    let org = await Organization.findOne({ name: domain });

    if (!org) {
      org = await Organization.create({ name: domain });
      console.log(`[auth] created org: ${domain} (${org._id})`);
    }

    let user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      user = await User.create({
        org_id: org._id,
        email: email.toLowerCase(),
        name,
        image,
        role: "admin",
      });
      console.log(`[auth] created user: ${email} (${user._id})`);
    } else {
      user.name = name;
      user.image = image;
      await user.save();
    }

    if (provider && provider_account_id) {
      const existingAccount = await Account.findOne({
        provider,
        provider_account_id,
      });

      if (!existingAccount) {
        await Account.create({
          user_id: user._id,
          provider,
          provider_account_id,
          access_token,
          refresh_token,
          expires_at,
        });
        console.log(`[auth] linked ${provider} account for ${email}`);
      } else {
        existingAccount.access_token = access_token;
        existingAccount.refresh_token = refresh_token;
        existingAccount.expires_at = expires_at;
        await existingAccount.save();
      }
    }

    res.json({
      user_id: user._id,
      org_id: org._id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
  } catch (err) {
    console.error("[auth] signin-callback error:", err);
    res.status(500).json({
      error: { message: "Failed to process sign-in" },
    });
  }
});

export default router;