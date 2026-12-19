import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonStyles } from "@/shared/components/Button";
import { cn } from "@/shared/utils/utils";
import { catalogHref, type CatalogQuery } from "../searchParams";

type PaginationProps = {
  query: CatalogQuery;
  page: number;
  totalPages: number;
};

function PageLink({ href, children }: { href?: string; children: ReactNode }) {
  const className = buttonStyles({ variant: "secondary", pressable: true });

  if (!href) {
    return (
      <span
        aria-disabled="true"
        className={cn(
          className,
          "cursor-not-allowed aria-disabled:border-transparent aria-disabled:bg-neutral-soft aria-disabled:text-ink-muted",
        )}
      >
        {children}
      </span>
    );
  }

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

export function Pagination({ query, page, totalPages }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className="mt-10 flex items-center justify-between gap-4 border-t border-line pt-6"
    >
      <PageLink href={page > 1 ? catalogHref(query, page - 1) : undefined}>
        <ChevronLeft aria-hidden className="size-4" />
        Previous
      </PageLink>
      <p className="text-sm text-ink-muted">
        Page {page} of {totalPages}
      </p>
      <PageLink href={page < totalPages ? catalogHref(query, page + 1) : undefined}>
        Next
        <ChevronRight aria-hidden className="size-4" />
      </PageLink>
    </nav>
  );
}
