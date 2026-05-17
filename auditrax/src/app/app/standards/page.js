"use client";

import { BookOpenCheck, FileStack, ListChecks, Plus, Settings2, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageActionBar } from "@/components/layout/PageActionBar";
import { PageStatsCard } from "@/components/layout/PageStatsCard";
import { PageTitleCard } from "@/components/layout/PageTitleCard";
import { createCustomStandard, listStandards } from "@/lib/services";

export default function StandardsPage() {
  const [standards, setStandards] = useState([]);
  const [form, setForm] = useState({ name: "", description: "", upload: "" });
  const [message, setMessage] = useState("");

  const formSectionRef = useRef(null);
  const formNameRef = useRef(null);

  useEffect(() => {
    listStandards().then(setStandards);
  }, []);

  const grouped = useMemo(
    () => ({
      builtIn: standards.filter((item) => item.type === "built-in"),
      custom: standards.filter((item) => item.type !== "built-in"),
    }),
    [standards]
  );

  const summaryMetrics = useMemo(() => {
    const builtInCount = grouped.builtIn.length;
    const customCount = grouped.custom.length;
    const activeCount = standards.filter((item) => item.status === "Active").length;
    const controls = grouped.builtIn.reduce((total, item) => total + item.controlCount, 0);

    return [
      { label: "Built-in frameworks", value: builtInCount, icon: BookOpenCheck, variant: "blue" },
      { label: "Custom standards", value: customCount, icon: Sparkles, variant: "amber" },
      { label: "Active standards", value: activeCount, icon: ShieldCheck, variant: "green" },
      { label: "Controls available", value: controls, icon: ListChecks, variant: "blue" },
    ];
  }, [grouped, standards]);

  async function handleCreate(event) {
    event.preventDefault();
    if (!form.name || !form.description) {
      setMessage("Enter a standard name and description.");
      return;
    }

    const created = await createCustomStandard({
      name: form.name,
      description: form.description,
    });

    setStandards((current) => [created, ...current]);
    setForm({ name: "", description: "", upload: "" });
    setMessage(`${created.name} saved to Standards.`);
  }

  function focusCreateForm() {
    formSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    formNameRef.current?.focus();
  }

  return (
    <div>
      <PageTitleCard
        backHref="/app/dashboard"
        icon={<FileStack className="size-7" aria-hidden="true" />}
        title="Standards"
        subtitle="View and manage ISO 27001, SOC 2, GDPR, and custom standards."
      />

      <PageStatsCard
        metrics={summaryMetrics}
        contextItems={[
          { label: "Primary framework", value: "ISO/IEC 27001:2022" },
          { label: "Secondary frameworks", value: "SOC 2, GDPR" },
          { label: "Last updated", value: "Today" },
        ]}
      />

      <PageActionBar
        leftActions={
          <>
            <Button onClick={focusCreateForm}>
              <Plus className="size-4" />
              New Standard
            </Button>
            <Button variant="secondary">
              <Settings2 className="size-4" />
              Configure Framework
            </Button>
          </>
        }
      />

      {message ? (
        <p className="mb-4 rounded-[var(--radius-sm)] border border-[rgba(37,99,235,0.22)] bg-white/64 px-4 py-3 text-sm text-[var(--color-accent)] shadow-sm backdrop-blur-xl">
          {message}
        </p>
      ) : null}

      <section className="mb-6 grid gap-4 xl:grid-cols-4">
        {grouped.builtIn.map((standard) => (
          <Card key={standard.id}>
            <CardHeader>
              <CardTitle>{standard.name}</CardTitle>
              <CardDescription>{standard.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <Info label="Categories" value={standard.categories} />
                <Info label="Controls" value={standard.controlCount} />
              </div>
              <Badge
                className="mt-4"
                variant={standard.status === "Active" ? "active" : "insufficient"}
              >
                {standard.status}
              </Badge>
              <Button className="mt-4 w-full" variant="secondary">
                {standard.status === "Active" ? "Open" : "Configure"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </section>

      <Card ref={formSectionRef}>
        <CardHeader>
          <CardTitle>Add Custom Standard</CardTitle>
          <CardDescription>
            Upload requirements or manually define controls for customer-specific assessments.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 md:grid-cols-3" onSubmit={handleCreate}>
            <Input
              ref={formNameRef}
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({ ...current, name: event.target.value }))
              }
              placeholder="Standard name"
            />
            <Input
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({ ...current, description: event.target.value }))
              }
              placeholder="Description"
            />
            <Input
              value={form.upload}
              onChange={(event) =>
                setForm((current) => ({ ...current, upload: event.target.value }))
              }
              placeholder="Requirements document name"
            />
            <div className="md:col-span-3">
              <Button type="submit">Save standard</Button>
            </div>
          </form>

          {grouped.custom.length ? (
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {grouped.custom.map((standard) => (
                <div
                  key={standard.id}
                  className="rounded-[var(--radius-md)] border border-[var(--color-border)] p-4"
                >
                  <p className="text-sm font-semibold">{standard.name}</p>
                  <p className="mt-1 text-xs text-[var(--color-muted)]">
                    {standard.description}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] px-3 py-2">
      <p className="text-xs text-[var(--color-muted)]">{label}</p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}
