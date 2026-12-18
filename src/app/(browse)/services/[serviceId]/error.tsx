"use client";

import Link from "next/link";
import { useTransition } from "react";
import { ErrorState } from "@/shared/components/ErrorState";

export default function ServiceError({ retry }: { error: unknown; retry: () => void }) {
  const [isRetrying, startRetry] = useTransition();

  return (
    <div className="mx-auto w-full max-w-page px-4 py-8 sm:px-6 sm:py-12">
      <ErrorState
        title="Something went wrong"
        description="This page hit an unexpected problem. Try again, and if it keeps happening, reload the page."
        onRetry={() => startRetry(retry)}
        isRetrying={isRetrying}
      />
      <p className="mt-2 text-center text-sm">
        <Link href="/" className="font-medium text-wine underline underline-offset-4">
          Browse all services
        </Link>
      </p>
    </div>
  );
}
