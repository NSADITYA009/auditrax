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

      <PageStatsCard
        metrics={[
          { label: "Profile completion", value: "100%", icon: UserCog, variant: "blue" },
          { label: "Notification rules", value: 3, icon: BellRing, variant: "amber" },
          { label: "Security alerts", value: 0, icon: Shield, variant: "green" },
          { label: "Connected apps", value: 1, icon: Link2, variant: "blue" },
        ]}
        contextItems={[
          { label: "Access level", value: profileRoleLabel },
          { label: "Workspace", value: "Audit Sandbox" },
          { label: "Last updated", value: "Today" },
        ]}
      />

      <PageActionBar
        leftActions={
          <>
            <Button variant="secondary">Change password</Button>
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
                  <img src={profileImage} alt={profileName} className="h-full w-full object-cover" />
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
              />
              <Input
                value={profile.email || profileEmail}
                onChange={(event) =>
                  setProfile((current) => ({ ...current, email: event.target.value }))
                }
              />
              <div className="rounded-2xl border border-[var(--color-border)] px-4 py-3 text-sm">
                <span className="text-[var(--color-muted)]">Role: </span>
                <strong>{profileRoleLabel}</strong>
              </div>
              <Button type="submit">Update profile</Button>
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
            <Button variant="secondary">Change password</Button>
            <div className="rounded-2xl border border-[var(--color-border)] px-4 py-3 text-sm">
              <div className="flex items-center justify-between">
                <span>Two-factor authentication</span>
                <Badge variant="insufficient">Placeholder</Badge>
              </div>
            </div>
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
                <Badge variant="active">Connected</Badge>
              </div>
            </div>
            <Button variant="secondary">Disconnect Google Drive</Button>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
