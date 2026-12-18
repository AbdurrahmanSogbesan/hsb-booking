import { ApiError, apiPost } from "@/shared/utils/apiClient";

// Both 409s share the code RESOURCE_CONFLICT, so only the message tells them apart.
const SLOT_TAKEN_MESSAGE = "Interview slot is already booked";
const KEY_REUSED_MESSAGE = "Idempotency key was used for another booking";

export type CalendarDayStatus = "available" | "fully_booked" | "closed";

export type CalendarDay = {
  date: string;
  status: CalendarDayStatus;
};

// Bare "HH:mm" times on the requested date, in the provider's time zone (Africa/Lagos).
export type Slot = {
  start: string;
  end: string;
};

export type Booking = {
  id: string;
  providerId: string;
  serviceId: string;
  startsAt: string;
};

export type CalendarRequest = {
  month: number;
  year: number;
  serviceId: string;
};

export type SlotsRequest = {
  date: string;
  serviceId: string;
};

export type CreateBookingRequest = {
  serviceId: string;
  idempotencyKey: string;
  startsAt: string;
  email: string;
};

export type BookingConflict = "slotTaken" | "keyReused";

export async function getCalendar(
  providerId: string,
  { month, year, serviceId }: CalendarRequest,
) {
  const { calendar } = await apiPost<{ calendar: CalendarDay[] }>(
    `/providers/${providerId}/availability-calendar`,
    { month, year, items: [{ serviceId, quantity: 1 }] },
  );
  return calendar;
}

export async function getSlots(providerId: string, { date, serviceId }: SlotsRequest) {
  const { slots } = await apiPost<{ slots: Slot[] }>(
    `/providers/${providerId}/available-slots`,
    { date, items: [{ serviceId, quantity: 1 }] },
  );
  return slots;
}

export function createBooking(providerId: string, request: CreateBookingRequest) {
  return apiPost<Booking>(`/providers/${providerId}/bookings`, request);
}

export function bookingConflictOf(error: unknown): BookingConflict | null {
  if (!(error instanceof ApiError) || error.status !== 409) return null;
  if (error.message === SLOT_TAKEN_MESSAGE) return "slotTaken";
  if (error.message === KEY_REUSED_MESSAGE) return "keyReused";
  return null;
}
