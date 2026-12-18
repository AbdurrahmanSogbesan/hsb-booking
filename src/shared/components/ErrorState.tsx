import { CircleAlert, CloudOff, RotateCcw } from "lucide-react";
import { cn } from "../utils/utils";
import { Button } from "./Button";
import { EmptyState } from "./EmptyState";
import { Spinner } from "./Spinner";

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
  if (layout === "inline") {
    return (
      <div
        role="alert"
        className={cn(
          "flex items-center gap-2.5 rounded-control bg-neutral-soft px-3.5 py-3 text-sm",
          className,
        )}
      >
        <CircleAlert aria-hidden className="size-4 shrink-0 text-ink-muted" />
        <p className="flex-1 text-ink-muted">{title}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            disabled={isRetrying}
            aria-busy={isRetrying || undefined}
            className="-my-1.5 inline-flex h-8 shrink-0 items-center gap-1.5 rounded-control font-medium text-wine hover:underline disabled:cursor-not-allowed disabled:no-underline"
          >
            {isRetrying && <Spinner />}
            {retryLabel}
          </button>
        )}
      </div>
    );
  }

  return (
    <div role="alert" className={className}>
      <EmptyState
        tone="neutral"
        icon={<CloudOff className="size-6" />}
        title={title}
        description={description}
        action={
          onRetry && (
            <Button pressable onClick={onRetry} isLoading={isRetrying}>
              {!isRetrying && <RotateCcw aria-hidden className="size-4" />}
              {retryLabel}
            </Button>
          )
        }
      />
    </div>
  );
}
