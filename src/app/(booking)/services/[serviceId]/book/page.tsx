import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isServiceId } from "@/catalog";
import { BookingPage, BookingPageSkeleton, BookingTopBar } from "./BookingPage";

// The service name replaces this once it loads in the browser.
export const metadata: Metadata = { title: "Book an appointment" };

async function BookingContent({ params }: { params: Promise<{ serviceId: string }> }) {
  const { serviceId } = await params;
  if (!isServiceId(serviceId)) notFound();

  return (
    <>
      <BookingTopBar serviceId={serviceId} />
      <BookingPage serviceId={serviceId} />
    </>
  );
}

export default function BookPage({ params }: PageProps<"/services/[serviceId]/book">) {
  return (
    <Suspense fallback={<BookingPageSkeleton />}>
      <BookingContent params={params} />
    </Suspense>
  );
}
