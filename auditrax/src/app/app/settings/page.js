"use client";

import { BellRing, Link2, Shield, UserCog } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageActionBar } from "@/components/layout/PageActionBar";
import { PageStatsCard } from "@/components/layout/PageStatsCard";
import { PageTitleCard } from "@/components/layout/PageTitleCard";
import { signOutSession } from "@/lib/session-state";

export default function SettingsPage() {
  const [profile, setProfile] = useState({
    name: "Kasra Admin",
    email: "kasra@auditsandbox.com",
    role: "Admin",
  });
  const [message, setMessage] = useState("");

  function updateProfile(event) {
    event.preventDefault();
    setMessage("Profile settings updated.");
  }

  function logout() {
    signOutSession();
    window.location.href = "/";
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
          { label: "Access level", value: profile.role },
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
            <form className="space-y-3" onSubmit={updateProfile}>
              <Input
                value={profile.name}
                onChange={(event) =>
                  setProfile((current) => ({ ...current, name: event.target.value }))
                }
              />
              <Input
                value={profile.email}
                onChange={(event) =>
                  setProfile((current) => ({ ...current, email: event.target.value }))
                }
              />
              <div className="rounded-2xl border border-[var(--color-border)] px-4 py-3 text-sm">
                <span className="text-[var(--color-muted)]">Role: </span>
                <strong>{profile.role}</strong>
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
