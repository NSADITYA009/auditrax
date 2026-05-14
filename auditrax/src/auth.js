import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import jwt from "jsonwebtoken";

function createBackendToken(payload) {
  if (!process.env.AUTH_SECRET) {
    throw new Error("Missing AUTH_SECRET in frontend .env.local");
  }

  return jwt.sign(payload, process.env.AUTH_SECRET, {
    algorithm: "HS256",
    expiresIn: "1h",
  });
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

  pages: {
    signIn: "/login",
  },

  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.user_id = user.id || token.sub || user.email;
        token.role = "admin";

        // Store Google OAuth tokens
        if (account) {
          token.provider = account.provider;
          token.provider_account_id = account.providerAccountId;
          token.google_access_token = account.access_token;
          token.google_refresh_token = account.refresh_token;
          token.google_expires_at = account.expires_at;
        }

        // Call backend to create user/org and get the REAL org_id from MongoDB
        try {
          // First create a temporary token with a placeholder org_id
          const tempToken = createBackendToken({
            sub: token.user_id,
            email: token.email,
            name: token.name,
            picture: token.picture,
            org_id: "pending",
            role: token.role,
          });

          const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
          const res = await fetch(`${apiUrl}/auth/signin-callback`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${tempToken}`,
            },
            body: JSON.stringify({
              email: token.email,
              name: token.name,
              image: token.picture,
              provider: token.provider,
              provider_account_id: token.provider_account_id,
              access_token: token.google_access_token,
              refresh_token: token.google_refresh_token,
              expires_at: token.google_expires_at,
            }),
          });

          if (res.ok) {
            const data = await res.json();
            // Use the REAL MongoDB ObjectId for org_id
            token.org_id = data.org_id;
            token.user_id = data.user_id;
          } else {
            // Fallback if backend is down
            token.org_id = `org_${(token.email || "unknown").split("@")[1] || "default"}`;
          }
        } catch (err) {
          console.error("[auth] backend signin-callback failed:", err.message);
          token.org_id = `org_${(token.email || "unknown").split("@")[1] || "default"}`;
        }
      }

      // Build the backend token with the real org_id
      if (token.email && token.org_id && token.role) {
        token.backend_token = createBackendToken({
          sub: token.user_id,
          email: token.email,
          name: token.name,
          picture: token.picture,
          org_id: token.org_id,
          role: token.role,
        });
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.user_id || token.sub;
        session.user.org_id = token.org_id;
        session.user.role = token.role;
      }

      session.backendToken = token.backend_token;

      return session;
    },
  },
});