import { randomUUID } from "crypto";

import ensureDb from "./db.js";
import { WhitelistedEmail } from "./models.js";

const defaultSeedEmails = ["wongyikping2002@gmail.com"];

export function normalizeWhitelistEmail(email) {
  return String(email ?? "").trim().toLowerCase();
}

function getSeedEmails() {
  const configured = String(process.env.WHITELIST_SEED_EMAILS ?? "")
    .split(",")
    .map(normalizeWhitelistEmail)
    .filter(Boolean);

  return configured.length ? configured : defaultSeedEmails;
}

export async function seedWhitelistedEmails() {
  await ensureDb();

  const operations = getSeedEmails().map((email) => ({
    updateOne: {
      filter: { email },
      update: {
        $setOnInsert: {
          id: randomUUID(),
          email,
          note: "Initial access seed",
          added_at: new Date(),
        },
      },
      upsert: true,
    },
  }));

  if (operations.length) {
    await WhitelistedEmail.bulkWrite(operations, { ordered: false });
  }
}

export async function isEmailWhitelisted(email) {
  const cleanEmail = normalizeWhitelistEmail(email);
  if (!cleanEmail) return false;

  await seedWhitelistedEmails();
  const match = await WhitelistedEmail.exists({ email: cleanEmail });
  return Boolean(match);
}
