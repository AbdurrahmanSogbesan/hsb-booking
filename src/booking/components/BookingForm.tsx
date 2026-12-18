"use client";

import { CircleAlert } from "lucide-react";
import { type FormEvent, type Ref, useId, useRef, useState } from "react";
import { Button } from "@/shared/components/Button";
import { Spinner } from "@/shared/components/Spinner";
import { cn } from "@/shared/utils/utils";
import type { BookingRejection } from "../bookingFlow";
import { suggestEmail } from "../emailSuggestion";
import { emailSchema } from "../schemas";

function emailError(value: string) {
  const result = emailSchema.safeParse(value);
  return result.success ? null : result.error.issues[0].message;
}

type BookingFormProps = {
  ref: Ref<HTMLFormElement>;
  confirmLabel: string;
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
  confirmLabel,
  email,
  onEmailChange,
  onSubmit,
  isSubmitting,
  isRetrying,
  rejection,
  serverEmailError,
}: BookingFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [hasBlurred, setHasBlurred] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const errorId = useId();
  const helperId = useId();
  const fieldError = error ?? serverEmailError;
  // Only a hint: it never blocks submitting.
  const suggestion = hasBlurred && !fieldError ? suggestEmail(email) : null;

  function applySuggestion(fixed: string) {
    onEmailChange(fixed);
    setError(null);
    inputRef.current?.focus();
  }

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
          onBlur={(event) => {
            setHasBlurred(true);
            setError(emailError(event.target.value));
          }}
          aria-invalid={fieldError ? true : undefined}
          aria-describedby={fieldError ? `${errorId} ${helperId}` : helperId}
          className={cn(
            "mt-1.5 block h-12 w-full rounded-control border bg-white px-4 text-base",
            "placeholder:text-ink-muted/70 read-only:bg-canvas",
            fieldError ? "border-danger" : "border-line-strong",
          )}
          placeholder="name@example.com"
        />
        {/* The line is always there, so an error or suggestion appearing on blur doesn't
            shift the Confirm button mid-click and swallow the click. */}
        <div className="mt-1.5 min-h-5 text-sm">
          {fieldError && (
            <p id={errorId} className="flex items-center gap-1.5 text-danger">
              <CircleAlert aria-hidden className="size-4 shrink-0" />
              {fieldError}
            </p>
          )}
          <p aria-live="polite" className="text-[0.8125rem] text-ink-muted">
            {suggestion && (
              <>
                Did you mean{" "}
                <button
                  type="button"
                  onClick={() => applySuggestion(suggestion)}
                  disabled={isSubmitting}
                  className="font-semibold break-all text-wine underline underline-offset-2"
                >
                  {suggestion}
                </button>
                ?
              </>
            )}
          </p>
        </div>
        <p id={helperId} className="mt-0.5 text-[0.8125rem] text-ink-muted">
          Your booking is saved under this email.
        </p>
      </div>

      {rejection && !(rejection.reason === "invalid" && serverEmailError) && (
        <div
          role="alert"
          tabIndex={-1}
          className="flex gap-3 rounded-control bg-danger-soft p-4 text-sm"
        >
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
        <Button
          type="submit"
          size="lg"
          fullWidth
          pressable
          isLoading={isSubmitting}
        >
          {isSubmitting ? "Booking…" : confirmLabel}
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
