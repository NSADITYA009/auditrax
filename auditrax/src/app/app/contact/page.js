"use client";

import { CircleAlert, CircleCheck, Headset, LifeBuoy, Mail, Phone, Timer } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageActionBar } from "@/components/layout/PageActionBar";
import { PageStatsCard } from "@/components/layout/PageStatsCard";
import { PageTitleCard } from "@/components/layout/PageTitleCard";
import { TableShell } from "@/components/ui/table-shell";
import { createTicket, listTickets } from "@/lib/services";

const categories = [
  "Technical issue",
  "Evidence upload issue",
  "Google Drive connection issue",
  "AI assessment issue",
  "Subscription/billing",
  "Account/access",
  "Other",
];

const priorities = ["Low", "Medium", "High", "Urgent"];

const supportSummaryMetrics = [
  { label: "Open tickets", value: 1, icon: LifeBuoy, variant: "blue" },
  { label: "In progress", value: 1, icon: Timer, variant: "amber" },
  { label: "Resolved", value: 4, icon: CircleCheck, variant: "green" },
  { label: "Priority issues", value: 0, icon: CircleAlert, variant: "red" },
];

export default function AppContactPage() {
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState({
    subject: "",
    category: categories[0],
    priority: "Medium",
    message: "",
    attachment: "",
  });
  const [createdTicket, setCreatedTicket] = useState(null);
  const [error, setError] = useState("");
  const ticketFormRef = useRef(null);
  const subjectInputRef = useRef(null);

  useEffect(() => {
    listTickets().then(setTickets);
  }, []);

  async function submitTicket(event) {
    event.preventDefault();
    setError("");
    setCreatedTicket(null);

    if (!form.subject || !form.message) {
      setError("Please add a subject and message.");
      return;
    }

    const created = await createTicket(form);
    setTickets((current) => [created, ...current]);
    setCreatedTicket(created);
    setForm({
      subject: "",
      category: categories[0],
      priority: "Medium",
      message: "",
      attachment: "",
    });
  }

  function focusNewTicket() {
    ticketFormRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    subjectInputRef.current?.focus();
  }

  return (
    <div>
      <PageTitleCard
        backHref="/app/dashboard"
        icon={<Headset className="size-7" aria-hidden="true" />}
        title="Support"
        subtitle="Submit tickets, contact support, and review help resources."
      />

      <PageStatsCard
        metrics={supportSummaryMetrics}
        contextItems={[
          { label: "Availability", value: "Mon-Fri, 9 AM-5 PM AEST" },
          { label: "Response target", value: "1 business day" },
        ]}
      />

      <PageActionBar
        leftActions={
          <>
            <Button onClick={focusNewTicket}>New Ticket</Button>
            <a href="mailto:support@auditrax.ai">
              <Button variant="secondary">
                <Mail className="size-4" />
                Email Support
              </Button>
            </a>
            <a href="tel:+61300000000">
              <Button variant="secondary">
                <Phone className="size-4" />
                Call Support
              </Button>
            </a>
          </>
        }
      />

      {createdTicket ? (
        <p className="mb-4 rounded-[var(--radius-sm)] border border-[rgba(37,99,235,0.22)] bg-white/64 px-4 py-3 text-sm text-[var(--color-accent)] shadow-sm backdrop-blur-xl">
          Ticket {createdTicket.id} created. Expected response time: one business
          day.
        </p>
      ) : null}

      <section className="grid gap-4 xl:grid-cols-[1fr_0.85fr]">
        <div ref={ticketFormRef}>
        <Card>
          <CardHeader>
            <CardTitle>Submit Support Ticket</CardTitle>
            <CardDescription>
              Tell us what happened and how urgent it is.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-3" onSubmit={submitTicket}>
              <Input
                ref={subjectInputRef}
                value={form.subject}
                onChange={(event) =>
                  setForm((current) => ({ ...current, subject: event.target.value }))
                }
                placeholder="Subject"
              />

              <div className="grid gap-3 md:grid-cols-2">
                <Select
                  value={form.category}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, category: event.target.value }))
                  }
                  options={categories}
                />
                <Select
                  value={form.priority}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, priority: event.target.value }))
                  }
                  options={priorities}
                />
              </div>

              <textarea
                value={form.message}
                onChange={(event) =>
                  setForm((current) => ({ ...current, message: event.target.value }))
                }
                rows={5}
                className="w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white/62 px-3 py-2 text-sm shadow-sm backdrop-blur-xl focus:border-[var(--color-accent)] focus:outline-none"
                placeholder="Message"
              />

              <Input
                value={form.attachment}
                onChange={(event) =>
                  setForm((current) => ({ ...current, attachment: event.target.value }))
                }
                placeholder="Attachment name, optional"
              />

              {error ? <p className="text-sm text-[var(--color-danger)]">{error}</p> : null}

              <Button type="submit">Submit Ticket</Button>
            </form>
          </CardContent>
        </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <a
                className="block rounded-2xl border border-[var(--color-border)] px-4 py-3"
                href="mailto:support@auditrax.ai"
              >
                Email Support: support@auditrax.ai
              </a>
              <a
                className="block rounded-2xl border border-[var(--color-border)] px-4 py-3"
                href="tel:+61300000000"
              >
                Call Support: +61 3 XXXX XXXX, Monday to Friday, 9:00 AM - 5:00
                PM AEST
              </a>
              <a
                className="block rounded-2xl border border-[var(--color-border)] px-4 py-3"
                href="mailto:sales@auditrax.ai"
              >
                Sales / Subscription: sales@auditrax.ai
              </a>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Help Resources</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2 text-sm text-[var(--color-muted)]">
              {[
                "How to upload evidence",
                "How to connect Google Drive",
                "How to re-evaluate controls",
                "How to export reports",
                "Understanding compliance statuses",
              ].map((item) => (
                <p key={item} className="glass-panel-soft rounded-2xl px-4 py-3">
                  {item}
                </p>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mt-5">
        <TableShell
          columns={[
            "Ticket ID",
            "Subject",
            "Category",
            "Status",
            "Priority",
            "Last updated",
            "Action",
          ]}
          rows={tickets}
          renderRow={(ticket) => (
            <tr key={ticket.id} className="border-b border-[var(--color-border)] last:border-b-0">
              <td className="px-4 py-3 text-sm font-medium">{ticket.id}</td>
              <td className="px-4 py-3 text-sm">{ticket.subject}</td>
              <td className="px-4 py-3 text-sm text-[var(--color-muted)]">{ticket.category}</td>
              <td className="px-4 py-3">
                <Badge variant={ticket.status === "Resolved" ? "compliant" : "partial"}>
                  {ticket.status}
                </Badge>
              </td>
              <td className="px-4 py-3 text-sm">{ticket.priority}</td>
              <td className="px-4 py-3 text-sm text-[var(--color-muted)]">{ticket.updated}</td>
              <td className="px-4 py-3">
                <Button size="sm" variant="secondary">
                  View
                </Button>
              </td>
            </tr>
          )}
        />
      </section>
    </div>
  );
}

function Select({ options, ...props }) {
  return (
    <select
      {...props}
      className="h-10 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white/62 px-3 text-sm shadow-sm backdrop-blur-xl"
    >
      {options.map((option) => (
        <option key={option}>{option}</option>
      ))}
    </select>
  );
}

