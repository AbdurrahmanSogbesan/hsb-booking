import { ServiceCatalogSkeleton } from "@/catalog";
import { Skeleton } from "@/shared/components/Skeleton";

export default function BrowseLoading() {
  return (
    <div className="mx-auto w-full max-w-page px-4 pt-2 pb-12 sm:px-6 sm:pt-4">
      <div className="mb-5 max-w-2xl space-y-2.5">
        <Skeleton className="h-8 w-72 max-w-full sm:h-9" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <ServiceCatalogSkeleton />
    </div>
  );
}
