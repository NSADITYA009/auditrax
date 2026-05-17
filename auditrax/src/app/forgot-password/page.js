"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  function submitReset(event) {
    event.preventDefault();
    setMessage(email ? "Password reset instructions have been sent." : "Enter your work email first.");
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Forgot Password</CardTitle>
          <CardDescription>Request a reset link for your Auditrax account.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-3" onSubmit={submitReset}>
            <Input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@company.com"
            />
            {message ? <p className="text-sm text-[var(--color-muted)]">{message}</p> : null}
            <Button className="w-full" type="submit">
              Send Reset Link
            </Button>
          </form>
          <Link href="/login" className="mt-4 block text-sm text-[var(--color-accent)]">
            Back to login
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}


