"use client";

import Link from "next/link";
import { useState } from "react";

import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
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

async function submitContact(event) {
  event.preventDefault();

  setSubmitted(false);
  setError("");

  if (
    !formData.name ||
    !formData.email ||
    !formData.company ||
    !formData.message
  ) {
    setError(
      "Please complete your name, work email, company, and message."
    );
    return;
  }

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Something went wrong");
    }

    setSubmitted(true);

    setFormData({
      name: "",
      email: "",
      company: "",
      enquiryType: "Demo enquiry",
      message: "",
    });
  } catch (err) {
    setError(err.message || "Failed to send message");
  }
}

  return (
    <PublicLayout
      activePage="contact"
      className="bg-[radial-gradient(circle_at_50%_12%,rgba(37,99,235,0.14),transparent_32%),radial-gradient(circle_at_80%_40%,rgba(34,211,238,0.08),transparent_28%),linear-gradient(180deg,#05060f_0%,#06111f_52%,#05060f_100%)] text-[#f8fafc]"
      contentClassName="px-4 pb-16"
    >
        <div className="app-container grid items-start gap-8 md:grid-cols-[0.9fr_1.1fr]">
          <div className="pt-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#22d3ee]">
              Support / Contact
            </p>
            <h1 className="mt-4 max-w-xl text-5xl font-semibold leading-tight tracking-[-0.05em] text-white">
              Talk to the Auditrax team.
            </h1>
            <p className="mt-4 max-w-lg text-base leading-7 text-[rgba(216,236,248,0.74)]">
              Request demo access, ask a sales question, or get help choosing the right compliance workflow.
            </p>
          </div>

          <section className="rounded-[28px] border border-[rgba(186,215,247,0.14)] bg-[linear-gradient(135deg,rgba(15,23,42,0.58),rgba(6,17,31,0.46))] p-6 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08),inset_0_24px_48px_rgba(168,216,245,0.035),0_24px_48px_rgba(0,0,0,0.24)] backdrop-blur-[24px] md:p-8">
            <header>
              <h2 className="text-xl font-semibold tracking-[-0.03em] text-white">Demo enquiry</h2>
              <p className="mt-1 text-sm leading-6 text-[rgba(216,236,248,0.68)]">
                We will use this to prepare your guided audit setup.
              </p>
            </header>

              <form className="mt-5 space-y-3" onSubmit={submitContact} noValidate>
                <Input name="name" value={formData.name} onChange={updateField} placeholder="Full name" className="!border-[rgba(186,215,247,0.16)] !bg-white/[0.06] !text-white placeholder:!text-[rgba(216,236,248,0.48)] focus:!bg-white/[0.09]" />
                <Input name="email" type="email" value={formData.email} onChange={updateField} placeholder="Work email" className="!border-[rgba(186,215,247,0.16)] !bg-white/[0.06] !text-white placeholder:!text-[rgba(216,236,248,0.48)] focus:!bg-white/[0.09]" />
                <Input name="company" value={formData.company} onChange={updateField} placeholder="Company name" className="!border-[rgba(186,215,247,0.16)] !bg-white/[0.06] !text-white placeholder:!text-[rgba(216,236,248,0.48)] focus:!bg-white/[0.09]" />

                <select
                  name="enquiryType"
                  value={formData.enquiryType}
                  onChange={updateField}
                  className="h-10 w-full rounded-[var(--radius-sm)] border border-[rgba(186,215,247,0.16)] bg-[#0b1728] px-3 text-sm text-white shadow-sm focus:border-[#60a5fa] focus:outline-none"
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
                  className="min-h-32 w-full rounded-[var(--radius-sm)] border border-[rgba(186,215,247,0.16)] bg-white/[0.06] px-3 py-2 text-sm text-white shadow-sm placeholder:text-[rgba(216,236,248,0.48)] focus:border-[#60a5fa] focus:bg-white/[0.09] focus:outline-none"
                  placeholder="Tell us what you need."
                />

                {error ? <p className="text-sm text-[#fca5a5]">{error}</p> : null}

                {submitted ? (
                  <div className="rounded-[var(--radius-sm)] border border-[rgba(96,165,250,0.26)] bg-white/[0.06] p-3 shadow-sm backdrop-blur-xl">
                    <p className="text-sm text-[#93c5fd]">Thanks, your message has been sent.</p>
                    <Link href="/">
                      <Button size="sm" className="mt-3">Return Home</Button>
                    </Link>
                  </div>
                ) : null}

                <Button className="w-full" type="submit">Submit</Button>
              </form>
          </section>
        </div>
    </PublicLayout>
  );
}
