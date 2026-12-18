import { ServiceDetailsSkeleton } from "@/catalog";

export default function ServiceLoading() {
  return (
    <div className="mx-auto w-full max-w-page px-4 pb-12 sm:px-6 lg:pt-5">
      <ServiceDetailsSkeleton />
    </div>
  );
}
