// Saves in public/papers the PDFs of the papers that are in Archivo Digital UPM but not in arXiv.
// Browsers cannot fetch them from oa.upm.es (its bot check answers without CORS headers), so the
// site serves its own copy for the "Download PDFs" buttons. Run before `next build`.
// Never fails the build: a paper without a copy is just listed as not included in the zip.
import fs from "node:fs";
import path from "node:path";
import xlsx from "xlsx";

const OUT = path.join(process.cwd(), "public", "papers");
// Same links and patterns as utils/paperPdfs.ts
const ARXIV = /arxiv\.org\/(abs|pdf|html)\/|10\.48550\/arxiv\./i;
const UPM = /oa\.upm\.es\/(?:id\/eprint\/)?(\d+)/i;

const get = async (url) => {
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000), headers: { "User-Agent": "paper-fetcher/1.0" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res;
};

async function save(id) {
  const file = path.join(OUT, `upm-${id}.pdf`);
  if (fs.existsSync(file)) return;
  const html = await (await get(`https://oa.upm.es/${id}/`)).text();
  const urls = [...html.matchAll(/<meta name="eprints\.document_url" content="([^"]+)"/g)].map((m) => m[1].replaceAll("&amp;", "&"));
  const url = urls.find((u) => /\.pdf$/i.test(u));
  if (!url) throw new Error("no PDF in the item");
  const pdf = Buffer.from(await (await get(url)).arrayBuffer());
  if (!pdf.subarray(0, 1024).includes("%PDF-")) throw new Error("not a public PDF");
  fs.writeFileSync(file, pdf);
}

const wb = xlsx.read(fs.readFileSync(path.join(process.cwd(), "data", "Publications.xlsx")));
const ids = new Set();
for (const row of xlsx.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]])) {
  const links = [row["Link"], row["Open Access"], row["En el repo de UPM"]].filter(Boolean).join(" ");
  const id = links.match(UPM)?.[1];
  if (id && !ARXIV.test(links)) ids.add(id);
}

fs.mkdirSync(OUT, { recursive: true });
let ok = 0;
const queue = [...ids];
const worker = async () => {
  for (let id = queue.shift(); id; id = queue.shift()) {
    try {
      await save(id);
      ok++;
    } catch (e) {
      console.warn(`oa.upm.es/${id}: ${e.message}`);
    }
  }
};
await Promise.all([worker(), worker(), worker()]); // three at a time, to go easy on the repository
console.log(`UPM papers: ${ok} of ${ids.size} available in public/papers`);
