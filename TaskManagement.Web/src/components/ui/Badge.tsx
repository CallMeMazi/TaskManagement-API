import type { ReactNode } from "react";
import { avatarStyle, cn, initials as getInitials } from "../../lib/utils";

export function Badge({
  children,
  className,
  dot = false,
}: {
  children: ReactNode;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
        className,
      )}
    >
      {dot ? <span className="size-1.5 rounded-full bg-current" aria-hidden /> : null}
      {children}
    </span>
  );
}

export function Avatar({
  firstName,
  lastName,
  seed,
  size = "md",
  className,
  title,
}: {
  firstName: string;
  lastName: string;
  seed?: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
  title?: string;
}) {
  const sizeClass =
    size === "xs"
      ? "size-6 text-[9px]"
      : size === "sm"
        ? "size-8 text-[10px]"
        : size === "lg"
          ? "size-12 text-sm"
          : "size-10 text-xs";

  return (
    <span
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-full font-semibold tracking-wide ring-1 ring-white/10",
        sizeClass,
        className,
      )}
      style={avatarStyle(seed ?? `${firstName}${lastName}`)}
      title={title ?? `${firstName} ${lastName}`}
      aria-hidden="true"
    >
      {getInitials({ firstName, lastName })}
    </span>
  );
}

export function AvatarStack({
  people,
  max = 3,
  size = "xs",
}: {
  people: { userId: string; firstName: string; lastName: string }[];
  max?: number;
  size?: "xs" | "sm";
}) {
  const visible = people.slice(0, max);
  const rest = people.length - visible.length;

  return (
    <div className="flex items-center" aria-label={`${people.length} مسئول`}>
      {visible.map((person, index) => (
        <Avatar
          key={person.userId}
          firstName={person.firstName}
          lastName={person.lastName}
          seed={person.userId}
          size={size}
          className={index === 0 ? "" : "-ms-2 ring-2 ring-surface"}
        />
      ))}
      {rest > 0 ? (
        <span className="-ms-2 grid size-6 place-items-center rounded-full border border-line-strong bg-raised text-[9px] font-medium text-muted ring-2 ring-surface">
          +{rest}
        </span>
      ) : null}
    </div>
  );
}
