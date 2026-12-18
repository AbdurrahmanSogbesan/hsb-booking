import { SearchX } from "lucide-react";
import Link from "next/link";
import { buttonStyles } from "@/shared/components/Button";
import { EmptyState } from "@/shared/components/EmptyState";

export default function ServiceNotFound() {
  return (
    <div className="mx-auto w-full max-w-page px-4 py-8 sm:px-6 sm:py-12">
      <EmptyState
        icon={<SearchX className="size-6" />}
        headingLevel="h1"
        title="We couldn't find that service"
        description="It may have been removed, or the link may be wrong."
        action={
          <Link href="/" className={buttonStyles({ variant: "secondary" })}>
            Browse services
          </Link>
        }
      />
    </div>
  );
}
