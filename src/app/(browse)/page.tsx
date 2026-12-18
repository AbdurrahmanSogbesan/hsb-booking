import { Suspense } from "react";
import { ServiceCatalog, ServiceCatalogSkeleton } from "@/catalog";

function CatalogIntro() {
  return (
    <div className="mb-5 max-w-2xl">
      <h1 className="text-[1.625rem] leading-tight font-semibold tracking-tight sm:text-display sm:tracking-tight">
        Book a beauty service
      </h1>
      <p className="mt-1.5 text-ink-muted">
        Browse treatments from salons and studios, then choose a time that suits you.
      </p>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-page px-4 pt-2 pb-12 sm:px-6 sm:pt-4">
      <CatalogIntro />
      <Suspense fallback={<ServiceCatalogSkeleton />}>
        <ServiceCatalog />
      </Suspense>
    </div>
  );
}
