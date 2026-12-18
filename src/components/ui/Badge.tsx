import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "brand" | "accent" | "success" | "warning" | "danger";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral:
    "bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]",
  brand:
    "bg-[rgba(232,93,42,0.16)] text-[#ff9b75] border-[rgba(232,93,42,0.28)]",
  accent:
    "bg-[var(--brand-accent-soft)] text-[var(--brand-accent)] border-[rgba(245,166,35,0.28)]",
  success:
    "bg-[var(--status-success-soft)] text-[#5bd677] border-[rgba(46,160,67,0.3)]",
  warning:
    "bg-[var(--status-warning-soft)] text-[#f5c451] border-[rgba(227,160,8,0.3)]",
  danger:
    "bg-[var(--status-danger-soft)] text-[#ff8585] border-[rgba(224,82,82,0.3)]",
};

export function Badge({
  tone = "neutral",
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[var(--radius-full)] border px-2.5 py-0.5 text-xs font-semibold tracking-wide",
        TONE_CLASSES[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
