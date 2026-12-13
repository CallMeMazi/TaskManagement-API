import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AlertTriangle, X } from "lucide-react";
import { toast } from "sonner";
import { getErrorMessage } from "../../lib/api";
import { cn } from "../../lib/utils";
import { Button } from "./Button";
import { Field, Input } from "./Field";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({
  children,
  className,
  showClose = true,
}: {
  children: ReactNode;
  className?: string;
  showClose?: boolean;
}) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="dialog-overlay" />
      <DialogPrimitive.Content className={cn("dialog-content", className)}>
        {children}
        {showClose ? (
          <DialogPrimitive.Close
            className="absolute end-4 top-4 grid size-8 place-items-center rounded-lg text-faint transition hover:bg-raised hover:text-ink"
            aria-label="بستن"
          >
            <X className="size-4" />
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DialogHeader({
  title,
  description,
  eyebrow,
}: {
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: ReactNode;
}) {
  return (
    <div className="mb-5 space-y-1.5 pe-8">
      {eyebrow ? <p className="text-[11px] font-medium text-brand-bright">{eyebrow}</p> : null}
      <DialogPrimitive.Title className="text-[17px] font-semibold tracking-tight text-ink">
        {title}
      </DialogPrimitive.Title>
      {description ? (
        <DialogPrimitive.Description className="text-[12.5px] leading-6 text-muted">
          {description}
        </DialogPrimitive.Description>
      ) : null}
    </div>
  );
}

export function DialogFooter({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mt-6 flex flex-wrap items-center justify-end gap-2", className)}>{children}</div>;
}

export function Sheet({
  open,
  onOpenChange,
  children,
  title = "جزئیات",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  title?: string;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="dialog-overlay" />
        <DialogPrimitive.Content className="sheet-content">
          <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">پنل کناری</DialogPrimitive.Description>
          <DialogPrimitive.Close
            className="absolute end-4 top-4 z-20 grid size-8 place-items-center rounded-lg text-faint transition hover:bg-raised hover:text-ink"
            aria-label="بستن"
          >
            <X className="size-4" />
          </DialogPrimitive.Close>
          <div className="scroll-area min-h-0 flex-1 overflow-y-auto">{children}</div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  requirePassword?: boolean;
  passwordLabel?: string;
  loading?: boolean;
  onConfirm: (password: string) => void | Promise<void>;
  children?: ReactNode;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "تأیید",
  cancelLabel = "انصراف",
  destructive = false,
  requirePassword = false,
  passwordLabel = "رمز عبور شما",
  loading = false,
  onConfirm,
  children,
}: ConfirmDialogProps) {
  const passwordId = useId();
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) setPassword("");
  }, [open]);

  const busy = loading || submitting;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (requirePassword && !password) return;
    setSubmitting(true);
    try {
      await onConfirm(password);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl border",
              destructive
                ? "border-danger/25 bg-danger/10 text-danger"
                : "border-brand/25 bg-brand/10 text-brand-bright",
            )}
          >
            <AlertTriangle className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <DialogHeader title={title} description={description} />
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {children}
          {requirePassword ? (
            <Field label={passwordLabel} htmlFor={passwordId} required>
              <Input
                id={passwordId}
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                autoFocus
                required
              />
            </Field>
          ) : null}

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={busy}>
              {cancelLabel}
            </Button>
            <Button
              type="submit"
              variant={destructive ? "danger" : "primary"}
              loading={busy}
              disabled={requirePassword && !password}
            >
              {confirmLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
