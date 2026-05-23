"use client";

import {
  BadgeCheck,
  BellRing,
  Building2,
  CalendarDays,
  ChevronDown,
  Copy,
  EllipsisVertical,
  Mail,
  RefreshCw,
  Shield,
  User,
  UserCog,
  UserRound,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { PageActionBar } from "@/components/layout/PageActionBar";
import { PageStatsCard } from "@/components/layout/PageStatsCard";
import { PageTitleCard } from "@/components/layout/PageTitleCard";
import {
  getCurrentUser,
  getOrganisation,
  getInviteCode,
  inviteOrganisationMember,
  listOrganisationMembers,
  regenerateInviteCode,
  removeOrganisationMember,
  updateOrganisation,
  updateOrganisationMemberRole,
} from "@/lib/services";

const editableRoles = ["Admin", "Owner"];
const frameworkOptions = ["ISO/IEC 27001:2022", "SOC 2", "GDPR"];

const permissionItems = [
  {
    role: "Owner",
    description:
      "Full access, billing, organisation settings, user management.",
    icon: BadgeCheck,
  },
  {
    role: "Admin",
    description: "organisation settings, evidence, assessments, and reports.",
    icon: UserCog,
  },
];

const memberLastActive = {
  user_01: "Today, 10:24 AM",
  user_02: "Yesterday, 03:10 PM",
  user_03: "Not joined",
};

function statusVariant(status) {
  return status === "Active" ? "compliant" : "partial";
}

function initialsFromName(name = "U") {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function GlassCard({ children, className = "" }) {
  return (
    <Card
      className={`rounded-[22px] border-[rgba(148,163,184,0.35)] bg-[rgba(255,255,255,0.78)] shadow-[0_14px_32px_rgba(15,23,42,0.08)] backdrop-blur-[20px] ${className}`}
    >
      {children}
    </Card>
  );
}

function normalizeMember(member) {
  // Convert backend format to frontend format
  return {
    id: member.id,
    name: member.name || `User ${member.user_id}`,
    email: member.email,
    role: member.role
      ? member.role.charAt(0).toUpperCase() + member.role.slice(1)
      : "Admin",
    status:
      member.invited_by !== undefined
        ? member.invited_by
          ? "Invited"
          : "Active"
        : "Active",
    image: member.image,
    joined_at: member.joined_at,
    user_id: member.user_id,
  };
}

function formatMemberDate(dateString) {
  if (!dateString) return "N/A";
  try {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return `Today, ${date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday, ${date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}`;
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  } catch {
    return "N/A";
  }
}
const formatDate = (date) => {
  if (!date) return "Not yet evaluated";
  const d = typeof date === "string" ? new Date(date) : new Date(date);
  if (isNaN(d.getTime())) return "Not yet evaluated";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function OrganisationPage() {
  const { data: session } = useSession();
  const [user, setUser] = useState(null);
  const [organisation, setOrganisation] = useState(null);
  const [members, setMembers] = useState([]);
  const [inviteCode, setInviteCode] = useState(null);
  const [isRegeneratingCode, setIsRegeneratingCode] = useState(false);
  const [draft, setDraft] = useState({
    name: "",
    industry: "",
    region: "",
    companySize: "",
    framework: "",
  });
  const [invite, setInvite] = useState({
    email: "",
    role: "Admin",
    message: "",
  });
  const [message, setMessage] = useState("");

  const inviteCardRef = useRef(null);
  const inviteEmailRef = useRef(null);

  useEffect(() => {
    Promise.all([
      getCurrentUser(),
      getOrganisation(),
      listOrganisationMembers(),
      getInviteCode(),
    ]).then(([userResult, orgResult, memberResult, codeResult]) => {
      setUser(userResult);
      setOrganisation(orgResult);
      // Normalize members data
      const normalizedMembers = memberResult.map(normalizeMember);
      // Sort so Owner comes first (then Admin, then others)
      normalizedMembers.sort((a, b) => {
        const rank = (role) => {
          const r = String(role ?? "").toLowerCase();
          if (r === "owner") return 0;
          if (r === "admin") return 1;
          return 2;
        };
        return rank(a.role) - rank(b.role);
      });
      setMembers(normalizedMembers);
      setInviteCode(codeResult);
      setDraft({
        name: orgResult.name,
        industry: orgResult.industry,
        region: orgResult.region,
        companySize: orgResult.companySize,
        framework: orgResult.framework,
      });
    });
  }, []);

  const metrics = useMemo(() => {
    const activeUsers = members.filter(
      (member) => member.status === "Active",
    ).length;
    const pendingInvites = members.filter(
      (member) => member.status !== "Active",
    ).length;
    const admins = members.filter((member) =>
      ["Admin", "Owner"].includes(member.role),
    ).length;
    const auditors = members.filter(
      (member) => member.role === "Auditor",
    ).length;
    const viewers = members.filter((member) => member.role === "Viewer").length;

    return [
      {
        label: "Active users",
        value: activeUsers,
        icon: Users,
        variant: "blue",
      },
      { label: "Admins", value: admins, icon: Shield, variant: "blue" },
    ];
  }, [members]);

  if (!user || !organisation) {
    return (
      <p className="text-sm text-[var(--color-muted)]">
        Loading organisation...
      </p>
    );
  }

  const canManage = ["admin", "owner"].includes(user.role.toLowerCase());
  const currentUserName = session?.user?.name || user.name || "Auditrax User";
  if (!canManage) {
    return (
      <EmptyState
        title="You do not have permission to access organisation settings."
        description="Only owners and admins can manage organisation details."
      />
    );
  }

  function focusInviteCard() {
    inviteCardRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
    inviteEmailRef.current?.focus();
  }
  function validateOrganisationDraft() {
    if (!draft.name || !draft.name.trim())
      return "Organisation name is required.";
    // Other fields are optional for now - backend only requires name
    return "";
  }

  async function saveOrg(event) {
    event.preventDefault();
    const validationMessage = validateOrganisationDraft();
    if (validationMessage) {
      setMessage(validationMessage);
      return;
    }

    try {
      const updated = await updateOrganisation(draft);
      setOrganisation(updated);
      setMessage("Organisation details updated.");
    } catch (err) {
      if (err.status === 403) {
        setMessage("You do not have permission to update this organisation.");
        return;
      }
    }
  }

  async function sendInvite(event) {
    event.preventDefault();

    const normalizedEmail = invite.email.trim().toLowerCase();
    if (!normalizedEmail) {
      setMessage("Email is required.");
      return;
    }
    if (!isValidEmail(normalizedEmail)) {
      setMessage("Please enter a valid email address.");
      return;
    }
    if (!invite.role) {
      setMessage("Role is required.");
      return;
    }
    if (invite.role === "Owner") {
      setMessage("Owner role cannot be invited from this form.");
      return;
    }

    const duplicate = members.find(
      (member) => member.email.toLowerCase() === normalizedEmail,
    );
    if (duplicate?.status !== "Active") {
      setMessage("This user has already been invited.");
      return;
    }
    if (duplicate?.status === "Active") {
      setMessage("This user is already a member of this workspace.");
      return;
    }

    const created = await inviteOrganisationMember({
      email: normalizedEmail,
      role: invite.role,
    });
    setMembers((current) => [created, ...current]);
    setInvite({ email: "", role: "Admin", message: "" });
    setMessage("Invitation sent.");
  }

  async function changeRole(memberId, role) {
    const member = members.find((item) => item.id === memberId);
    if (!member) return;
    if (member.role === "Owner") {
      setMessage("Owner role cannot be changed directly.");
      return;
    }
    if (role === "Owner") {
      setMessage("Use ownership transfer flow to assign Owner role.");
      return;
    }
    const updated = await updateOrganisationMemberRole(memberId, role);
    // Normalize the updated members data
    const normalizedMembers = updated.map(normalizeMember);
    setMembers(normalizedMembers);
  }

  async function removeMemberFromOrg(memberId) {
    const member = members.find((item) => item.id === memberId);
    if (!member) return;

    // UI rule: only the owner can remove members.
    // Backend also enforces this; this prevents showing the action to non-owners.
    // const requesterRole = user?.role?.toLowerCase();
    // if (!["owner"].includes(requesterRole)) {
    //   setMessage("Only the organisation owner can remove members.");
    //   return;
    // }

    // Owner cannot be removed.
    if (member.role === "Owner") {
      setMessage("Owner cannot be removed from this page.");
      return;
    }

    try {
      const updated = await removeOrganisationMember(memberId);
      const normalizedMembers = updated.map(normalizeMember);
      setMembers(normalizedMembers);
      setMessage(`${member.name} removed.`);
    } catch (err) {
      if (err?.status === 403) {
        setMessage("You do not have permission to remove this member.");
        return;
      }
      setMessage("Failed to remove member.");
    }
  }

  function resendInvite(member) {
    setMessage(`Invite resent to ${member.email}.`);
  }

  async function handleRegenerateCode() {
    setIsRegeneratingCode(true);
    try {
      const result = await regenerateInviteCode();
      setInviteCode(result);
      setMessage("Invite code regenerated successfully.");
    } catch (err) {
      setMessage("Failed to regenerate invite code.");
    } finally {
      setIsRegeneratingCode(false);
    }
  }

  function copyInviteCodeToClipboard() {
    if (inviteCode?.invite_code) {
      navigator.clipboard.writeText(inviteCode.invite_code);
      setMessage("Invite code copied to clipboard.");
    }
  }

  return (
    <div>
      <PageTitleCard
        backHref="/app/dashboard"
        icon={<Building2 className="size-7" aria-hidden="true" />}
        title="Organisation"
        subtitle="Manage organisation details, team members, roles, and invitations."
      />

      <PageStatsCard
        metrics={metrics}
        contextItems={[
          { label: "Organisation", value: organisation.name },
          { label: "Owner / Manager", value: currentUserName },
          { label: "Plan", value: organisation.currentPlan },
        ]}
      />

      {/* <PageActionBar
        leftActions={<Button onClick={focusInviteCard}>Invite User</Button>}
      /> */}

      {message ? (
        <p className="mb-4 rounded-[var(--radius-sm)] border border-[rgba(37,99,235,0.22)] bg-white/64 px-4 py-3 text-sm text-[var(--color-accent)] shadow-sm backdrop-blur-xl">
          {message}
        </p>
      ) : null}

      <section className="mb-4 grid gap-4 xl:grid-cols-2">
        <GlassCard>
          <CardHeader>
            <CardTitle>Organisation Details</CardTitle>
            <CardDescription>
              Only owners and admins can update these settings.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-3 md:grid-cols-2" onSubmit={saveOrg}>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--color-label)]">
                  Organisation name
                </label>
                <Input
                  value={draft.name}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder="Org Name"
                />
              </div>

              {/* <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--color-label)]">Industry</label>
                <Input
                  value={draft.industry}
                  onChange={(event) => setDraft((current) => ({ ...current, industry: event.target.value }))}
                  placeholder="B2B SaaS"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--color-label)]">Region</label>
                <Input
                  value={draft.region}
                  onChange={(event) => setDraft((current) => ({ ...current, region: event.target.value }))}
                  placeholder="Australia"
                />
              </div> */}

              {/* <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--color-label)]">Company size</label>
                <Input
                  value={draft.companySize}
                  onChange={(event) => setDraft((current) => ({ ...current, companySize: event.target.value }))}
                  placeholder="51-200 employees"
                />
              </div> */}

              {/* <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--color-label)]">Framework</label>
                <div className="relative">
                  <select
                    value={draft.framework}
                    onChange={(event) => setDraft((current) => ({ ...current, framework: event.target.value }))}
                    className="h-10 w-full appearance-none rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white/62 px-3 pr-9 text-sm shadow-sm backdrop-blur-xl"
                  >
                    {frameworkOptions.map((framework) => (
                      <option key={framework} value={framework}>
                        {framework}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-2.5 size-4 text-[var(--color-muted)]" />
                </div>
              </div> */}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--color-label)]">
                  Created date
                </label>
                <div className="flex h-10 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white/62 px-3 text-sm shadow-sm backdrop-blur-xl">
                  <CalendarDays className="size-4 text-[var(--color-muted)]" />
                  {formatDate(organisation.created_at)}
                </div>
              </div>

              <div className="md:col-span-2">
                <Button type="submit">Update Organisation</Button>
              </div>
            </form>
          </CardContent>
        </GlassCard>

        <div ref={inviteCardRef} className="scroll-mt-24">
          <GlassCard>
            <CardHeader>
              <CardTitle>Invite User</CardTitle>
              <CardDescription>
                Invite admins, auditors, or viewers to this workspace by giving
                them the invite code.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-xs font-semibold text-[var(--color-label)]">
                    Invite Code
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="flex h-10 flex-1 items-center gap-3 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white/62 px-3 font-mono text-sm font-semibold tracking-wider shadow-sm backdrop-blur-xl">
                      {inviteCode?.invite_code || "Loading..."}
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={copyInviteCodeToClipboard}
                      disabled={!inviteCode?.invite_code}
                    >
                      <Copy className="size-4" />
                    </Button>
                  </div>
                  <p className="mt-1.5 text-xs text-[var(--color-muted)]">
                    Share this code with new members to let them join your
                    organisation.
                  </p>
                </div>

                {user?.role?.toLowerCase() === "owner" && (
                  <div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleRegenerateCode}
                      disabled={isRegeneratingCode}
                      className="gap-2"
                    >
                      <RefreshCw
                        className={`size-4 ${isRegeneratingCode ? "animate-spin" : ""}`}
                      />
                      {isRegeneratingCode
                        ? "Regenerating..."
                        : "Regenerate Code"}
                    </Button>
                    <p className="mt-1.5 text-xs text-[var(--color-muted)]">
                      Generate a new invite code. Old code will no longer work.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </GlassCard>
        </div>
      </section>

      <section className="mb-4 grid gap-4 xl:grid-cols-[1.8fr_1fr]">
        <GlassCard>
          <CardHeader>
            <CardTitle>Team Members</CardTitle>
            <CardDescription>
              Manage active users.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[rgba(148,163,184,0.28)] bg-[rgba(248,250,252,0.82)]">
                    {[
                      "Name",
                      "Email",
                      "Role",
                      "Status",
                      "Last Active",
                      "Action",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--color-muted)]"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {members.map((member) => {
                    const isOwner = member.role === "Owner";
                    const isInvited = member.status !== "Active";

                    return (
                      <tr
                        key={member.id}
                        className="h-14 border-b border-[rgba(226,232,240,0.85)] last:border-b-0"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <span className="grid size-7 place-items-center rounded-full bg-[rgba(37,99,235,0.95)] text-xs font-semibold text-white">
                              {initialsFromName(member.name)}
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-[var(--color-foreground)]">
                                {member.name}
                              </span>
                              {isOwner ? (
                                <span className="rounded-full border border-[rgba(37,99,235,0.24)] bg-[rgba(37,99,235,0.12)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-accent)]">
                                  Owner
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-[var(--color-muted)]">
                          {member.email}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {isOwner ? (
                            <span className="font-semibold">Owner</span>
                          ) : (
                            <div className="relative w-32">
                              <span className="font-semibold">Admin</span>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={statusVariant(member.status)}>
                            {member.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-sm text-[var(--color-muted)]">
                          {formatMemberDate(member.joined_at)}
                        </td>
                        <td className="px-4 py-3">
                          {isOwner ? (
                            <span className="text-sm text-[var(--color-muted)]">
                              -
                            </span>
                          ) : isInvited ? (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="danger_outline"
                                onClick={() => removeMemberFromOrg(member.id)}
                              >
                                Remove
                              </Button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2"><Button
                                size="sm"
                                variant="danger_outline"
                                onClick={() => removeMemberFromOrg(member.id)}
                              >
                                Remove
                              </Button></div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="space-y-3 md:hidden">
              {members.map((member) => {
                const isOwner = member.role === "Owner";
                const isInvited = member.status !== "Active";

                return (
                  <article
                    key={member.id}
                    className="rounded-[14px] border border-[var(--color-border)] bg-white/70 p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="grid size-8 place-items-center rounded-full bg-[rgba(37,99,235,0.95)] text-xs font-semibold text-white">
                          {initialsFromName(member.name)}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-[var(--color-foreground)]">
                            {member.name}
                          </p>
                          <p className="text-xs text-[var(--color-muted)]">
                            {member.email}
                          </p>
                        </div>
                      </div>
                      <Badge variant={statusVariant(member.status)}>
                        {member.status}
                      </Badge>
                    </div>

                    <div className="mt-3 grid gap-2 text-xs text-[var(--color-muted)]">
                      <p>Role: {member.role}</p>
                      <p>
                        Last active:{" "}
                        {memberLastActive[member.id] ?? "Yesterday"}
                      </p>
                    </div>

                    {!isOwner ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {isInvited ? (
                          <>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => resendInvite(member)}
                            >
                              Resend
                            </Button>
                            <Button
                              size="sm"
                              variant="danger_outline"
                              onClick={() => removeMemberFromOrg(member.id)}
                            >
                              Remove
                            </Button>
                          </>
                        ) : (
                          <Button size="sm" variant="secondary">
                            Manage
                          </Button>
                        )}
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </CardContent>
        </GlassCard>

        <GlassCard>
          <CardHeader>
            <CardTitle>Role Permissions</CardTitle>
            <CardDescription>Understand what each role can do.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {permissionItems.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.role}
                  className="flex items-start gap-3 rounded-[14px] border border-[var(--color-border)] bg-white/56 px-3 py-3"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[rgba(37,99,235,0.12)] text-[var(--color-accent)]">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--color-foreground)]">
                      {item.role}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-[var(--color-muted)]">
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </CardContent>
        </GlassCard>
      </section>

      {/* <GlassCard>
        <CardContent className="flex flex-col items-start justify-between gap-4 py-5 md:flex-row md:items-center">
          <div>
            <h3 className="text-lg font-semibold tracking-[-0.03em] text-[var(--color-foreground)]">
              Need help managing your organisation?
            </h3>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Contact Auditrax support for help with user roles, access, or workspace setup.
            </p>
          </div>
          <Link href="/app/contact">
            <Button variant="secondary">Contact Support</Button>
          </Link>
        </CardContent>
      </GlassCard> */}
    </div>
  );
}
