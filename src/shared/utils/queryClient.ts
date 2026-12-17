import { environmentManager, QueryClient } from "@tanstack/react-query";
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

let browserQueryClient: QueryClient | undefined;

export function getQueryClient() {
  if (environmentManager.isServer()) return makeQueryClient();
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}
