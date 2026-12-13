import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, type LucideIcon } from "lucide-react";
import { cn } from "../../lib/utils";

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = "text-brand-bright",
  iconClass = "border-brand/25 bg-brand/10",
  to,
}: {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: string;
  iconClass?: string;
  to?: string;
}) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span className={cn("grid size-10 place-items-center rounded-xl border", iconClass)}>
          <Icon className={cn("size-[18px]", tone)} aria-hidden />
        </span>
        {to ? (
          <ArrowLeft className="size-3.5 text-faint transition group-hover:text-brand-bright rtl:-scale-x-100" aria-hidden />
        ) : null}
      </div>
      <div className="mt-5">
        <p className="text-[11.5px] font-medium text-faint">{label}</p>
        <p className="mt-1 text-[26px] font-semibold leading-none tracking-tight text-ink tabular-nums">
          {value}
        </p>
        {hint ? <p className="mt-2 text-[11px] text-muted">{hint}</p> : null}
      </div>
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        className="group panel panel-interactive block p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
      >
        {content}
      </Link>
    );
  }

  return <div className="panel p-5">{content}</div>;
}
