"use client";

import { useEffect, useRef, useState } from "react";
import { downloadPapersZip, hasPdf, PaperPdf } from "@/utils/paperPdfs";

/** Downloads the given papers in one zip. While it works, it shows the progress and a click cancels. */
export default function DownloadPapersButton({
  papers, label, zipName, className, style,
}: { papers: PaperPdf[]; label: string; zipName: string; className?: string; style?: React.CSSProperties }) {
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);

  const available = papers.filter(hasPdf).length;

  const start = async () => {
    const ctrl = new AbortController();
    controller.current = ctrl;
    setBusy(true);
    try {
      const { saved, missing } = await downloadPapersZip(papers, zipName, (done, total) => setStatus(`Downloading ${done + 1}/${total} ✕`), ctrl.signal);
      setStatus(saved === 0 ? "Download failed" : missing.length > 0 ? `${saved} of ${papers.length} downloaded` : "Downloaded!");
    } catch (e) {
      if (ctrl.signal.aborted) setStatus(null);
      else {
        console.error(e);
        setStatus("Download failed");
      }
    }
    setBusy(false);
    setTimeout(() => {
      if (controller.current === ctrl) setStatus(null);
    }, 4000);
  };

  return (
    <button
      type="button"
      disabled={available === 0}
      onClick={(e) => {
        e.stopPropagation();
        if (busy) controller.current?.abort();
        else start();
      }}
      title={
        busy
          ? "Click to cancel"
          : available === 0
            ? "No copy in arXiv or Archivo Digital UPM"
            : `Zip with the PDFs from arXiv or Archivo Digital UPM (${available} of ${papers.length} available)`
      }
      className={`${className ?? ""} disabled:opacity-50 disabled:cursor-not-allowed`}
      style={style}
    >
      <span aria-live="polite">{status ?? label}</span>
    </button>
  );
}
