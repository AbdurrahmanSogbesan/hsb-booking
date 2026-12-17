import { CircleAlert, RotateCcw } from "lucide-react";
import { cn } from "../utils/utils";
import { Button } from "./Button";

type ErrorStateProps = {
  title: string;
  description?: string;
  onRetry?: () => void;
  isRetrying?: boolean;
  retryLabel?: string;
  layout?: "block" | "inline";
  className?: string;
};

export function ErrorState({
  title,
  description,
  onRetry,
  isRetrying = false,
  retryLabel = "Try again",
  layout = "block",
  className,
}: ErrorStateProps) {
  const retryButton = onRetry && (
    <Button variant="secondary" onClick={onRetry} isLoading={isRetrying}>
      {!isRetrying && <RotateCcw aria-hidden className="size-4" />}
      {retryLabel}
    </Button>
  );

  if (layout === "inline") {
    return (
      <div
        role="alert"
        className={cn(
          "flex flex-col gap-3 rounded-control bg-danger-soft p-4 sm:flex-row sm:items-center",
          className,
        )}
      >
        <CircleAlert aria-hidden className="size-5 shrink-0 text-danger" />
        <div className="flex-1 text-sm">
          <p className="font-semibold">{title}</p>
          {description && <p className="mt-0.5 text-ink-muted">{description}</p>}
        </div>
        {retryButton}
      </div>
    );
  }

  return (
    <div
      role="alert"
      className={cn("flex flex-col items-center rounded-card px-6 py-12 text-center", className)}
    >
      <div aria-hidden className="mb-4 grid size-12 place-items-center rounded-full bg-danger-soft text-danger">
        <CircleAlert className="size-6" />
      </div>
      <h2 className="text-lg font-semibold">{title}</h2>
      {description && <p className="mt-1 max-w-sm text-sm text-ink-muted">{description}</p>}
      {retryButton && <div className="mt-5">{retryButton}</div>}
    </div>
  );
}
