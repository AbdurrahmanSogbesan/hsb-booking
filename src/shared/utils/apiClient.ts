import axios from "axios";

const API_PREFIX = "/api/v1/fe/hiring";
const REQUEST_TIMEOUT_MS = 10_000;
const TOO_MANY_REQUESTS = 429;

export type ApiErrorKind = "http" | "timeout" | "network";
export type FieldErrors = Record<string, string[]>;

type ApiErrorBody = {
  message?: unknown;
  errors?: unknown;
};

type ApiErrorOptions = {
  kind: ApiErrorKind;
  message: string;
  status?: number;
  fieldErrors?: FieldErrors;
};

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;
  readonly fieldErrors?: FieldErrors;

  constructor({ kind, message, status, fieldErrors }: ApiErrorOptions) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
    this.fieldErrors = fieldErrors;
  }

  // A 429 is rejected before the request is processed, so it is as safe to retry as a 5xx.
  get isRetryable() {
    return this.kind !== "http" || this.status === TOO_MANY_REQUESTS || (this.status ?? 0) >= 500;
  }
}

function isFieldErrors(value: unknown): value is FieldErrors {
  return (
    typeof value === "object" &&
    value !== null &&
    Object.values(value).every(
      (messages) =>
        Array.isArray(messages) && messages.every((m) => typeof m === "string"),
    )
  );
}

function toApiError(error: unknown): unknown {
  if (!axios.isAxiosError(error) || axios.isCancel(error)) return error;

  if (error.response) {
    const body = (error.response.data ?? {}) as ApiErrorBody;
    return new ApiError({
      kind: "http",
      status: error.response.status,
      message:
        typeof body.message === "string"
          ? body.message
          : `Request failed with status ${error.response.status}`,
      fieldErrors: isFieldErrors(body.errors) ? body.errors : undefined,
    });
  }

  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return new ApiError({ kind: "timeout", message: "The request timed out" });
  }

  return new ApiError({
    kind: "network",
    message: "Could not reach the server",
  });
}

const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
if (!baseUrl) {
  throw new Error("NEXT_PUBLIC_API_BASE_URL is not set. Copy .env.example to .env.local.");
}

const apiClient = axios.create({
  baseURL: `${baseUrl}${API_PREFIX}`,
  timeout: REQUEST_TIMEOUT_MS,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.response.use(undefined, (error) =>
  Promise.reject(toApiError(error)),
);

export async function apiGet<T>(url: string) {
  const response = await apiClient.get<T>(url);
  return response.data;
}

export async function apiPost<T>(url: string, body: unknown) {
  const response = await apiClient.post<T>(url, body);
  return response.data;
}
