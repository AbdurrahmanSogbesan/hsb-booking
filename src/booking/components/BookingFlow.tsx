"use client";

import { Check, CircleHelp } from "lucide-react";
import {
  type Dispatch,
  type Ref,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useReducer,
  useRef,
} from "react";
import { flushSync } from "react-dom";
import { Button } from "@/shared/components/Button";
import { Skeleton } from "@/shared/components/Skeleton";
import { formatDateTime } from "@/shared/utils/datetime";
import { cn, formatPrice } from "@/shared/utils/utils";
import {
  type Attempt,
  type BookingAction,
  type BookingState,
  bookingFailedAction,
  bookingReducer,
  clearConfirmation,
  createBookingState,
  loadAttempt,
  loadConfirmation,
  nextAttempt,
} from "../bookingFlow";
import { useCreateBooking, useNextAvailableDate } from "../hooks/booking";
import { AvailabilityCalendar, AvailabilityCalendarSkeleton } from "./AvailabilityCalendar";
import { BookingConfirmation } from "./BookingConfirmation";
import { BookingForm } from "./BookingForm";
import { BookingSummary } from "./BookingSummary";
import { SlotPicker } from "./SlotPicker";

export type BookableService = {
  id: string;
  name: string;
  priceKobo: number;
  providerId: string;
  providerName: string;
  imageUrl: string | null;
};

type View = "dateTime" | "details" | "unknown" | "confirmed";

const STEPS = ["Date & time", "Details", "Confirmed"];
const STEP_INDEX: Record<View, number> = { dateTime: 0, details: 1, unknown: 1, confirmed: 2 };

const SLOT_TAKEN_MESSAGE = "That time was just booked. Please pick another.";

function viewOf(state: BookingState): View {
  switch (state.step) {
    case "dateTime":
      return "dateTime";
    case "details":
      return "details";
    case "submitting":
      return state.isRetry ? "unknown" : "details";
    case "uncertain":
      return "unknown";
    case "confirmed":
      return "confirmed";
  }
}

function announcementFor(state: BookingState, isRetrying: boolean) {
  switch (state.step) {
    case "dateTime":
      return state.slotTaken ? SLOT_TAKEN_MESSAGE : "";
    case "submitting":
      if (state.isRetry) return "Trying your booking again…";
      return isRetrying ? "We're confirming your booking…" : "Booking your appointment…";
    case "uncertain":
      return "We couldn't confirm your booking yet.";
    case "confirmed":
      return "Booking confirmed.";
    default:
      return "";
  }
}

const DESKTOP_QUERY = "(min-width: 64rem)";

const headingClass = "text-title font-semibold sm:text-[1.75rem] sm:tracking-[-0.02em]";

export function BookingFlow({ service }: { service: BookableService }) {
  // BookingFlow only mounts once the service has loaded in the browser, after hydration,
  // so reading sessionStorage here can't make the server and client renders differ.
  const [state, dispatch] = useReducer(bookingReducer, service.id, (serviceId) =>
    createBookingState(serviceId, loadAttempt(serviceId), loadConfirmation(serviceId)),
  );
  const booking = useCreateBooking(service.providerId);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const view = viewOf(state);
  const shownView = useRef(view);

  const dropStaleConfirmation = useEffectEvent(() => {
    if (state.step === "confirmed" && !loadConfirmation(service.id))
      dispatch({ type: "START_OVER" });
  });

  // Next keeps this page's state while it's hidden and re-runs Effects when it's shown again.
  // A confirmation cleared by leaving, or expired meanwhile, must not come back with it.
  useLayoutEffect(() => dropStaleConfirmation(), []);

  // Moves focus to the new step's heading. Skipped on the first render, so loading the
  // page doesn't pull focus away from the top.
  useEffect(() => {
    if (shownView.current === view) return;
    shownView.current = view;
    // Phones keep focus on the heading so the keyboard doesn't open over the summary.
    if (view === "details" && window.matchMedia(DESKTOP_QUERY).matches) {
      formRef.current?.querySelector<HTMLInputElement>('input[type="email"]')?.focus();
      return;
    }
    headingRef.current?.focus();
  }, [view]);

  function send(attempt: Attempt) {
    booking.mutate(attempt, {
      onSuccess: (result) => dispatch({ type: "BOOKING_CONFIRMED", booking: result }),
      onError: (error) => {
        const action = bookingFailedAction(error);
        flushSync(() => dispatch(action));
        // The submit button is disabled while sending, which drops focus. Put it on the
        // problem so the customer hears it and can fix it straight away.
        if (action.type === "BOOKING_REJECTED") {
          formRef.current
            ?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]')
            ?.focus();
        }
      },
    });
  }

  function submit(email: string) {
    if (state.step !== "details") return;
    const attempt = nextAttempt(state, email);
    dispatch({ type: "SUBMIT", attempt });
    send(attempt);
  }

  function retry() {
    if (state.step !== "uncertain") return;
    dispatch({ type: "RETRY" });
    send(state.attempt);
  }

  const isRetrying = state.step === "submitting" && booking.failureCount > 0;

  return (
    <div
      className={cn(
        "mx-auto w-full max-w-booking px-4 py-6 sm:px-6 sm:py-8",
        view === "dateTime" && "pb-28 lg:pb-8",
      )}
    >
      <title>{`Book ${service.name} | HSB Booking`}</title>
      <p role="status" className="sr-only">
        {announcementFor(state, isRetrying)}
      </p>
      <ProgressSteps current={STEP_INDEX[view]} />

      <div className="mt-6 sm:mt-8">
        {state.step === "dateTime" && (
          <DateTimeStep
            service={service}
            state={state}
            headingRef={headingRef}
            dispatch={dispatch}
          />
        )}

        {view === "details" && (state.step === "details" || state.step === "submitting") && (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-x-10">
            <div className="lg:col-start-1">
              <h1 ref={headingRef} tabIndex={-1} className={headingClass}>
                Your details
              </h1>
              <p className="mt-1.5 text-[0.9375rem] text-ink-muted">
                Last step. Check your booking and add your email.
              </p>
            </div>
            <BookingSummary
              service={service}
              date={state.step === "details" ? state.date : state.attempt.date}
              slot={state.step === "details" ? state.slot : state.attempt.slot}
              action={{
                label: "Change date or time",
                variant: "secondary",
                onClick: () => dispatch({ type: "CHANGE_DATE_TIME" }),
                disabled: state.step === "submitting",
              }}
              className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start"
            />
            <div className="lg:col-start-1 lg:mt-1 lg:max-w-[27.5rem]">
              <BookingForm
                ref={formRef}
                confirmLabel={
                  service.priceKobo === 0
                    ? "Confirm booking"
                    : `Confirm booking · ${formatPrice(service.priceKobo)}`
                }
                email={state.email}
                onEmailChange={(email) => dispatch({ type: "SET_EMAIL", email })}
                onSubmit={submit}
                isSubmitting={state.step === "submitting"}
                isRetrying={isRetrying}
                rejection={state.step === "details" ? state.error : null}
                serverEmailError={serverEmailError(state)}
              />
            </div>
          </div>
        )}

        {view === "unknown" && (state.step === "uncertain" || state.step === "submitting") && (
          <div className="mx-auto max-w-lg text-center">
            <div
              aria-hidden
              className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-warning-soft text-warning"
            >
              <CircleHelp className="size-7" />
            </div>
            <h1 ref={headingRef} tabIndex={-1} className={headingClass}>
              We couldn&apos;t confirm your booking yet.
            </h1>
            <p className="mt-2 text-ink-muted">Try again. You won&apos;t be booked twice.</p>
            <p className="mt-4 rounded-control bg-white p-4 text-sm">
              {service.name} on {formatDateTime(new Date(state.attempt.startsAt))} for{" "}
              <span className="font-medium break-words">{state.attempt.email}</span>
            </p>
            <Button
              size="lg"
              onClick={retry}
              isLoading={state.step === "submitting"}
              className="mt-6"
            >
              Try again
            </Button>
          </div>
        )}

        {state.step === "confirmed" && (
          <BookingConfirmation
            service={service}
            booking={state.booking}
            email={state.attempt.email}
            restored={state.restored}
            headingRef={headingRef}
            onBookAnother={() => {
              clearConfirmation(service.id);
              dispatch({ type: "START_OVER" });
            }}
          />
        )}
      </div>
    </div>
  );
}

// The API's 400 field error only applies to the email it was given.
function serverEmailError(state: BookingState) {
  if (state.step !== "details" || state.error?.reason !== "invalid") return null;
  if (state.email !== state.attempt?.email) return null;
  return state.error.fieldErrors?.email?.[0] ?? null;
}

type DateTimeStepProps = {
  service: BookableService;
  state: Extract<BookingState, { step: "dateTime" }>;
  headingRef: Ref<HTMLHeadingElement>;
  dispatch: Dispatch<BookingAction>;
};

// Room for the mobile bar and a first row of times below the heading.
const TIMES_VISIBLE_MARGIN = 120;

function revealTimes(heading: HTMLElement | null) {
  if (!heading) return;
  const { top } = heading.getBoundingClientRect();
  if (top >= 0 && top <= window.innerHeight - TIMES_VISIBLE_MARGIN) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: window.scrollY + top - 16, behavior: reduceMotion ? "auto" : "smooth" });
}

function DateTimeStep({ service, state, headingRef, dispatch }: DateTimeStepProps) {
  const nextAvailable = useNextAvailableDate(service.providerId, service.id);
  const timesHeadingRef = useRef<HTMLHeadingElement>(null);
  const date = state.date ?? nextAvailable.data ?? null;

  function selectDate(nextDate: string) {
    // Flushed first so the times heading is in place before it is measured.
    flushSync(() => dispatch({ type: "SELECT_DATE", date: nextDate }));
    revealTimes(timesHeadingRef.current);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-x-10">
      <div className="space-y-8">
        <h1 ref={headingRef} tabIndex={-1} className={headingClass}>
          Select a date and time for {service.name}
        </h1>
        <AvailabilityCalendar
          providerId={service.providerId}
          serviceId={service.id}
          selectedDate={date}
          onSelectDate={selectDate}
        />
        <SlotPicker
          providerId={service.providerId}
          serviceId={service.id}
          date={date}
          takenSlots={state.takenSlots}
          selectedSlot={state.slot}
          notice={state.slotTaken ? SLOT_TAKEN_MESSAGE : null}
          headingRef={timesHeadingRef}
          onSelectSlot={(slot) => date && dispatch({ type: "SELECT_SLOT", date, slot })}
        />
      </div>
      <BookingSummary
        service={service}
        date={date}
        slot={state.slot}
        barOnMobile
        action={{
          label: "Continue",
          onClick: () => dispatch({ type: "CONTINUE" }),
          disabled: state.slot === null,
          disabledHint: "Choose a time to continue.",
        }}
        className="lg:self-start"
      />
    </div>
  );
}

function ProgressSteps({ current }: { current: number }) {
  return (
    <nav aria-label="Booking progress">
      <ol className="relative grid grid-cols-3 text-[0.8125rem]">
        <span aria-hidden className="absolute inset-x-3.5 top-3.5 h-px bg-line" />
        {STEPS.map((label, index) => {
          const isDone = index < current;
          const isCurrent = index === current;
          return (
            <li
              key={label}
              aria-current={isCurrent ? "step" : undefined}
              className="relative flex flex-col items-center gap-1.5 first-of-type:items-start last-of-type:items-end"
            >
              <span
                className={cn(
                  "grid size-7 place-items-center rounded-full text-xs font-semibold",
                  isCurrent && "bg-wine text-white",
                  isDone && "bg-blush text-wine",
                  !isCurrent && !isDone && "border border-line-strong/60 bg-canvas text-ink-muted",
                )}
              >
                {isDone ? <Check aria-hidden className="size-4" /> : index + 1}
              </span>
              <span
                className={cn("whitespace-nowrap", isCurrent ? "font-semibold" : "text-ink-muted")}
              >
                {label}
                {isDone && <span className="sr-only"> (done)</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function BookingFlowSkeleton() {
  return (
    <div className="mx-auto w-full max-w-booking px-4 py-6 sm:px-6 sm:py-8">
      <p role="status" className="sr-only">
        Loading booking
      </p>
      <ProgressSteps current={0} />
      <div className="mt-6 grid gap-8 sm:mt-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-x-10">
        <div className="space-y-8">
          <div className="space-y-2 sm:space-y-0">
            <Skeleton className="h-6 w-full sm:h-9 sm:w-3/4" />
            <Skeleton className="h-6 w-1/2 sm:hidden" />
          </div>
          <AvailabilityCalendarSkeleton />
        </div>
        <Skeleton className="hidden h-72 rounded-card lg:block" />
      </div>
    </div>
  );
}
