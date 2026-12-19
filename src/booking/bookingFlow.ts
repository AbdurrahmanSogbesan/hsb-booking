import { z } from "zod";
import { ApiError, type FieldErrors } from "@/shared/utils/apiClient";
import { providerDateTimeISO } from "@/shared/utils/datetime";
import { bookingConflictOf, type Booking, type Slot } from "./services/booking";

const ATTEMPT_STORAGE_PREFIX = "hsb:booking-attempt:";
const CONFIRMATION_STORAGE_PREFIX = "hsb:booking-confirmation:";
// Long enough to survive a refresh, short enough that booking again later starts fresh.
const CONFIRMATION_TTL_MS = 30 * 60_000;

export type Attempt = {
  idempotencyKey: string;
  serviceId: string;
  date: string;
  slot: Slot;
  email: string;
  startsAt: string;
};

export type Confirmation = {
  attempt: Attempt;
  booking: Booking;
};

export type BookingRejection =
  { reason: "keyReused" } | { reason: "invalid"; message: string; fieldErrors?: FieldErrors };

type TakenSlots = Record<string, string[]>;

type SharedState = {
  serviceId: string;
  email: string;
  takenSlots: TakenSlots;
};

export type BookingState = SharedState &
  (
    | { step: "dateTime"; date: null; slot: null; slotTaken: false; attempt: Attempt | null }
    | {
        step: "dateTime";
        date: string;
        slot: Slot | null;
        slotTaken: boolean;
        attempt: Attempt | null;
      }
    | {
        step: "details";
        date: string;
        slot: Slot;
        error: BookingRejection | null;
        attempt: Attempt | null;
      }
    | { step: "submitting"; attempt: Attempt; isRetry: boolean }
    | { step: "uncertain"; attempt: Attempt }
    | { step: "confirmed"; attempt: Attempt; booking: Booking; restored: boolean }
  );

type DetailsState = Extract<BookingState, { step: "details" }>;

export type BookingAction =
  | { type: "SELECT_DATE"; date: string }
  | { type: "SELECT_SLOT"; date: string; slot: Slot }
  | { type: "CONTINUE" }
  | { type: "CHANGE_DATE_TIME" }
  | { type: "SET_EMAIL"; email: string }
  | { type: "SUBMIT"; attempt: Attempt }
  | { type: "BOOKING_CONFIRMED"; booking: Booking }
  | { type: "BOOKING_CONFLICT" }
  | { type: "BOOKING_UNCERTAIN" }
  | { type: "BOOKING_REJECTED"; rejection: BookingRejection }
  | { type: "RETRY" }
  | { type: "START_OVER" };

function sharedOf({ serviceId, email, takenSlots }: BookingState): SharedState {
  return { serviceId, email, takenSlots };
}

export function createBookingState(
  serviceId: string,
  savedAttempt: Attempt | null,
  savedConfirmation: Confirmation | null,
): BookingState {
  const email = savedAttempt?.email ?? savedConfirmation?.attempt.email ?? "";
  const shared = { serviceId, email, takenSlots: {} };
  // A saved attempt means the page was left before its outcome was known, so it resumes
  // as unknown and can only be retried with the same key.
  if (savedAttempt) return { ...shared, step: "uncertain", attempt: savedAttempt };
  if (savedConfirmation)
    return { ...shared, step: "confirmed", ...savedConfirmation, restored: true };
  return { ...shared, step: "dateTime", date: null, slot: null, slotTaken: false, attempt: null };
}

export function bookingReducer(state: BookingState, action: BookingAction): BookingState {
  const shared = sharedOf(state);

  switch (action.type) {
    case "SELECT_DATE":
      if (state.step !== "dateTime") return state;
      return {
        ...shared,
        step: "dateTime",
        date: action.date,
        slot: null,
        slotTaken: false,
        attempt: state.attempt,
      };

    // The date on screen may be the first open one rather than one the customer picked.
    case "SELECT_SLOT":
      if (state.step !== "dateTime") return state;
      if (state.takenSlots[action.date]?.includes(action.slot.start)) return state;
      return {
        ...shared,
        step: "dateTime",
        date: action.date,
        slot: action.slot,
        slotTaken: false,
        attempt: state.attempt,
      };

    case "CONTINUE":
      if (state.step !== "dateTime" || state.date === null || state.slot === null) return state;
      return {
        ...shared,
        step: "details",
        date: state.date,
        slot: state.slot,
        error: null,
        attempt: state.attempt,
      };

    case "CHANGE_DATE_TIME":
      if (state.step !== "details") return state;
      return {
        ...shared,
        step: "dateTime",
        date: state.date,
        slot: state.slot,
        slotTaken: false,
        attempt: state.attempt,
      };

    case "SET_EMAIL":
      if (state.step !== "details") return state;
      return { ...state, email: action.email };

    case "SUBMIT":
      if (state.step !== "details") return state;
      return {
        ...shared,
        email: action.attempt.email,
        step: "submitting",
        attempt: action.attempt,
        isRetry: false,
      };

    case "BOOKING_CONFIRMED":
      if (state.step !== "submitting") return state;
      return {
        ...shared,
        step: "confirmed",
        attempt: state.attempt,
        booking: action.booking,
        restored: false,
      };

    case "BOOKING_CONFLICT": {
      if (state.step !== "submitting") return state;
      const { date, slot } = state.attempt;
      return {
        ...shared,
        takenSlots: {
          ...state.takenSlots,
          [date]: [...(state.takenSlots[date] ?? []), slot.start],
        },
        step: "dateTime",
        date,
        slot: null,
        slotTaken: true,
        attempt: state.attempt,
      };
    }

    case "BOOKING_UNCERTAIN":
      if (state.step !== "submitting") return state;
      return { ...shared, step: "uncertain", attempt: state.attempt };

    case "BOOKING_REJECTED":
      if (state.step !== "submitting") return state;
      return {
        ...shared,
        step: "details",
        date: state.attempt.date,
        slot: state.attempt.slot,
        error: action.rejection,
        // The API tied this key to a different booking, so it must never be sent again.
        attempt: action.rejection.reason === "keyReused" ? null : state.attempt,
      };

    case "RETRY":
      if (state.step !== "uncertain") return state;
      return { ...shared, step: "submitting", attempt: state.attempt, isRetry: true };

    case "START_OVER":
      if (state.step !== "confirmed") return state;
      return {
        ...shared,
        step: "dateTime",
        date: null,
        slot: null,
        slotTaken: false,
        attempt: null,
      };
  }
}

export function nextAttempt(state: DetailsState, email: string): Attempt {
  const { serviceId, date, slot, attempt } = state;
  const startsAt = providerDateTimeISO(date, slot.start);
  // Sending the same booking again with the same key returns the original booking rather
  // than a second one, so the key is kept until the service, start time or email changes.
  if (
    attempt &&
    attempt.serviceId === serviceId &&
    attempt.startsAt === startsAt &&
    attempt.email === email
  ) {
    return attempt;
  }
  return { idempotencyKey: crypto.randomUUID(), serviceId, date, slot, email, startsAt };
}

// A 4xx other than 429 means the API refused the booking. A timeout, lost connection or
// 5xx may still have created it, and a 429 is worth retrying with the same key.
export function isBookingRefused(error: unknown): error is ApiError {
  return error instanceof ApiError && !error.isRetryable;
}

export function bookingFailedAction(error: unknown): BookingAction {
  if (!isBookingRefused(error)) return { type: "BOOKING_UNCERTAIN" };
  const conflict = bookingConflictOf(error);
  if (conflict === "slotTaken") return { type: "BOOKING_CONFLICT" };
  if (conflict === "keyReused")
    return { type: "BOOKING_REJECTED", rejection: { reason: "keyReused" } };
  const { message, fieldErrors } = error;
  return { type: "BOOKING_REJECTED", rejection: { reason: "invalid", message, fieldErrors } };
}

// The API can still list a slot just after a 409 for it, so slots it rejected stay hidden.
export function withoutTakenSlots(slots: Slot[], takenSlots: TakenSlots, date: string) {
  const taken = takenSlots[date] ?? [];
  return slots.filter((slot) => !taken.includes(slot.start));
}

const attemptSchema = z.object({
  idempotencyKey: z.uuid(),
  serviceId: z.string(),
  date: z.string(),
  slot: z.object({ start: z.string(), end: z.string() }),
  email: z.string(),
  startsAt: z.string(),
});

function attemptStorageKey(serviceId: string) {
  return `${ATTEMPT_STORAGE_PREFIX}${serviceId}`;
}

// sessionStorage can throw (blocked storage, quota) or hold an old shape. Booking still
// works without it; only recovery after a refresh is lost.
export function loadAttempt(serviceId: string): Attempt | null {
  try {
    const stored = sessionStorage.getItem(attemptStorageKey(serviceId));
    if (!stored) return null;
    const parsed = attemptSchema.safeParse(JSON.parse(stored));
    return parsed.success && parsed.data.serviceId === serviceId ? parsed.data : null;
  } catch {
    return null;
  }
}

export function saveAttempt(attempt: Attempt) {
  try {
    sessionStorage.setItem(attemptStorageKey(attempt.serviceId), JSON.stringify(attempt));
  } catch {
    // Not saved: the booking goes ahead, it just can't be resumed after a refresh.
  }
}

export function clearAttempt(serviceId: string) {
  try {
    sessionStorage.removeItem(attemptStorageKey(serviceId));
  } catch {
    // Nothing was saved if storage is unavailable.
  }
}

const confirmationSchema = z.object({
  attempt: attemptSchema,
  booking: z.object({
    id: z.string(),
    providerId: z.string(),
    serviceId: z.string(),
    startsAt: z.string(),
  }),
  savedAt: z.number(),
});

function confirmationStorageKey(serviceId: string) {
  return `${CONFIRMATION_STORAGE_PREFIX}${serviceId}`;
}

export function loadConfirmation(serviceId: string): Confirmation | null {
  try {
    const stored = sessionStorage.getItem(confirmationStorageKey(serviceId));
    if (!stored) return null;
    const parsed = confirmationSchema.safeParse(JSON.parse(stored));
    if (!parsed.success) return null;
    const { attempt, booking, savedAt } = parsed.data;
    if (Date.now() - savedAt > CONFIRMATION_TTL_MS) return null;
    return attempt.serviceId === serviceId && booking.serviceId === serviceId
      ? { attempt, booking }
      : null;
  } catch {
    return null;
  }
}

export function saveConfirmation(confirmation: Confirmation) {
  try {
    sessionStorage.setItem(
      confirmationStorageKey(confirmation.attempt.serviceId),
      JSON.stringify({ ...confirmation, savedAt: Date.now() }),
    );
  } catch {
    // A refresh will start a new booking instead.
  }
}

export function clearConfirmation(serviceId: string) {
  try {
    sessionStorage.removeItem(confirmationStorageKey(serviceId));
  } catch {
    // Nothing was saved if storage is unavailable.
  }
}
