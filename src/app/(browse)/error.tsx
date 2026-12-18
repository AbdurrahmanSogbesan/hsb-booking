"use client";

import { useTransition } from "react";
import { ErrorState } from "@/shared/components/ErrorState";

export default function BrowseError({ retry }: { error: unknown; retry: () => void }) {
  const [isRetrying, startRetry] = useTransition();

  return (
    <div className="mx-auto w-full max-w-page px-4 py-8 sm:px-6 sm:py-12">
      <ErrorState
        title="Services didn't load"
        description="The service list is taking too long or the server had a problem. Try again in a moment."
        onRetry={() => startRetry(retry)}
        isRetrying={isRetrying}
      />
    </div>
  );
}
