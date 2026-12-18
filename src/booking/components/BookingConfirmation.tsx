import { CircleCheck } from "lucide-react";
import Link from "next/link";
import type { ReactNode, Ref } from "react";
import { Button, buttonStyles } from "@/shared/components/Button";
import { formatDateTime } from "@/shared/utils/datetime";
import type { Booking } from "../services/booking";
import type { BookableService } from "./BookingFlow";

type BookingConfirmationProps = {
  service: BookableService;
  booking: Booking;
  email: string;
  headingRef: Ref<HTMLHeadingElement>;
  onBookAnother: () => void;
};

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-0.5 sm:grid-cols-[9rem_1fr] sm:gap-4">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="font-medium break-words">{children}</dd>
    </div>
  );
}

export function BookingConfirmation({
  service,
  booking,
  email,
  headingRef,
  onBookAnother,
}: BookingConfirmationProps) {
  return (
    <div className="mx-auto max-w-xl">
      <div className="flex flex-col items-center text-center">
        <div aria-hidden className="mb-4 grid size-14 place-items-center rounded-full bg-success-soft text-success">
          <CircleCheck className="size-7" />
        </div>
        <h1 ref={headingRef} tabIndex={-1} className="text-display font-semibold">
          You&apos;re booked
        </h1>
        <p className="mt-2 text-ink-muted">Your appointment with {service.providerName} is confirmed.</p>
      </div>

      <dl className="mt-8 space-y-3 rounded-card border border-line bg-white p-5 text-sm">
        <DetailRow label="Booking reference">{booking.id}</DetailRow>
        <DetailRow label="Service">{service.name}</DetailRow>
        <DetailRow label="Provider">{service.providerName}</DetailRow>
        <DetailRow label="Date and time">{formatDateTime(new Date(booking.startsAt))}</DetailRow>
        <DetailRow label="Email">{email}</DetailRow>
      </dl>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button variant="secondary" onClick={onBookAnother}>
          Book another time
        </Button>
        <Link href="/" className={buttonStyles()}>
          Browse services
        </Link>
      </div>
    </div>
  );
}
