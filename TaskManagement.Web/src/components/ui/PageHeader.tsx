import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { cn } from "../../lib/utils";

export interface Crumb {
  label: string;
  to?: string;
}

export function PageHeader({
  crumbs,
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  crumbs?: Crumb[];
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("flex flex-col gap-4 md:flex-row md:items-end md:justify-between", className)}>
      <div className="min-w-0">
        {crumbs?.length ? (
          <nav aria-label="مسیر صفحه" className="mb-3 flex items-center gap-1 overflow-x-auto text-[11px] text-faint">
            {crumbs.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`} className="inline-flex items-center gap-1 whitespace-nowrap">
                {index > 0 ? <ChevronLeft className="size-3 text-line-strong" aria-hidden /> : null}
                {crumb.to ? (
                  <Link to={crumb.to} className="transition hover:text-ink">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-muted">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        ) : null}

        {eyebrow ? (
          <p className="mb-1.5 text-[11px] font-medium tracking-wide text-brand-bright">{eyebrow}</p>
        ) : null}

        <h1 className="text-[26px] font-semibold leading-tight tracking-tight text-ink md:text-[30px]">
          {title}
        </h1>

        {description ? (
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-muted">{description}</p>
        ) : null}
      </div>

      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}
