"use client";

import Link from "next/link";
import { useState } from "react";

import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function PublicContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    enquiryType: "Demo enquiry",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  function updateField(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  function submitContact(event) {
    event.preventDefault();
    setSubmitted(false);

    if (!formData.name || !formData.email || !formData.company || !formData.message) {
      setError("Please complete your name, work email, company, and message.");
      return;
    }

    setError("");
    setSubmitted(true);
    setFormData({
      name: "",
      email: "",
      company: "",
      enquiryType: "Demo enquiry",
      message: "",
    });
  }

  return (
    <PublicLayout activePage="contact" contentClassName="px-4 pb-10">
        <div className="app-container grid items-start gap-8 md:grid-cols-[0.9fr_1.1fr]">
          <div className="pt-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)]">
              Support / Contact
            </p>
            <h1 className="mt-4 max-w-xl text-5xl font-semibold leading-tight tracking-[-0.05em]">
              Talk to the Auditrax team.
            </h1>
            <p className="mt-4 max-w-lg text-base leading-7 text-[var(--color-muted)]">
              Request demo access, ask a sales question, or get help choosing the right compliance workflow.
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Demo enquiry</CardTitle>
              <CardDescription>
                We will use this to prepare your guided audit setup.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-3" onSubmit={submitContact} noValidate>
                <Input name="name" value={formData.name} onChange={updateField} placeholder="Full name" />
                <Input name="email" type="email" value={formData.email} onChange={updateField} placeholder="Work email" />
                <Input name="company" value={formData.company} onChange={updateField} placeholder="Company name" />

                <select
                  name="enquiryType"
                  value={formData.enquiryType}
                  onChange={updateField}
                  className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white/62 px-3 text-sm"
                >
                  <option>Demo enquiry</option>
                  <option>Access request</option>
                  <option>Sales question</option>
                  <option>Subscription question</option>
                </select>

                <textarea
                  name="message"
                  value={formData.message}
                  onChange={updateField}
                  rows={4}
                  className="w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3 py-2 text-sm focus:border-[var(--color-accent)] focus:outline-none"
                  placeholder="Tell us what you need."
                />

                {error ? <p className="text-sm text-[var(--color-danger)]">{error}</p> : null}

                {submitted ? (
                  <div className="rounded-[var(--radius-sm)] border border-[rgba(37,99,235,0.22)] bg-white/64 p-3 shadow-sm backdrop-blur-xl">
                    <p className="text-sm text-[var(--color-accent)]">Thanks, your message has been sent.</p>
                    <Link href="/">
                      <Button size="sm" className="mt-3">Return Home</Button>
                    </Link>
                  </div>
                ) : null}

                <Button className="w-full" type="submit">Submit</Button>
              </form>
            </CardContent>
          </Card>
        </div>
    </PublicLayout>
  );
}
