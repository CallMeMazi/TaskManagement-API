import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export function Section({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("panel overflow-hidden", className)}>
      <header className="flex items-start justify-between gap-3 px-5 pt-5 pb-1">
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold tracking-tight text-ink">{title}</h2>
          {description ? <p className="mt-1 text-[12px] leading-5 text-faint">{description}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </header>
      <div className={cn("p-5 pt-4", bodyClassName)}>{children}</div>
    </section>
  );
}
