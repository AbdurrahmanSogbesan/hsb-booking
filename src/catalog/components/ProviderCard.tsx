"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ErrorState } from "@/shared/components/ErrorState";
import type { Provider } from "../services/providers";

type ProviderCardProps = {
  name: string;
  provider: Provider | null;
};

export function ProviderCard({ name, provider }: ProviderCardProps) {
  const router = useRouter();
  const [isRetrying, startRetry] = useTransition();

  return (
    <div className="rounded-card border border-line bg-white p-5">
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="grid size-11 shrink-0 place-items-center rounded-full bg-blush font-semibold text-wine"
        >
          {name.charAt(0)}
        </span>
        <p className="text-lg font-semibold">{name}</p>
      </div>

      {provider ? (
        provider.serviceCategories.length > 0 && (
          <div className="mt-5">
            <h3 className="mb-2.5 text-sm font-semibold">Specialities</h3>
            <ul className="flex flex-wrap gap-2">
              {provider.serviceCategories.map((category) => (
                <li
                  key={category.id}
                  className="rounded-full bg-blush px-3 py-1 text-sm font-medium text-wine"
                >
                  {category.name}
                </li>
              ))}
            </ul>
          </div>
        )
      ) : (
        <ErrorState
          layout="inline"
          title="Provider details didn't load"
          description="The service is still available to book."
          onRetry={() => startRetry(() => router.refresh())}
          isRetrying={isRetrying}
          className="mt-5"
        />
      )}
    </div>
  );
}
