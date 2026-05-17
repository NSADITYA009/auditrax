"use client";

import {
  AlertCircle,
  ChevronRight,
  CheckCircle2,
  CloudUpload,
  FileImage,
  FileSpreadsheet,
  FileText,
  Files,
  FolderOpen,
  Link2,
  LoaderCircle,
  MoreHorizontal,
  RefreshCw,
  Unlink2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { PageActionBar } from "@/components/layout/PageActionBar";
import { PageStatsCard } from "@/components/layout/PageStatsCard";
import { PageTitleCard } from "@/components/layout/PageTitleCard";
import { TableShell } from "@/components/ui/table-shell";
import {
  addEvidenceItem,
  listEvidenceItems,
  listEvidenceSources,
  reprocessEvidenceItem,
  syncEvidenceSource,
} from "@/lib/services";

const evidenceSummaryMetrics = [
  { label: "Total files", value: 152, icon: Files, variant: "blue" },
  { label: "Indexed", value: 128, icon: CheckCircle2, variant: "green" },
  { label: "Linked", value: 112, icon: Link2, variant: "blue" },
  { label: "Unlinked", value: 16, icon: Unlink2, variant: "amber" },
  { label: "Processing", value: 8, icon: LoaderCircle, variant: "neutral" },
  { label: "Failed", value: 2, icon: AlertCircle, variant: "red" },
];

const filterOptions = {
  type: ["all", "pdf", "docx", "xlsx", "csv", "png", "jpg"],
  status: ["all", "indexed", "processing", "failed"],
  linked: ["all", "linked", "unlinked"],
  source: ["all", "manual upload", "google drive"],
  uploadedBy: ["all", "kasra", "admin"],
  date: ["all", "today", "yesterday", "older"],
};

const controlOptions = [
  { value: "", label: "No linked control" },
  { value: "information-security-policies", label: "A.5.1 Information Security Policies" },
  { value: "logging", label: "A.8.15 Logging" },
  { value: "awareness-training", label: "A.6.3 Awareness, Education, and Training" },
  { value: "cryptography", label: "A.8.24 Use of Cryptography" },
  { value: "cloud-services", label: "A.5.23 Cloud Services" },
];

const detailCardClass =
  "rounded-[22px] border-[rgba(148,163,184,0.34)] bg-[rgba(255,255,255,0.82)] shadow-[0_14px_32px_rgba(15,23,42,0.08)] backdrop-blur-[20px]";

const uploadTrustSignals = [
  "Secure upload",
  "Encrypted",
  "Virus scanned",
  "Auto-tagged",
];

const connectedSourceFolders = [
  { name: "ISO 27001 Policies", files: 86 },
  { name: "Security Procedures", files: 24 },
  { name: "Audit Evidence", files: 18 },
];

function getFileTypeInfo(item) {
  const name = item.name.toLowerCase();
  const extension = name.includes(".") ? name.split(".").pop() : "";

  if (extension === "pdf") return { label: "PDF", icon: FileText, color: "text-red-600", key: "pdf" };
  if (extension === "docx" || extension === "doc") return { label: "DOCX", icon: FileText, color: "text-blue-600", key: "docx" };
  if (extension === "xlsx" || extension === "xls") return { label: "XLSX", icon: FileSpreadsheet, color: "text-emerald-600", key: "xlsx" };
  if (extension === "csv") return { label: "CSV", icon: FileSpreadsheet, color: "text-emerald-600", key: "csv" };
  if (extension === "png") return { label: "PNG", icon: FileImage, color: "text-violet-600", key: "png" };
  if (extension === "jpg" || extension === "jpeg") return { label: "JPG", icon: FileImage, color: "text-violet-600", key: "jpg" };

  const normalized = item.type.toLowerCase();
  if (normalized.includes("spreadsheet")) return { label: "XLSX", icon: FileSpreadsheet, color: "text-emerald-600", key: "xlsx" };
  if (normalized.includes("image")) return { label: "PNG", icon: FileImage, color: "text-violet-600", key: "png" };
  if (normalized.includes("document")) return { label: "DOCX", icon: FileText, color: "text-blue-600", key: "docx" };

  return { label: "PDF", icon: FileText, color: "text-red-600", key: "pdf" };
}

function statusVariant(status) {
  if (status === "indexed") return "indexed";
  if (status === "processing") return "processing";
  if (status === "failed") return "failed";
  return "insufficient";
}

function dateBucket(value) {
  const normalized = String(value).toLowerCase();
  if (normalized.includes("today")) return "today";
  if (normalized.includes("yesterday")) return "yesterday";
  return "older";
}

function formatBytes(size) {
  if (size < 1024) return `${size} B`;
  const kb = size / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

export default function EvidenceHubPage() {
  const [sources, setSources] = useState([]);
  const [evidence, setEvidence] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [isSyncing, setIsSyncing] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploadFocused, setIsUploadFocused] = useState(false);
  const [isUploadingQueue, setIsUploadingQueue] = useState(false);
  const [uploadQueue, setUploadQueue] = useState([]);
  const [filters, setFilters] = useState({
    search: "",
    type: "all",
    status: "all",
    linked: "all",
    source: "all",
    uploadedBy: "all",
    date: "all",
  });

  const fileInputRef = useRef(null);
  const uploadCardRef = useRef(null);
  const uploadDropzoneRef = useRef(null);

  useEffect(() => {
    Promise.all([listEvidenceSources(), listEvidenceItems()]).then(
      ([sourceResult, evidenceResult]) => {
        setSources(sourceResult);
        setEvidence(evidenceResult);
        setLoading(false);
      }
    );
  }, []);

  const googleDrive =
    sources.find((source) => source.id === "google-drive") ?? {
      id: "google-drive",
      name: "Google Drive",
      status: "Connected",
      lastSynced: "2 hours ago",
      filesIndexed: 128,
    };

  const filteredEvidence = useMemo(
    () =>
      evidence.filter((item) => {
        const typeInfo = getFileTypeInfo(item);
        const matchesSearch = item.name
          .toLowerCase()
          .includes(filters.search.toLowerCase());
        const matchesType =
          filters.type === "all" || typeInfo.key === filters.type;
        const matchesStatus =
          filters.status === "all" || item.status === filters.status;
        const matchesLinked =
          filters.linked === "all" ||
          (filters.linked === "linked"
            ? item.linkedControlIds.length > 0
            : item.linkedControlIds.length === 0);
        const matchesSource =
          filters.source === "all" ||
          item.source.toLowerCase() === filters.source;
        const matchesUploadedBy =
          filters.uploadedBy === "all" ||
          item.uploadedBy.toLowerCase() === filters.uploadedBy;
        const matchesDate =
          filters.date === "all" || dateBucket(item.updated) === filters.date;

        return (
          matchesSearch &&
          matchesType &&
          matchesStatus &&
          matchesLinked &&
          matchesSource &&
          matchesUploadedBy &&
          matchesDate
        );
      }),
    [evidence, filters]
  );

  function setFilter(name, value) {
    setFilters((current) => ({ ...current, [name]: value }));
  }

  function focusUploadArea() {
    uploadCardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    setIsUploadFocused(true);
    setTimeout(() => setIsUploadFocused(false), 1800);
    uploadDropzoneRef.current?.focus();
  }

  async function handleConnectGoogleDrive() {
    setMessage("Google Drive connection flow started.");
    await syncGoogleDrive();
  }

  async function syncGoogleDrive() {
    setIsSyncing("google-drive");
    const updated = await syncEvidenceSource("google-drive");
    setSources((current) =>
      current.map((source) =>
        source.id === "google-drive" ? updated : source
      )
    );
    setMessage("Google Drive synced. Indexing progress updated.");
    setIsSyncing("");
  }

  function openFilePicker() {
    fileInputRef.current?.click();
  }

  function queueFiles(fileList) {
    const files = Array.from(fileList ?? []);
    if (!files.length) return;

    const queued = files.map((file, index) => ({
      id: `queue-${Date.now()}-${index}`,
      name: file.name,
      type: getFileTypeInfo({ name: file.name, type: "Document" }).label,
      size: file.size,
      controlId: "",
      progress: 0,
    }));

    setUploadQueue((current) => [...current, ...queued]);
    setMessage(
      `${files.length} file${files.length > 1 ? "s" : ""} added to upload queue.`
    );
  }

  async function animateQueueProgress(queueId) {
    return new Promise((resolve) => {
      let progress = 0;
      const timer = setInterval(() => {
        progress = Math.min(progress + 20, 100);
        setUploadQueue((current) =>
          current.map((item) =>
            item.id === queueId ? { ...item, progress } : item
          )
        );

        if (progress >= 100) {
          clearInterval(timer);
          resolve();
        }
      }, 90);
    });
  }

  async function startUploadQueue() {
    if (!uploadQueue.length || isUploadingQueue) return;

    setIsUploadingQueue(true);
    setMessage("Uploading evidence files...");

    const createdItems = [];

    for (const queued of uploadQueue) {
      await animateQueueProgress(queued.id);

      const created = await addEvidenceItem({
        name: queued.name,
        linkedControlIds: queued.controlId ? [queued.controlId] : [],
        description: `Uploaded from Evidence Hub queue (${formatBytes(queued.size)}).`,
      });

      createdItems.push(created);
    }

    setEvidence((current) => [...createdItems, ...current]);
    setUploadQueue([]);
    setIsUploadingQueue(false);
    setMessage(
      `${createdItems.length} file${createdItems.length > 1 ? "s" : ""} uploaded and queued for indexing.`
    );
  }

  function updateQueuedControl(queueId, controlId) {
    setUploadQueue((current) =>
      current.map((item) =>
        item.id === queueId ? { ...item, controlId } : item
      )
    );
  }

  function removeQueuedFile(queueId) {
    setUploadQueue((current) => current.filter((item) => item.id !== queueId));
  }

  async function handlePrimaryAction(item) {
    if (item.status !== "failed") return;

    const updated = await reprocessEvidenceItem(item.id);
    if (!updated) return;

    setEvidence((current) =>
      current.map((row) => (row.id === item.id ? updated : row))
    );
    setMessage(`${item.name} reprocessing started.`);
  }

  return (
    <div>
      <PageTitleCard
        backHref="/app/dashboard"
        icon={<Files className="size-7" aria-hidden="true" />}
        title="Evidence Hub"
        subtitle="Manage uploaded files, connected sources, and evidence linked to controls."
      />

      <PageStatsCard
        metrics={evidenceSummaryMetrics}
        contextItems={[
          { label: "Evidence health", value: "Good" },
          { label: "Last synced", value: "2 hours ago" },
          { label: "Linked coverage", value: "74%" },
        ]}
      />

      <PageActionBar
        leftActions={
          <>
            <Button onClick={focusUploadArea}>Upload Evidence</Button>
            <Button
              variant="secondary"
              onClick={handleConnectGoogleDrive}
              disabled={isSyncing === "google-drive"}
            >
              {isSyncing === "google-drive" ? "Connecting..." : "Connect Google Drive"}
            </Button>
          </>
        }
      />

      {message ? (
        <p className="mb-4 rounded-[var(--radius-sm)] border border-[rgba(37,99,235,0.22)] bg-white/64 px-4 py-3 text-sm text-[var(--color-accent)] shadow-sm backdrop-blur-xl">
          {message}
        </p>
      ) : null}

      <section className="mb-5 grid gap-4 xl:grid-cols-2">
        <div ref={uploadCardRef}>
        <Card className={detailCardClass}>
          <CardHeader>
            <CardTitle>Upload Evidence</CardTitle>
            <CardDescription>
              Add policies, screenshots, spreadsheets, and audit documents.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              multiple
              onChange={(event) => {
                queueFiles(event.target.files);
                event.target.value = "";
              }}
            />

            <div
              ref={uploadDropzoneRef}
              role="button"
              tabIndex={0}
              onClick={openFilePicker}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  openFilePicker();
                }
              }}
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(event) => {
                event.preventDefault();
                setIsDragOver(false);
                queueFiles(event.dataTransfer.files);
              }}
              className={`grid min-h-[220px] cursor-pointer place-items-center rounded-[20px] border-[1.5px] border-dashed px-6 py-10 text-center transition ${
                isDragOver || isUploadFocused
                  ? "border-[rgba(37,99,235,0.75)] bg-[rgba(239,246,255,0.84)] shadow-[0_10px_26px_rgba(37,99,235,0.12)]"
                  : "border-[rgba(37,99,235,0.35)] bg-[rgba(255,255,255,0.58)]"
              }`}
            >
              <div>
                <span className="mx-auto grid size-14 place-items-center rounded-full bg-[rgba(37,99,235,0.12)] text-[var(--color-accent)]">
                  <CloudUpload className="size-7" aria-hidden="true" />
                </span>
                <p className="mt-4 text-lg font-semibold text-[var(--color-foreground)]">
                  Drag and drop files here
                </p>
                <p className="mt-2 text-sm text-[var(--color-muted)]">
                  Supports PDF, DOCX, XLSX, CSV, PNG, JPG
                </p>
                <p className="mt-1 text-xs text-[var(--color-muted)]">Max 200MB per file</p>
                <Button
                  className="mt-5"
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    openFilePicker();
                  }}
                >
                  Add File
                </Button>
                <button
                  type="button"
                  className="mt-2 text-xs font-medium text-[var(--color-accent)] hover:underline"
                  onClick={(event) => {
                    event.stopPropagation();
                    openFilePicker();
                  }}
                >
                  or click to browse
                </button>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {uploadTrustSignals.map((signal) => (
                <div
                  key={signal}
                  className="flex items-center gap-1.5 rounded-[10px] border border-[rgba(37,99,235,0.18)] bg-[rgba(239,246,255,0.56)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--color-muted)]"
                >
                  <CheckCircle2 className="size-3.5 text-[var(--color-accent)]" />
                  <span>{signal}</span>
                </div>
              ))}
            </div>

            {uploadQueue.length ? (
              <div className="mt-4 space-y-3 rounded-[14px] border border-[var(--color-border)] bg-white/72 p-3">
                {uploadQueue.map((file) => (
                  <article key={file.id} className="rounded-[12px] border border-[rgba(226,232,240,0.9)] bg-white/72 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[var(--color-foreground)]">{file.name}</p>
                        <p className="mt-1 text-xs text-[var(--color-muted)]">
                          {file.type} . {formatBytes(file.size)}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="rounded-lg border border-[var(--color-border)] bg-white/70 p-1 text-[var(--color-muted)] hover:bg-white"
                        onClick={() => removeQueuedFile(file.id)}
                        aria-label={`Remove ${file.name}`}
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>

                    <div className="mt-3 grid gap-2 md:grid-cols-[1fr_auto] md:items-center">
                      <select
                        value={file.controlId}
                        onChange={(event) => updateQueuedControl(file.id, event.target.value)}
                        className="h-9 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white/80 px-2 text-xs shadow-sm"
                      >
                        {controlOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>

                      <span className="text-xs font-semibold text-[var(--color-muted)]">
                        {file.progress}%
                      </span>
                    </div>

                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-[rgba(226,232,240,0.9)]">
                      <div
                        className="h-full rounded-full bg-[var(--color-accent)] transition-all duration-150"
                        style={{ width: `${file.progress}%` }}
                      />
                    </div>
                  </article>
                ))}

                <div className="flex flex-wrap gap-2">
                  <Button type="button" onClick={startUploadQueue} disabled={isUploadingQueue}>
                    {isUploadingQueue ? "Uploading..." : "Start Upload"}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setUploadQueue([])}
                    disabled={isUploadingQueue}
                  >
                    Clear Queue
                  </Button>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
        </div>

        <Card className={detailCardClass}>
          <CardHeader>
            <CardTitle>Connected Sources</CardTitle>
            <CardDescription>
              Sync and import files from your connected sources.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <article className="rounded-[16px] border border-[rgba(148,163,184,0.24)] bg-white/68 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="mt-0.5 shrink-0 rounded-lg border border-[rgba(148,163,184,0.22)] bg-white p-1.5 shadow-sm">
                    <GoogleDriveIcon />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-[var(--color-foreground)]">
                        {googleDrive.name}
                      </p>
                      <Badge variant="indexed">{googleDrive.status}</Badge>
                    </div>
                    <p className="mt-2 text-xs text-[var(--color-muted)]">
                      Last synced: {googleDrive.lastSynced} . {googleDrive.filesIndexed} files indexed
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={syncGoogleDrive}
                    disabled={isSyncing === "google-drive"}
                  >
                    <RefreshCw className="size-3.5" />
                    {isSyncing === "google-drive" ? "Syncing" : "Sync Now"}
                  </Button>

                  <Button size="sm" variant="secondary">
                    Manage
                  </Button>
                </div>
              </div>

              <div className="mt-4 border-t border-[rgba(226,232,240,0.9)] pt-3">
                <p className="text-xs text-[var(--color-muted)]">Selected folders</p>
                <ul className="mt-2 divide-y divide-[rgba(226,232,240,0.92)] overflow-hidden rounded-[12px] border border-[rgba(226,232,240,0.92)] bg-white/76">
                  {connectedSourceFolders.map((folder) => (
                    <li
                      key={folder.name}
                      className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm"
                    >
                      <span className="flex items-center gap-2 font-medium text-[var(--color-foreground)]">
                        <FolderOpen className="size-4 text-[var(--color-accent)]" />
                        {folder.name}
                      </span>
                      <span className="text-xs font-semibold text-[var(--color-muted)]">
                        {folder.files} files
                      </span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-accent)] hover:underline"
                >
                  View all files in source
                  <ChevronRight className="size-3.5" />
                </button>
              </div>
            </article>
          </CardContent>
        </Card>
      </section>

      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold">Evidence Library</h2>

          <div className="flex w-full flex-wrap gap-2 lg:w-auto">
            <Input
              value={filters.search}
              onChange={(event) => setFilter("search", event.target.value)}
              placeholder="Search evidence"
              className="w-full lg:w-52"
            />

            <Select
              value={filters.type}
              onChange={(event) => setFilter("type", event.target.value)}
              options={filterOptions.type}
              labelMap={{ all: "File type" }}
            />

            <Select
              value={filters.status}
              onChange={(event) => setFilter("status", event.target.value)}
              options={filterOptions.status}
              labelMap={{ all: "Status" }}
            />

            <Select
              value={filters.source}
              onChange={(event) => setFilter("source", event.target.value)}
              options={filterOptions.source}
              labelMap={{ all: "Source" }}
            />

            <Select
              value={filters.linked}
              onChange={(event) => setFilter("linked", event.target.value)}
              options={filterOptions.linked}
              labelMap={{ all: "Linked / unlinked" }}
            />

            <Select
              value={filters.uploadedBy}
              onChange={(event) => setFilter("uploadedBy", event.target.value)}
              options={filterOptions.uploadedBy}
              labelMap={{ all: "Uploaded by" }}
            />

            <Select
              value={filters.date}
              onChange={(event) => setFilter("date", event.target.value)}
              options={filterOptions.date}
              labelMap={{ all: "Date" }}
            />
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-[var(--color-muted)]">Loading evidence library...</p>
        ) : filteredEvidence.length === 0 ? (
          <EmptyState
            title="No evidence matches these filters."
            description="Try clearing one or more filters to see all uploaded files."
            action={
              <Button
                onClick={() =>
                  setFilters({
                    search: "",
                    type: "all",
                    status: "all",
                    linked: "all",
                    source: "all",
                    uploadedBy: "all",
                    date: "all",
                  })
                }
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <TableShell
            columns={[
              "File Name",
              "Type",
              "Linked Controls",
              "Source",
              "Status",
              "Uploaded By",
              "Last Updated",
              "Action",
            ]}
            rows={filteredEvidence}
            renderRow={(item) => {
              const typeInfo = getFileTypeInfo(item);
              const TypeIcon = typeInfo.icon;
              const linkedCount = item.linkedControlIds.length;

              return (
                <tr key={item.id} className="border-b border-[var(--color-border)] last:border-b-0">
                  <td className="px-4 py-3 text-sm font-medium">
                    <div className="flex items-center gap-2">
                      <TypeIcon className={`size-4 ${typeInfo.color}`} aria-hidden="true" />
                      <span>{item.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-[var(--color-muted)]">{typeInfo.label}</td>
                  <td className="px-4 py-3 text-sm">{linkedCount}</td>
                  <td className="px-4 py-3 text-sm text-[var(--color-muted)]">{item.source}</td>
                  <td className="px-4 py-3">
                    <Badge variant={statusVariant(item.status)} />
                  </td>
                  <td className="px-4 py-3 text-sm">{item.uploadedBy}</td>
                  <td className="px-4 py-3 text-sm text-[var(--color-muted)]">{item.updated}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {item.status === "failed" ? (
                        <Button size="sm" onClick={() => handlePrimaryAction(item)}>
                          Reprocess
                        </Button>
                      ) : item.linkedControlIds.length === 0 ? (
                        <Link href="/app/assessments?selectControl=true">
                          <Button size="sm">Link</Button>
                        </Link>
                      ) : (
                        <Link href={`/app/evidence-hub/${item.id}`}>
                          <Button size="sm" variant="secondary">
                            View
                          </Button>
                        </Link>
                      )}

                      <details className="relative">
                        <summary className="grid h-8 w-8 list-none place-items-center rounded-lg border border-[var(--color-border)] bg-white/60 text-[var(--color-muted)] hover:bg-white">
                          <MoreHorizontal className="size-4" />
                        </summary>
                        <div className="absolute right-0 z-10 mt-2 grid w-44 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white/96 p-1 text-sm shadow-[0_14px_26px_rgba(15,23,42,0.12)]">
                          <Link href={`/app/evidence-hub/${item.id}`} className="rounded px-2 py-1.5 hover:bg-slate-100">
                            Open Evidence Detail
                          </Link>
                          <Link href="/app/assessments?selectControl=true" className="rounded px-2 py-1.5 hover:bg-slate-100">
                            Link to Control
                          </Link>
                          <button
                            type="button"
                            className="rounded px-2 py-1.5 text-left hover:bg-slate-100"
                            onClick={() => handlePrimaryAction(item)}
                          >
                            Reprocess
                          </button>
                          <button type="button" className="rounded px-2 py-1.5 text-left hover:bg-slate-100">
                            Download
                          </button>
                          <button type="button" className="rounded px-2 py-1.5 text-left text-[var(--color-danger)] hover:bg-red-50">
                            Remove
                          </button>
                        </div>
                      </details>
                    </div>
                  </td>
                </tr>
              );
            }}
          />
        )}
      </section>
    </div>
  );
}

function Select({ options, value, onChange, labelMap = {} }) {
  return (
    <select
      value={value}
      onChange={onChange}
      className="h-10 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white/62 px-3 text-sm shadow-sm backdrop-blur-xl"
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {(labelMap[option] ?? option).replaceAll("_", " ")}
        </option>
      ))}
    </select>
  );
}

function GoogleDriveIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <polygon points="9,2.2 14.8,2.2 22,14.5 16.2,14.5" fill="#F4B400" />
      <polygon points="9,2.2 2,14.5 7.8,14.5 14.8,2.2" fill="#0F9D58" />
      <polygon points="7.8,14.5 16.2,14.5 13.1,20 4.7,20" fill="#4285F4" />
    </svg>
  );
}

