import type { ReactNode } from "react";
import { cn, percent } from "../../lib/utils";

export function ProgressBar({
  value,
  tone = "bg-brand",
  className,
  label,
}: {
  value: number;
  tone?: string;
  className?: string;
  label?: string;
}) {
  const safeValue = percent(value);

  return (
    <div
      className={cn("h-2 w-full overflow-hidden rounded-full bg-line/80", className)}
      role="progressbar"
      aria-valuenow={safeValue}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className={cn("h-full rounded-full shadow-[0_0_12px_rgba(127,107,255,0.25)] transition-[width] duration-700 ease-out", tone)}
        style={{ width: `${safeValue}%` }}
      />
    </div>
  );
}

export function ProgressRing({
  value,
  size = 44,
  stroke = 4,
  className,
  tone = "stroke-brand",
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  className?: string;
  tone?: string;
  children?: ReactNode;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const safeValue = percent(value);
  const offset = circumference - (safeValue / 100) * circumference;

  return (
    <div className={cn("relative grid place-items-center", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-line-strong/60"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn("transition-[stroke-dashoffset] duration-700 ease-out", tone)}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-[10px] font-semibold text-ink">
        {children}
      </span>
    </div>
  );
}
