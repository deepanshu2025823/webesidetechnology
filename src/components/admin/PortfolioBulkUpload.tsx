"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Images, Loader2 } from "lucide-react";
import { bulkCreateProjects } from "@/app/admin/actions/content";

/** "report-q3_final.jpg" → "Report Q3 Final" */
const titleFrom = (file: string) =>
  file
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());

/**
 * Pick many pictures at once; each becomes a draft case study with that
 * picture as its cover, named from the file. Uploads go one by one so a slow
 * connection shows real progress and one bad file does not lose the rest.
 */
export function PortfolioBulkUpload() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  async function run(files: FileList) {
    setBusy(true);
    setStatus(null);
    const done: { url: string; title: string }[] = [];
    const failed: string[] = [];
    const list = Array.from(files).slice(0, 100);
    for (const [n, file] of list.entries()) {
      setStatus({ tone: "ok", text: `Uploading ${n + 1} of ${list.length}…` });
      try {
        const body = new FormData();
        body.append("file", file);
        body.append("folder", "portfolio");
        const res = await fetch("/api/upload", { method: "POST", body });
        const data = await res.json();
        if (!res.ok || !data.url) throw new Error(data.error ?? "Upload failed");
        done.push({ url: data.url, title: titleFrom(file.name) });
      } catch {
        failed.push(file.name);
      }
    }
    const res = done.length ? await bulkCreateProjects(done) : { error: "None of the pictures could be uploaded." };
    setStatus({
      tone: res.error ? "error" : "ok",
      text: [res.error ?? res.message, failed.length ? `Could not upload: ${failed.join(", ")}.` : ""].filter(Boolean).join(" "),
    });
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={busy}
        onClick={() => input.current?.click()}
        className="inline-flex items-center gap-2 rounded-xl border border-navy-900/15 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 hover:border-gold-500 hover:bg-gold-50 disabled:opacity-60"
        title="Pick several pictures: each becomes a draft case study"
      >
        {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Images className="size-4" aria-hidden />}
        Bulk upload
      </button>
      <p className="text-xs text-slate-500">One draft per picture · 1600 × 1000 px</p>
      {status ? (
        <p role="status" className={status.tone === "error" ? "max-w-xs text-right text-xs text-red-600" : "max-w-xs text-right text-xs text-emerald-700"}>
          {status.text}
        </p>
      ) : null}
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) void run(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
