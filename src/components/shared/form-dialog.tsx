"use client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/**
 * Dialog + <form> + Cancel/Submit footer.
 * `formClassName` defaults to the stacked layout; pass e.g. "mt-4 grid gap-4 sm:grid-cols-2" for a grid form.
 */
export function FormDialog({
  open, onOpenChange, title, description, onSubmit, submitLabel, pendingLabel, cancelLabel = "Cancel", pending, submitVariant, formClassName, footerClassName, children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  onSubmit: React.FormEventHandler<HTMLFormElement>;
  submitLabel: React.ReactNode;
  pendingLabel?: React.ReactNode;
  cancelLabel?: React.ReactNode;
  pending?: boolean;
  submitVariant?: "default" | "destructive";
  formClassName?: string;
  footerClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>{title}</DialogTitle>
        {description && <DialogDescription>{description}</DialogDescription>}
        <form onSubmit={onSubmit} noValidate className={cn("mt-4 space-y-4", formClassName)}>
          {children}
          <div className={cn("flex justify-end gap-3", footerClassName)}>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{cancelLabel}</Button>
            <Button type="submit" variant={submitVariant} loading={pending} loadingText={pendingLabel}>{submitLabel}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
