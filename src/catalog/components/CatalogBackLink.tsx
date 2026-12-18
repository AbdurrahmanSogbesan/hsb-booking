"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";

// Kept in sessionStorage so service URLs stay clean and each tab returns to its own filters.
const STORAGE_KEY = "hsb:catalog-href";

function readCatalogHref() {
  try {
    const href = sessionStorage.getItem(STORAGE_KEY);
    return href?.startsWith("/?") ? href : "/";
  } catch {
    return "/";
  }
}

function subscribe() {
  return () => {};
}

export function RememberCatalogHref({ href }: { href: string }) {
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, href);
    } catch {
      // Storage can be unavailable (private browsing, blocked site data); the link falls back to "/".
    }
  }, [href]);

  return null;
}

export function CatalogBackLink({ variant = "text" }: { variant?: "text" | "overlay" }) {
  const href = useSyncExternalStore(subscribe, readCatalogHref, () => "/");

  if (variant === "overlay") {
    return (
      <Link
        href={href}
        aria-label="All services"
        className="absolute top-3 left-3 grid size-9 place-items-center rounded-full bg-white/90 text-ink shadow-sm"
      >
        <ChevronLeft aria-hidden className="size-5" />
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className="-ml-2 inline-flex items-center gap-1 rounded-control px-2 py-1.5 text-sm font-medium text-ink-muted hover:text-ink"
    >
      <ChevronLeft aria-hidden className="size-4" />
      All services
    </Link>
  );
}
