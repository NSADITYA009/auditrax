"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [apiUser, setApiUser] = useState(null);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    async function checkBackendAuth() {
      if (status !== "authenticated" || !session?.backendToken) return;

      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${session.backendToken}`,
          },
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data?.error?.message || "Backend auth check failed");
        }

        setApiUser(data);
        setApiError("");
      } catch (error) {
        setApiError(error.message);
        setApiUser(null);
      }
    }

    checkBackendAuth();
  }, [status, session]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-zinc-500">Loading…</p>
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black p-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="px-4 py-2 text-sm rounded-full border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-900"
          >
            Sign out
          </button>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6">
          <h2 className="font-medium mb-4">Frontend session</h2>
          <dl className="space-y-2 text-sm">
            <Row label="Name" value={session.user?.name} />
            <Row label="Email" value={session.user?.email} />
            <Row label="User ID" value={session.user?.id} />
            <Row label="Org ID" value={session.user?.org_id} />
            <Row label="Role" value={session.user?.role} />
          </dl>
        </div>

        <div className="mt-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6">
          <h2 className="font-medium mb-4">Backend JWT verification</h2>

          {apiError ? (
            <p className="text-sm text-red-600">{apiError}</p>
          ) : apiUser ? (
            <dl className="space-y-2 text-sm">
              <Row label="Email" value={apiUser.email} />
              <Row label="Org ID" value={apiUser.org_id} />
              <Row label="Role" value={apiUser.role} />
            </dl>
          ) : (
            <p className="text-sm text-zinc-500">Checking backend auth…</p>
          )}
        </div>

        <p className="mt-6 text-xs text-zinc-500">
          MVP status: Google login works, frontend session is created, and Express can verify the backend token.
        </p>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex">
      <dt className="w-24 text-zinc-500">{label}</dt>
      <dd className="flex-1 font-mono text-zinc-900 dark:text-zinc-100 break-all">
        {value || "—"}
      </dd>
    </div>
  );
}
