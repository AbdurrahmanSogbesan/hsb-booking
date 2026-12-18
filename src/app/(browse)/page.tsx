import { Suspense } from "react";
import { ServiceCatalog, ServiceCatalogSkeleton } from "@/catalog";

function CatalogIntro() {
  return (
    <div className="mb-8 max-w-2xl">
      <h1 className="text-display font-semibold">Book a beauty service</h1>
      <p className="mt-2 text-ink-muted">
        Browse treatments from salons and studios, then choose a time that suits you.
      </p>
    </div>
  );
}

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <div className="mx-auto w-full max-w-page px-4 py-8 sm:px-6 sm:py-12">
      <CatalogIntro />
      <Suspense fallback={<ServiceCatalogSkeleton />}>
        <ServiceCatalog searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
