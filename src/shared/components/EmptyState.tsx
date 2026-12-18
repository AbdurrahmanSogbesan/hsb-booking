import type { ReactNode } from "react";
import { cn } from "../utils/utils";

type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: ReactNode;
  tone?: "tint" | "neutral";
  action?: ReactNode;
  headingLevel?: "h1" | "h2" | "h3";
  className?: string;
};

export function EmptyState({
  title,
  description,
  icon,
  tone = "tint",
  action,
  headingLevel: Heading = "h2",
  className,
}: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center px-2 py-8 text-center", className)}>
      {icon && (
        <div
          aria-hidden
          className={cn(
            "mb-3.5 grid size-12 place-items-center rounded-control",
            tone === "tint" ? "bg-blush text-wine" : "bg-neutral-soft text-ink-muted",
          )}
        >
          {icon}
        </div>
      )}
      <Heading className="text-lg font-semibold tracking-[-0.01em]">{title}</Heading>
      {description && (
        <p className="mt-1.5 max-w-[34ch] text-sm leading-normal text-pretty text-ink-muted">{description}</p>
      )}
      {action && <div className="mt-4.5 flex flex-col items-center">{action}</div>}
    </div>
  );
}
