import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CatalogBackLink, isServiceId, ServiceDetails, ServiceDetailsSkeleton } from "@/catalog";

// The service name replaces this once it loads in the browser.
export const metadata: Metadata = { title: "Service" };

async function ServiceContent({ params }: { params: Promise<{ serviceId: string }> }) {
  const { serviceId } = await params;
  if (!isServiceId(serviceId)) notFound();
  return <ServiceDetails serviceId={serviceId} />;
}

export default function ServicePage({ params }: PageProps<"/services/[serviceId]">) {
  return (
    <div className="mx-auto w-full max-w-page px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-6">
        <CatalogBackLink />
      </div>
      <Suspense fallback={<ServiceDetailsSkeleton />}>
        <ServiceContent params={params} />
      </Suspense>
    </div>
  );
}
