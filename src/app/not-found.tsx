import { SearchX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonStyles } from "@/shared/components/Button";
import { EmptyState } from "@/shared/components/EmptyState";
import { SiteHeader } from "./SiteHeader";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    // Renders inside the root layout only, outside the route group that provides <main>.
    <>
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-page flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <EmptyState
          icon={<SearchX className="size-6" />}
          headingLevel="h1"
          title="We can't find that page"
          description="The link may be broken, or the page may have moved."
          action={
            <Link href="/" className={buttonStyles({ variant: "secondary" })}>
              Browse services
            </Link>
          }
        />
      </main>
    </>
  );
}
