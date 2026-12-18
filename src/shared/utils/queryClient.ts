import { environmentManager, QueryClient, type UseQueryResult } from "@tanstack/react-query";
import { ApiError } from "./apiClient";

const MAX_QUERY_RETRIES = 2;

function shouldRetryQuery(failureCount: number, error: unknown) {
  return (
    failureCount < MAX_QUERY_RETRIES &&
    error instanceof ApiError &&
    error.isRetryable
  );
}

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: shouldRetryQuery,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

// Retrying a query that has no data resets it to pending and clears the error, so the
// error state would vanish mid-retry. A past error plus a running fetch means a retry.
export function isRetryingAfterError(
  query: Pick<UseQueryResult, "data" | "errorUpdateCount" | "fetchStatus">,
) {
  return query.data === undefined && query.errorUpdateCount > 0 && query.fetchStatus === "fetching";
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient() {
  if (environmentManager.isServer()) return makeQueryClient();
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}
