"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { BackButton } from "@/components/ui/back-button";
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
import { PageHeader } from "@/components/ui/page-header";
import {
  getEvidenceById,
  removeEvidenceItem,
  reprocessEvidenceItem,
} from "@/lib/services";

export default function EvidenceDetailPage() {
  const { evidenceId } = useParams();
  const router = useRouter();
  const [evidence, setEvidence] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isReprocessing, setIsReprocessing] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (evidenceId)
      getEvidenceById(evidenceId).then((result) => {
        setEvidence(result);
        setLoading(false);
      });
  }, [evidenceId]);
  async function reprocess() {
    setIsReprocessing(true);
    const updated = await reprocessEvidenceItem(evidenceId);
    setEvidence(updated);
    setIsReprocessing(false);
    setMessage(
      "Evidence reprocessed. Extracted text, confidence, and indexing status were updated.",
    );
  }
  async function removeEvidence() {
    await removeEvidenceItem(evidenceId);
    router.push("/app/evidence-hub");
  }

  if (loading)
    return (
      <p className="text-sm text-[var(--color-muted)]">
        Loading evidence detail...
      </p>
    );
  if (!evidence)
    return (
      <EmptyState
        title="Evidence not found"
        description="This evidence item is not available."
        action={
          <Link href="/app/evidence-hub">
            <Button>Back to Evidence Hub</Button>
          </Link>
        }
      />
    );

  return (
    <div>
      <PageHeader
        title="Evidence Detail"
        description={evidence.name}
        backAction={<BackButton href="/app/evidence-hub" />}
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="danger" onClick={() => setShowConfirm(true)}>
              Remove Evidence
            </Button>
          </div>
        }
      />
      {message ? (
        <p className="mb-4 rounded-[var(--radius-sm)] border border-[rgba(37,99,235,0.22)] bg-white/64 px-4 py-3 text-sm text-[var(--color-accent)] shadow-sm backdrop-blur-xl">
          {message}
        </p>
      ) : null}
      <section className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <CardTitle>File Preview</CardTitle>
            <CardDescription>
              Simple MVP preview for indexed evidence.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid min-h-72 place-items-center glass-panel-soft rounded-[var(--radius-lg)] border-dashed p-8 text-center">
              <div>
                <p className="text-lg font-semibold">{evidence.type}</p>
                <p className="mt-2 text-sm text-[var(--color-muted)]">
                  {evidence.name}
                </p>
                <Badge className="mt-4" variant={evidence.status} />
              </div>
            </div>
          </CardContent>
        </Card>
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>File Metadata</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2">
              <Meta label="Source" value={evidence.source} />
              <Meta label="Uploaded by" value={evidence.uploadedBy} />
              <Meta label="Last updated" value={evidence.updated} />
              <Meta label="Processing status" value={evidence.status} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Extracted Text</CardTitle>
              <CardDescription>
                Text Auditrax can retrieve during control evaluation.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="glass-panel-soft rounded-[var(--radius-md)] p-4 text-sm leading-6 text-[var(--color-muted)]">
                {evidence.extractedText}
              </p>
            </CardContent>
          </Card>
          
        </div>
      </section>
      {showConfirm ? (
        <div className="mt-5 rounded-[var(--radius-lg)] border border-[rgba(220,38,38,0.18)] bg-white/64 p-5 shadow-sm backdrop-blur-xl">
          <p className="text-sm text-[var(--color-muted)]">
            Remove or unlink this evidence from the workspace?
          </p>
          <div className="mt-3 flex gap-2">
            <Button variant="danger" onClick={removeEvidence}>
              Confirm Remove
            </Button>
            <Button variant="secondary" onClick={() => setShowConfirm(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
function Meta({ label, value }) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-muted)]">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold capitalize">{value}</p>
    </div>
  );
}
