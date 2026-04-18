"use client";
import React from "react";
import { useState } from "react";

export default function FileUpload({ orgId }: { orgId: string }) {
  const [status, setStatus] = useState<string>("");
  const [loading, setLoading] = useState(false);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setStatus("Uploading...");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("orgId", orgId);

    const res = await fetch("/api/ingest", { method: "POST", body: formData });
    const data = await res.json();

    setLoading(false);
    setStatus(res.ok ? `Done — ${data.chunksIngested} chunks ingested` : `Error: ${data.error}`);
  }

  return (
    <div>
      <input
        type="file"
        accept=".pdf,.docx,.txt"
        onChange={handleUpload}
        disabled={loading}
      />
      {status && <p>{status}</p>}
    </div>
  );
}