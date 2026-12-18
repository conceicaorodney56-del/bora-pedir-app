import { useId, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Input({
  label,
  hint,
  error,
  id,
  className,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;

  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-[var(--text-primary)]"
        >
          {label}
          {props.required ? (
            <span className="ml-1 text-[var(--brand-primary)]" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
      ) : null}

      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? messageId : undefined}
        className={cn(
          "h-11 w-full rounded-[var(--radius-md)] border bg-[var(--bg-surface-subtle)] px-3.5 text-sm text-[var(--text-primary)]",
          "placeholder:text-[var(--text-muted)] transition-colors",
          error
            ? "border-[var(--status-danger)]"
            : "border-[var(--border-default)] hover:border-[var(--border-strong)]",
          "disabled:opacity-60 disabled:cursor-not-allowed",
          className,
        )}
        {...props}
      />

      {error ? (
        <p id={messageId} role="alert" className="text-xs text-[var(--status-danger)]">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="text-xs text-[var(--text-muted)]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
