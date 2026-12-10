import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "./basics";

/** A question that must be answered before going on: over the page, with what will happen in it,
 *  and two buttons. Escape and Cancel close it; only the confirm button goes on. The confirm
 *  button has the focus when it opens, and Tab keeps the focus inside it. While `busy`, both
 *  buttons are disabled. */
export function ConfirmDialog({
  open,
  title,
  children,
  confirm,
  cancel = "Cancel",
  busy,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: ReactNode;
  children?: ReactNode;
  /** The confirm button's words, e.g. "Confirm and apply". */
  confirm: string;
  cancel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const id = useId();
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open) go.current?.focus();
  }, [open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        onKeyDown={(e) => {
          if (e.key === "Escape" && !busy) {
            e.preventDefault();
            onCancel();
          }
          if (e.key === "Tab") {
            // Focus stays in the dialog: Tab from the last button goes to the first, Shift+Tab back.
            const all = [
              ...e.currentTarget.querySelectorAll<HTMLElement>(
                "button:not(:disabled), a[href], input, select, textarea",
              ),
            ];
            if (all.length === 0) return;
            const first = all[0];
            const last = all[all.length - 1];
            if (e.shiftKey ? document.activeElement === first : document.activeElement === last) {
              e.preventDefault();
              (e.shiftKey ? last : first).focus();
            }
          }
        }}
        className="flex max-h-full w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-panel border border-rule bg-surface px-6 py-5 shadow-lg"
      >
        <h2 id={`${id}-title`} className="m-0 font-display text-xl font-extrabold">
          {title}
        </h2>
        {children}
        <div className="flex flex-wrap justify-end gap-3">
          <Button disabled={busy} onClick={onCancel}>
            {cancel}
          </Button>
          <Button ref={go} variant="primary" disabled={busy} onClick={onConfirm}>
            {confirm}
          </Button>
        </div>
      </div>
    </div>
  );
}
