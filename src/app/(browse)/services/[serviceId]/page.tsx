import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogBackLink, getService, ServiceDetails, ServiceDetailsSkeleton } from "@/catalog";

export async function generateMetadata({
  params,
}: PageProps<"/services/[serviceId]">): Promise<Metadata> {
  const { serviceId } = await params;
  try {
    const service = await getService(serviceId);
    return { title: service?.name ?? "Service not found" };
  } catch {
    // The page shows the error; the tab keeps the default title instead of going blank.
    return {};
  }
}

export default function ServicePage({ params }: PageProps<"/services/[serviceId]">) {
  return (
    <div className="mx-auto w-full max-w-page px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-6">
        <CatalogBackLink />
      </div>
      <Suspense fallback={<ServiceDetailsSkeleton />}>
        {params.then(({ serviceId }) => (
          <ServiceDetails serviceId={serviceId} />
        ))}
      </Suspense>
    </div>
  );
}
