"use client";

// Wraps the app so any client component can call useSession() to read the
// current user.
//
// Why this exists:
//   - layout.js is a server component (Next.js App Router default)
//   - SessionProvider from next-auth/react MUST run on the client
//   - So we wrap it in our own client component and import that into layout.js
//
// Path: src/components/SessionProvider.js

import { SessionProvider as NextAuthSessionProvider } from "next-auth/react";

export default function SessionProvider({ children }) {
  return <NextAuthSessionProvider>{children}</NextAuthSessionProvider>;
}
