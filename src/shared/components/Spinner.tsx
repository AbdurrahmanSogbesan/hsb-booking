import { LoaderCircle } from "lucide-react";

export function Spinner({ label }: { label?: string }) {
  const icon = <LoaderCircle aria-hidden className="size-4 shrink-0 animate-spin" />;

  if (!label) return icon;

  return (
    <span role="status" className="inline-flex items-center gap-2 text-sm text-ink-muted">
      {icon}
      {label}
    </span>
  );
}
