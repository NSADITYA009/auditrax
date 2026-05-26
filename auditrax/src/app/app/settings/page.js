"use client";

import { BellRing, CircleUserRound, Link2, Shield, UserCog } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageActionBar } from "@/components/layout/PageActionBar";
import { PageStatsCard } from "@/components/layout/PageStatsCard";
import { PageTitleCard } from "@/components/layout/PageTitleCard";
import { getSessionUser, signOutSession } from "@/lib/session-state";

function ChangePasswordForm({ onMessage }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    onMessage?.("");

    if (!currentPassword || !newPassword) {
      onMessage?.("Please fill in both current and new passwords.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onMessage?.(data.error || "Failed to change password");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      onMessage?.(data.message || "Password updated");
    } catch (e) {
      onMessage?.("Failed to change password");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-3" onSubmit={handleSubmit}>
      <div>
        <label htmlFor="current-password" className="mb-1.5 block text-xs font-semibold text-[var(--color-label)]">Current password</label>
        <Input
          id="current-password"
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          placeholder="Enter current password"
          autoComplete="current-password"
        />
      </div>

      <div>
        <label htmlFor="new-password" className="mb-1.5 block text-xs font-semibold text-[var(--color-label)]">New password</label>
        <Input
          id="new-password"
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="Enter new password"
          autoComplete="new-password"
        />
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Updating..." : "Update password"}
      </Button>
    </form>
  );
}

export default function SettingsPage() {
  const { data: session } = useSession();
  const storedUser = getSessionUser();
  const sessionUser = session?.user || {};
  const profileName = sessionUser.name || storedUser?.name || "Auditrax User";
  const profileEmail = sessionUser.email || storedUser?.email || "";
  const profileRole = String(sessionUser.role || storedUser?.role || "member").trim().toLowerCase();
  const profileRoleLabel = profileRole ? profileRole.charAt(0).toUpperCase() + profileRole.slice(1) : "Member";
  const profileImage = sessionUser.image || storedUser?.avatarUrl || "";
  const [profile, setProfile] = useState({
    name: "",
    email: "",
  });
  const [message, setMessage] = useState("");

  function updateProfile(event) {
    event.preventDefault();
    setMessage("Profile settings updated.");
  }

  async function logout() {
    signOutSession();
    await signOut({ redirect: false });
    window.location.assign("/");
  }

  return (
    <div>
      <PageTitleCard
        backHref="/app/dashboard"
        icon={<UserCog className="size-7" aria-hidden="true" />}
        title="Settings"
        subtitle="Manage profile, notifications, security, and connected accounts."
      />

      <PageActionBar
        leftActions={
          <>
            <Button variant="danger" onClick={logout}>Logout</Button>
          </>
        }
      />

      {message ? (
        <p className="mb-4 rounded-[var(--radius-sm)] border border-[rgba(37,99,235,0.22)] bg-white/64 px-4 py-3 text-sm text-[var(--color-accent)] shadow-sm backdrop-blur-xl">
          {message}
        </p>
      ) : null}

      <section className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Profile Settings</CardTitle>
            <CardDescription>Update your personal account details.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex items-center gap-3 rounded-2xl border border-[var(--color-border)] px-4 py-3">
              <span className="grid size-12 place-items-center overflow-hidden rounded-full bg-[rgba(37,99,235,0.16)] text-sm font-bold text-[var(--color-accent)]">
                {profileImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <CircleUserRound className="size-7" aria-hidden="true" />
                ) : (
                  <CircleUserRound className="size-7" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{profileName}</p>
                <p className="truncate text-xs text-[var(--color-muted)]">{profileEmail || profileRoleLabel}</p>
              </div>
            </div>
            <form className="space-y-3" onSubmit={updateProfile}>
              <Input
                value={profile.name || profileName}
                onChange={(event) =>
                  setProfile((current) => ({ ...current, name: event.target.value }))
                }
                readOnly
              />
              <Input
                value={profile.email || profileEmail}
                onChange={(event) =>
                  setProfile((current) => ({ ...current, email: event.target.value }))
                }
                  readOnly
              />
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notification Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-[var(--color-muted)]">
            <label className="flex items-center justify-between rounded-2xl border border-[var(--color-border)] px-4 py-3">
              <span>Audit deadline reminders</span>
              <input type="checkbox" defaultChecked />
            </label>
            <label className="flex items-center justify-between rounded-2xl border border-[var(--color-border)] px-4 py-3">
              <span>Evidence indexing failures</span>
              <input type="checkbox" defaultChecked />
            </label>
            <label className="flex items-center justify-between rounded-2xl border border-[var(--color-border)] px-4 py-3">
              <span>Weekly compliance summary</span>
              <input type="checkbox" />
            </label>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Security Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <ChangePasswordForm onMessage={setMessage} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Connected Accounts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-2xl border border-[var(--color-border)] px-4 py-3 text-sm">
              <div className="flex items-center justify-between">
                <span>Google Drive</span>
                <Badge variant="partial">Not Connected</Badge>
              </div>
            </div>
            <Button
              variant="secondary"
              disabled
              className="cursor-not-allowed opacity-60"
            >
              Connect Google Drive
              <span className="ml-2 rounded-full bg-zinc-200 px-2 py-0.5 text-xs text-zinc-600">
                Coming Soon
              </span>
            </Button>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
