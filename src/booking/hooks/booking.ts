import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/shared/utils/apiClient";
import { toDateKey } from "@/shared/utils/datetime";
import {
  clearAttempt,
  isBookingRefused,
  saveAttempt,
  saveConfirmation,
  type Attempt,
} from "../bookingFlow";
import { createBooking, getCalendar, getSlots } from "../services/booking";

const MAX_BOOKING_RETRIES = 2;

// Bookings open about 30 days ahead, so months beyond this come back closed.
export const NEXT_AVAILABLE_MONTHS_AHEAD = 2;

// A day's status changes rarely and every booking attempt invalidates it, so a month the
// next-available search just loaded isn't fetched again when the calendar opens on it.
const CALENDAR_STALE_TIME_MS = 30_000;

const availabilityKey = (providerId: string, serviceId: string) =>
  ["booking", providerId, serviceId] as const;

const bookingKeys = {
  calendar: (providerId: string, serviceId: string, month: number, year: number) =>
    [...availabilityKey(providerId, serviceId), "calendar", year, month] as const,
  slots: (providerId: string, serviceId: string, date: string | null) =>
    [...availabilityKey(providerId, serviceId), "slots", date] as const,
  nextAvailable: (providerId: string, serviceId: string) =>
    [...availabilityKey(providerId, serviceId), "next-available"] as const,
};

export function useCalendar(providerId: string, serviceId: string, month: number, year: number) {
  return useQuery({
    queryKey: bookingKeys.calendar(providerId, serviceId, month, year),
    queryFn: () => getCalendar(providerId, { month, year, serviceId }),
    staleTime: CALENDAR_STALE_TIME_MS,
  });
}

export function useSlots(providerId: string, serviceId: string, date: string | null) {
  return useQuery({
    queryKey: bookingKeys.slots(providerId, serviceId, date),
    queryFn: date ? () => getSlots(providerId, { date, serviceId }) : skipToken,
  });
}

export function useNextAvailableDate(providerId: string, serviceId: string) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: bookingKeys.nextAvailable(providerId, serviceId),
    queryFn: async () => {
      const [currentYear, currentMonth] = toDateKey(new Date()).split("-").map(Number);

      for (let offset = 0; offset <= NEXT_AVAILABLE_MONTHS_AHEAD; offset++) {
        const monthIndex = currentMonth - 1 + offset;
        const month = (monthIndex % 12) + 1;
        const year = currentYear + Math.floor(monthIndex / 12);
        // Goes through the calendar's cache, so the month it finds is already loaded when
        // the calendar opens on it.
        const calendar = await queryClient.fetchQuery({
          queryKey: bookingKeys.calendar(providerId, serviceId, month, year),
          queryFn: () => getCalendar(providerId, { month, year, serviceId }),
          staleTime: CALENDAR_STALE_TIME_MS,
        });
        const day = calendar.find(({ status }) => status === "available");
        if (day) return day.date;
      }

      return null;
    },
    // Each month request already retries, so retrying the search would multiply them.
    retry: false,
  });
}

export function useCreateBooking(providerId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ serviceId, idempotencyKey, startsAt, email }: Attempt) =>
      createBooking(providerId, { serviceId, idempotencyKey, startsAt, email }),
    // Each retry resends the same attempt, so the same idempotency key: if an earlier try
    // did go through, the API returns that booking instead of creating a second one.
    retry: (failureCount, error) =>
      failureCount < MAX_BOOKING_RETRIES && error instanceof ApiError && error.isRetryable,
    // Kept until the outcome is known, so a refresh mid-booking can retry with the same key.
    onMutate: (attempt) => saveAttempt(attempt),
    onSuccess: (booking, attempt) => {
      clearAttempt(attempt.serviceId);
      saveConfirmation({ attempt, booking });
    },
    onError: (error, attempt) => {
      if (isBookingRefused(error)) clearAttempt(attempt.serviceId);
    },
    onSettled: (_booking, _error, attempt) => {
      void queryClient.invalidateQueries({
        queryKey: availabilityKey(providerId, attempt.serviceId),
      });
    },
  });
}
