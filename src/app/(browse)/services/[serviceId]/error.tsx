"use client";

import Link from "next/link";
import { useTransition } from "react";
import { ErrorState } from "@/shared/components/ErrorState";

export default function ServiceError({ retry }: { error: unknown; retry: () => void }) {
  const [isRetrying, startRetry] = useTransition();

  return (
    <div className="mx-auto w-full max-w-page px-4 py-8 sm:px-6 sm:py-12">
      <ErrorState
        title="This service didn't load"
        description="The server is slow or had a problem. Try again in a moment."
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
