import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export function InlineAlert({
  tone = "danger",
  children,
}: {
  tone?: "danger" | "info" | "warning";
  children: ReactNode;
}) {
  return (
    <p
      role="alert"
      className={cn(
        "rounded-xl border px-3 py-2.5 text-[12.5px] leading-6",
        tone === "danger" && "border-danger/30 bg-danger/10 text-danger",
        tone === "warning" && "border-warning/30 bg-warning/10 text-warning",
        tone === "info" && "border-info/25 bg-info/10 text-info",
      )}
    >
      {children}
    </p>
  );
}
