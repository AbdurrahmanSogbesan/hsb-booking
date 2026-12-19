import type { ComponentProps } from "react";
import { cn } from "../utils/utils";
import { Spinner } from "./Spinner";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "md" | "lg";

type ButtonStyleOptions = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  pressable?: boolean;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-wine text-white hover:bg-wine-strong",
  secondary: "border border-line-strong bg-white text-ink hover:bg-blush",
  ghost: "text-wine hover:bg-blush",
};

const sizeClasses: Record<ButtonSize, string> = {
  md: "h-11 px-4 text-sm",
  lg: "h-12 px-6 text-base",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  fullWidth = false,
  pressable = false,
}: ButtonStyleOptions = {}) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-control font-semibold whitespace-nowrap",
    pressable ? "pressable" : "transition-colors",
    "disabled:cursor-not-allowed disabled:not-aria-busy:border-transparent disabled:not-aria-busy:bg-neutral-soft disabled:not-aria-busy:text-ink-muted",
    variantClasses[variant],
    sizeClasses[size],
    fullWidth && "w-full",
  );
}

type ButtonProps = ComponentProps<"button"> &
  ButtonStyleOptions & {
    isLoading?: boolean;
  };

export function Button({
  variant,
  size,
  fullWidth,
  pressable,
  isLoading = false,
  disabled,
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={cn(buttonStyles({ variant, size, fullWidth, pressable }), className)}
      {...props}
    >
      {isLoading && <Spinner />}
      {children}
    </button>
  );
}
