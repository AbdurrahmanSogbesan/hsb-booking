import { describe, expect, it } from "vitest";
import { ApiError } from "@/shared/utils/apiClient";
import {
  bookingFailedAction,
  bookingReducer,
  createBookingState,
  nextAttempt,
  type BookingAction,
  type BookingState,
} from "./bookingFlow";

const SERVICE_ID = "service-1";
const DATE = "2026-12-22";
const SLOT = { start: "10:30", end: "11:00" };
const EMAIL = "ada@example.com";

function reduce(state: BookingState, ...actions: BookingAction[]) {
  return actions.reduce(bookingReducer, state);
}

function detailsState() {
  const state = reduce(
    createBookingState(SERVICE_ID, null, null),
    { type: "SELECT_SLOT", date: DATE, slot: SLOT },
    { type: "CONTINUE" },
  );
  if (state.step !== "details") throw new Error(`Expected details, got ${state.step}`);
  return state;
}

function submittingState() {
  const details = detailsState();
  return bookingReducer(details, { type: "SUBMIT", attempt: nextAttempt(details, EMAIL) });
}

describe("bookingReducer", () => {
  it("moves to details once a slot is picked and the customer continues", () => {
    expect(detailsState()).toMatchObject({ step: "details", date: DATE, slot: SLOT, error: null });
  });

  it("moves to submitting with the attempt when the booking is sent", () => {
    const details = detailsState();
    const attempt = nextAttempt(details, EMAIL);

    expect(bookingReducer(details, { type: "SUBMIT", attempt })).toMatchObject({
      step: "submitting",
      attempt,
      email: EMAIL,
      isRetry: false,
    });
  });

  it("goes back to date and time and hides the slot when it was taken", () => {
    expect(bookingReducer(submittingState(), { type: "BOOKING_CONFLICT" })).toMatchObject({
      step: "dateTime",
      date: DATE,
      slot: null,
      slotTaken: true,
      takenSlots: { [DATE]: ["10:30"] },
    });
  });

  it("drops the attempt when the API says its key belongs to another booking", () => {
    const state = bookingReducer(submittingState(), {
      type: "BOOKING_REJECTED",
      rejection: { reason: "keyReused" },
    });

    expect(state).toMatchObject({ step: "details", error: { reason: "keyReused" }, attempt: null });
  });

  it("only retries from the uncertain step, with the same attempt", () => {
    const submitting = submittingState();
    const uncertain = bookingReducer(submitting, { type: "BOOKING_UNCERTAIN" });
    const details = detailsState();

    expect(bookingReducer(uncertain, { type: "RETRY" })).toMatchObject({
      step: "submitting",
      attempt: submitting.attempt,
      isRetry: true,
    });
    expect(bookingReducer(details, { type: "RETRY" })).toBe(details);
  });

  it("returns the same state for an action that doesn't fit the current step", () => {
    const submitting = submittingState();

    expect(bookingReducer(submitting, { type: "SELECT_DATE", date: DATE })).toBe(submitting);
    expect(bookingReducer(submitting, { type: "CONTINUE" })).toBe(submitting);
  });
});

describe("nextAttempt", () => {
  it("reuses the key for the same service, time and email", () => {
    const details = detailsState();
    const first = nextAttempt(details, EMAIL);

    expect(first.startsAt).toBe("2026-12-22T10:30:00+01:00");
    expect(nextAttempt({ ...details, attempt: first }, EMAIL)).toBe(first);
  });

  it("makes a new key when the email changes", () => {
    const details = detailsState();
    const first = nextAttempt(details, EMAIL);
    const second = nextAttempt({ ...details, attempt: first }, "ade@example.com");

    expect(second.idempotencyKey).not.toBe(first.idempotencyKey);
    expect(second.email).toBe("ade@example.com");
  });
});

describe("bookingFailedAction", () => {
  it("turns refusals into a conflict or a rejection", () => {
    const slotTaken = new ApiError({
      kind: "http",
      status: 409,
      message: "Interview slot is already booked",
    });
    const keyReused = new ApiError({
      kind: "http",
      status: 409,
      message: "Idempotency key was used for another booking",
    });
    const invalid = new ApiError({
      kind: "http",
      status: 400,
      message: "Validation failed",
      fieldErrors: { email: ["Enter a valid email"] },
    });

    expect(bookingFailedAction(slotTaken)).toEqual({ type: "BOOKING_CONFLICT" });
    expect(bookingFailedAction(keyReused)).toEqual({
      type: "BOOKING_REJECTED",
      rejection: { reason: "keyReused" },
    });
    expect(bookingFailedAction(invalid)).toEqual({
      type: "BOOKING_REJECTED",
      rejection: {
        reason: "invalid",
        message: "Validation failed",
        fieldErrors: { email: ["Enter a valid email"] },
      },
    });
  });

  it("treats a 503, a timeout or a lost connection as uncertain", () => {
    const errors = [
      new ApiError({ kind: "http", status: 503, message: "Service unavailable" }),
      new ApiError({ kind: "timeout", message: "The request timed out" }),
      new ApiError({ kind: "network", message: "Network error" }),
    ];

    for (const error of errors) {
      expect(bookingFailedAction(error)).toEqual({ type: "BOOKING_UNCERTAIN" });
    }
  });
});
