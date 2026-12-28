"use client";

import { useState, useRef, useEffect } from "react";
import { navigateToHash } from "@/utils/navScroll";

const items = [
  { label: "Journal", href: "#journal-publications" },
  { label: "Conference", href: "#conference-publications" },
  { label: "Books", href: "#books" },
  { label: "Other", href: "#other-publications" },
  { label: "Reviewer", href: "#reviewer" },
];

export default function NavPublications() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-1 text-sm font-semibold px-px pt-0.5 pb-[3px] transition-colors hover:text-teal-ink ${open ? "marker text-ink" : "text-[#565751]"}`}
      >
        Publications
        <svg className="w-3 h-3 mt-px" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-40 rounded shadow-lg py-1 text-sm"
          style={{ backgroundColor: "#fffefa", border: "1px solid #deded5" }}
        >
          {items.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => { e.preventDefault(); setOpen(false); navigateToHash(item.href); }}
              className="block px-4 py-2 text-[#565751] hover:text-teal-ink hover:bg-teal-soft/50 transition-colors"
              style={{ borderBottom: "1px solid #ecece4" }}
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
