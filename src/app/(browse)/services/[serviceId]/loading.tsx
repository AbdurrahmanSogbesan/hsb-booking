import { ServiceDetailsSkeleton } from "@/catalog";
import { Skeleton } from "@/shared/components/Skeleton";

export default function ServiceLoading() {
  return (
    <div className="mx-auto w-full max-w-page px-4 py-6 sm:px-6 sm:py-10">
      <Skeleton className="mb-6 h-8 w-36" />
      <ServiceDetailsSkeleton />
    </div>
  );
}
