import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, type LucideIcon } from "lucide-react";
import { fadeUp } from "../../lib/motion";
import { cn } from "../../lib/utils";
import { CountValue } from "./CountValue";

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = "text-brand-bright",
  iconClass = "border-brand/25 bg-brand/10",
  to,
  accent,
}: {
  icon: LucideIcon;
  label: string;
  value: number | ReactNode;
  hint?: ReactNode;
  tone?: string;
  iconClass?: string;
  to?: string;
  accent?: string;
}) {
  const content = (
    <>
      <span
        className={cn("pointer-events-none absolute inset-x-6 top-0 h-px opacity-80", accent ?? "bg-gradient-to-l from-transparent via-brand/50 to-transparent")}
        aria-hidden
      />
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
        <p className="mt-1.5 text-[28px] font-semibold leading-none tracking-tight text-ink tabular-nums">
          {typeof value === "number" ? <CountValue value={value} /> : value}
        </p>
        {hint ? <p className="mt-2 text-[11.5px] leading-5 text-muted">{hint}</p> : null}
      </div>
    </>
  );

  const classes = "group relative overflow-hidden panel panel-interactive block p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50";

  if (to) {
    return (
      <motion.div variants={fadeUp}>
        <Link to={to} className={classes}>
          {content}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div variants={fadeUp} className={classes}>
      {content}
    </motion.div>
  );
}
