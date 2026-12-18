import { useId, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
}

export function Select({
  label,
  hint,
  error,
  options,
  placeholder,
  id,
  className,
  ...props
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const messageId = `${selectId}-message`;

  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label
          htmlFor={selectId}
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

      <select
        id={selectId}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? messageId : undefined}
        className={cn(
          "h-11 w-full rounded-[var(--radius-md)] border bg-[var(--bg-surface-subtle)] px-3.5 text-sm text-[var(--text-primary)]",
          "transition-colors cursor-pointer",
          error
            ? "border-[var(--status-danger)]"
            : "border-[var(--border-default)] hover:border-[var(--border-strong)]",
          "disabled:opacity-60 disabled:cursor-not-allowed",
          className,
        )}
        {...props}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
          >
            {option.label}
          </option>
        ))}
      </select>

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
