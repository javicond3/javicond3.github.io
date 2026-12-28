import { saveAs } from "file-saver";
import type { Publication } from "@/data/publications";

/** What is needed to fetch the PDF of a paper: from arXiv or, failing that, from Archivo Digital UPM. */
export interface PaperPdf {
  title: string;
  year: number;
  link?: string; // original link, listed for the papers without a downloadable copy
  arxiv?: string; // arXiv id
  upm?: string; // item number in oa.upm.es
}

const ARXIV = /(?:arxiv\.org\/(?:abs|pdf|html)\/|10\.48550\/arxiv\.)(\d{4}\.\d{4,5}(?:v\d+)?|[a-z-]+(?:\.[a-z]{2})?\/\d{7}(?:v\d+)?)/i;
const UPM = /oa\.upm\.es\/(?:id\/eprint\/)?(\d+)/i;

export function paperPdfOf(p: Pick<Publication, "title" | "year" | "doi" | "openAccess" | "upmRepo">): PaperPdf {
  const links = [p.doi, ...(p.openAccess ?? []), p.upmRepo].filter((l): l is string => !!l);
  const find = (re: RegExp) => links.map((l) => l.match(re)?.[1]).find(Boolean);
  return {
    title: p.title,
    year: p.year,
    link: p.doi ? (p.doi.startsWith("http") ? p.doi : `https://doi.org/${p.doi}`) : links[0],
    arxiv: find(ARXIV),
    upm: find(UPM),
  };
}

export const hasPdf = (p: PaperPdf) => !!(p.arxiv || p.upm);

// Papers by the text their "Add" button puts in the selection, so the bottom bar can tell which
// of the selected items are papers.
export const paperByText = new Map<string, PaperPdf>();

async function fetchPdf(url: string, signal: AbortSignal): Promise<ArrayBuffer> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buffer = await res.arrayBuffer();
  // error and "request a copy" pages also come back as a 200
  if (!new TextDecoder("latin1").decode(buffer.slice(0, 1024)).includes("%PDF-")) throw new Error("not a PDF");
  return buffer;
}

async function fetchPaper(p: PaperPdf, signal: AbortSignal): Promise<ArrayBuffer | null> {
  const sources = [
    p.arxiv && (() => fetchPdf(`https://arxiv.org/pdf/${p.arxiv}`, signal)),
    // oa.upm.es cannot be read from a browser: this copy is saved by tools/fetch-upm-pdfs.mjs
    p.upm && (() => fetchPdf(`/papers/upm-${p.upm}.pdf`, signal)),
  ];
  for (const source of sources) {
    if (!source) continue;
    try {
      return await source();
    } catch (e) {
      if (signal.aborted) throw e;
      // try the next source
    }
  }
  return null;
}

function fileName(p: PaperPdf, used: Set<string>): string {
  const title = p.title.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120).replace(/[ .]+$/, "");
  const base = `${p.year ? `${p.year} - ` : ""}${title || "paper"}`;
  let name = base;
  for (let i = 2; used.has(name.toLowerCase()); i++) name = `${base} (${i})`;
  used.add(name.toLowerCase());
  return `${name}.pdf`;
}

/**
 * Downloads the papers one by one (to go easy on arXiv and UPM) and saves them as a single zip.
 * Papers that could not be included are listed in a text file inside it.
 */
export async function downloadPapersZip(
  papers: PaperPdf[],
  zipName: string,
  onProgress: (done: number, total: number) => void,
  signal: AbortSignal
): Promise<{ saved: number; missing: PaperPdf[] }> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const used = new Set<string>();
  const missing = papers.filter((p) => !hasPdf(p));
  const available = papers.filter(hasPdf);
  let saved = 0;
  for (const [i, p] of available.entries()) {
    onProgress(i, available.length);
    const pdf = await fetchPaper(p, signal);
    if (pdf) {
      zip.file(fileName(p, used), pdf);
      saved++;
    } else missing.push(p);
  }
  if (saved === 0) return { saved, missing };
  if (missing.length > 0) {
    zip.file(
      "not-included.txt",
      "Papers without a copy that could be downloaded from arXiv or Archivo Digital UPM:\n\n" +
        missing.map((p) => `- ${p.title} (${p.year})${p.link ? `\n  ${p.link}` : ""}`).join("\n") +
        "\n"
    );
  }
  // PDFs are already compressed: just store them
  const blob = await zip.generateAsync({ type: "blob", compression: "STORE" });
  signal.throwIfAborted();
  saveAs(blob, zipName);
  return { saved, missing };
}
