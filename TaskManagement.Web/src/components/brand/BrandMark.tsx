import { cn } from "../../lib/utils";

export function BrandMark({ className, size = "md" }: { className?: string; size?: "sm" | "md" | "lg" }) {
  const box = size === "sm" ? "size-8" : size === "lg" ? "size-12" : "size-10";
  const icon = size === "sm" ? "size-4" : size === "lg" ? "size-6" : "size-5";

  return (
    <span className={cn("relative grid shrink-0 place-items-center", box, className)} aria-hidden>
      <span className="absolute inset-0 rounded-2xl bg-brand/30 blur-md" />
      <span className="relative grid size-full place-items-center rounded-2xl border border-white/15 bg-gradient-to-br from-brand-bright to-brand-deep text-white shadow-glow">
        <svg viewBox="0 0 32 32" className={icon} fill="none">
          <circle cx="16" cy="16" r="9.5" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="16" cy="6.5" r="2" fill="currentColor" />
          <circle cx="24.2" cy="21" r="1.5" fill="currentColor" opacity="0.75" />
          <path d="M16 16 L16 6.5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </span>
    </span>
  );
}
