"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isAuthenticated } from "@/utils/auth";

export default function NavNetwork() {
  const current = usePathname()?.startsWith("/network");
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    setAuthed(isAuthenticated());
  }, []);

  if (!authed) return null;

  return (
    <Link
      href="/network"
      aria-current={current ? "page" : undefined}
      className={`px-px pt-0.5 pb-[3px] transition-colors hover:text-teal-ink ${current ? "marker text-ink" : "text-[#565751]"}`}
    >
      Network
    </Link>
  );
}
