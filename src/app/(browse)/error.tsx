"use client";

import { useTransition } from "react";
import { ErrorState } from "@/shared/components/ErrorState";

export default function BrowseError({ retry }: { error: unknown; retry: () => void }) {
  const [isRetrying, startRetry] = useTransition();

  return (
    <div className="mx-auto w-full max-w-page px-4 py-8 sm:px-6 sm:py-12">
      <ErrorState
        title="Something went wrong"
        description="This page hit an unexpected problem. Try again, and if it keeps happening, reload the page."
        onRetry={() => startRetry(retry)}
        isRetrying={isRetrying}
      />
    </div>
  );
}
