import GoogleProviderModule from "next-auth/providers/google";
import CredentialsProviderModule from "next-auth/providers/credentials";
import { pbkdf2 as pbkdf2Callback, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";

import ensureDb from "./db.js";
import { isEmailWhitelisted } from "./email-whitelist.js";
import { Account, User } from "./models.js";

const pbkdf2 = promisify(pbkdf2Callback);
const GoogleProvider = GoogleProviderModule.default || GoogleProviderModule;
const CredentialsProvider =
  CredentialsProviderModule.default || CredentialsProviderModule;
const PASSWORD_HASH_ITERATIONS = 310000;
const PASSWORD_HASH_KEYLEN = 32;
const PASSWORD_HASH_DIGEST = "sha256";

function normaliseEmail(email) {
  return String(email || "")
    .toLowerCase()
    .trim();
}

export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = await pbkdf2(
    password,
    salt,
    PASSWORD_HASH_ITERATIONS,
    PASSWORD_HASH_KEYLEN,
    PASSWORD_HASH_DIGEST,
  );

  return [
    "pbkdf2",
    PASSWORD_HASH_DIGEST,
    PASSWORD_HASH_ITERATIONS,
    salt,
    derivedKey.toString("hex"),
  ].join("$");
}

export async function verifyPassword(password, passwordHash) {
  if (!password || !passwordHash) return false;

  const [scheme, digest, iterationsRaw, salt, storedHash] =
    passwordHash.split("$");
  if (
    scheme !== "pbkdf2" ||
    !digest ||
    !iterationsRaw ||
    !salt ||
    !storedHash
  ) {
    return false;
  }

  const derivedKey = await pbkdf2(
    password,
    salt,
    Number(iterationsRaw),
    Buffer.from(storedHash, "hex").length,
    digest,
  );
  const storedKey = Buffer.from(storedHash, "hex");

  return (
    storedKey.length === derivedKey.length &&
    timingSafeEqual(storedKey, derivedKey)
  );
}

export async function findOrCreateAuthUser({ email, name, image, account }) {
  const cleanEmail = normaliseEmail(email);
  if (!cleanEmail) return null;

  await ensureDb();

  const displayName = name || cleanEmail.split("@")[0] || "Auditrax User";

  let user = await User.findOne({ email: cleanEmail });
  if (!user) {
    const canCreateAccount = await isEmailWhitelisted(cleanEmail);
    if (!canCreateAccount) return null;

    user = await User.create({
      org_id: null, // No default org - user must create/join during onboarding
      email: cleanEmail,
      name: displayName,
      image,
      role: "admin", // Default role for new users (must match User.role enum)
    });
  } else {
    user.name = user.name || displayName;
    if (image) user.image = image;
    await user.save();
  }

  if (account?.provider && account?.providerAccountId) {
    await Account.findOneAndUpdate(
      {
        provider: account.provider,
        provider_account_id: account.providerAccountId,
      },
      {
        user_id: user._id,
        provider: account.provider,
        provider_account_id: account.providerAccountId,
        access_token: account.access_token,
        refresh_token: account.refresh_token,
        expires_at: account.expires_at,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
  }

  return user;
}

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = normaliseEmail(credentials?.email);
        const password = credentials?.password;

        if (!email || !password) return null;

        await ensureDb();
        const user = await User.findOne({ email });
        const isValidPassword = await verifyPassword(
          password,
          user?.passwordHash,
        );

        if (!user || !isValidPassword) return null;

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
          org_id: user.org_id?.toString(),
        };
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],

  pages: {
    signIn: "/login",
    error: "/auth/error",
  },

  session: {
    strategy: "jwt",
  },

  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        const email = normaliseEmail(user?.email || profile?.email);
        if (!email) return "/login?error=google_not_authorised";

        await ensureDb();
        const existingUser = await User.findOne({ email });
        if (!existingUser) {
          const canCreateAccount = await isEmailWhitelisted(email);
          if (!canCreateAccount) {
            return "/login?error=google_not_authorised";
          }
        }

        const syncedUser = await findOrCreateAuthUser({
          email,
          name: user?.name || profile?.name,
          image: user?.image || profile?.picture,
          account,
        });

        return Boolean(syncedUser);
      }

      return true;
    },
    async jwt({ token, user }) {
      if (user?.id) {
        token.id = user.id;
        token.role = user.role;
        token.org_id = user.org_id;
      }

      if (token.email && (!token.id || !token.org_id)) {
        const dbUser = await User.findOne({
          email: normaliseEmail(token.email),
        }).lean();
        if (dbUser) {
          token.id = dbUser._id.toString();
          token.role = dbUser.role;
          token.org_id = dbUser.org_id?.toString();
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.org_id = token.org_id;
      }

      return session;
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      if (url.startsWith(baseUrl)) return url;
      return `${baseUrl}/app/dashboard`;
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
};
