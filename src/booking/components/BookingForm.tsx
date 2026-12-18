"use client";

import { CircleAlert } from "lucide-react";
import { type FormEvent, type Ref, useId, useRef, useState } from "react";
import { Button } from "@/shared/components/Button";
import { Spinner } from "@/shared/components/Spinner";
import { cn } from "@/shared/utils/utils";
import type { BookingRejection } from "../bookingFlow";
import { emailSchema } from "../schemas";

function emailError(value: string) {
  const result = emailSchema.safeParse(value);
  return result.success ? null : result.error.issues[0].message;
}

type BookingFormProps = {
  ref: Ref<HTMLFormElement>;
  email: string;
  onEmailChange: (email: string) => void;
  onSubmit: (email: string) => void;
  isSubmitting: boolean;
  isRetrying: boolean;
  rejection: BookingRejection | null;
  serverEmailError: string | null;
};

export function BookingForm({
  ref,
  email,
  onEmailChange,
  onSubmit,
  isSubmitting,
  isRetrying,
  rejection,
  serverEmailError,
}: BookingFormProps) {
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const errorId = useId();
  const fieldError = error ?? serverEmailError;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = emailSchema.safeParse(email);
    if (!result.success) {
      setError(result.error.issues[0].message);
      inputRef.current?.focus();
      return;
    }
    setError(null);
    onSubmit(result.data);
  }

  return (
    <form ref={ref} noValidate onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor={inputId} className="text-sm font-medium">
          Email address
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="email"
          inputMode="email"
          autoComplete="email"
          spellCheck={false}
          value={email}
          readOnly={isSubmitting}
          onChange={(event) => {
            onEmailChange(event.target.value);
            if (error) setError(emailError(event.target.value));
          }}
          onBlur={(event) => setError(emailError(event.target.value))}
          aria-invalid={fieldError ? true : undefined}
          aria-describedby={fieldError ? errorId : undefined}
          className={cn(
            "mt-1.5 block h-12 w-full rounded-control border bg-white px-4 text-base",
            "placeholder:text-ink-muted/70 read-only:bg-canvas",
            fieldError ? "border-danger" : "border-line-strong",
          )}
          placeholder="name@example.com"
        />
        {/* The line is always there, so an error appearing on blur doesn't shift the
            Confirm button mid-click and swallow the click. */}
        <p id={errorId} className="mt-1.5 flex min-h-5 items-center gap-1.5 text-sm text-danger">
          {fieldError && (
            <>
              <CircleAlert aria-hidden className="size-4 shrink-0" />
              {fieldError}
            </>
          )}
        </p>
      </div>

      {rejection && !(rejection.reason === "invalid" && serverEmailError) && (
        <div role="alert" tabIndex={-1} className="flex gap-3 rounded-control bg-danger-soft p-4 text-sm">
          <CircleAlert aria-hidden className="size-5 shrink-0 text-danger" />
          <div>
            <p className="font-semibold">We couldn&apos;t book this time</p>
            <p className="mt-0.5 text-ink-muted">
              {rejection.reason === "keyReused"
                ? "Something went wrong on our side. Please confirm the booking again."
                : rejection.message}
            </p>
          </div>
        </div>
      )}

      <div className="space-y-3">
        <Button type="submit" size="lg" fullWidth isLoading={isSubmitting} className="sm:w-auto">
          {isSubmitting ? "Booking…" : "Confirm booking"}
        </Button>
        {/* Announced by the flow's live region, so this line isn't one itself. */}
        {isRetrying && (
          <p className="flex items-center gap-2 text-sm text-ink-muted">
            <Spinner />
            We&apos;re confirming your booking…
          </p>
        )}
      </div>
    </form>
  );
}
