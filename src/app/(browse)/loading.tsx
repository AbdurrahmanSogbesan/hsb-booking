import { ServiceCatalogSkeleton } from "@/catalog";
import { Skeleton } from "@/shared/components/Skeleton";

export default function BrowseLoading() {
  return (
    <div className="mx-auto w-full max-w-page px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8 max-w-2xl space-y-3">
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <ServiceCatalogSkeleton />
    </div>
  );
}
