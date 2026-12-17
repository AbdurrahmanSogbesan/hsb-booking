import { LoaderCircle } from "lucide-react";
import { cn } from "../utils/utils";

type SpinnerProps = {
  label?: string;
  className?: string;
};

export function Spinner({ label, className }: SpinnerProps) {
  const icon = (
    <LoaderCircle aria-hidden className={cn("size-4 shrink-0 animate-spin", className)} />
  );

  if (!label) return icon;

  return (
    <span role="status" className="inline-flex items-center gap-2 text-sm text-ink-muted">
      {icon}
      {label}
    </span>
  );
}
