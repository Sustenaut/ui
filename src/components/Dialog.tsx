import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "./basics";
import { Spinner } from "./Waiting";

/** A question that must be answered before going on: over the page, with what will happen in it,
 *  and two buttons. Escape and Cancel close it; only the confirm button goes on. The confirm
 *  button has the focus when it opens, and Tab keeps the focus inside it. While `busy`, a spinner
 *  says so beside `doing`, and the buttons are disabled: all but Cancel, when it is `stoppable`. */
export function ConfirmDialog({
  open,
  title,
  children,
  confirm,
  cancel = "Cancel",
  busy,
  doing = "In progress",
  stoppable = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: ReactNode;
  children?: ReactNode;
  /** The confirm button's words, e.g. "Confirm and apply". */
  confirm: string;
  cancel?: string;
  /** What was confirmed is being done. */
  busy?: boolean;
  /** What is being done, in words beside the spinner while `busy`. */
  doing?: string;
  /** What is being done can still be stopped: Cancel and Escape work while `busy`. */
  stoppable?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const id = useId();
  const go = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // A disabled button loses the focus, and Escape with it. Not to Cancel: Enter may still be down.
    if (open) (busy ? panel : go).current?.focus();
  }, [open, busy]);
  if (!open) return null;
  const closes = !busy || stoppable;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
      <div
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-busy={Boolean(busy)}
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        onKeyDown={(e) => {
          if (e.key === "Escape" && closes) {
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
            if (all.length === 0) {
              e.preventDefault();
              return;
            }
            const first = all[0];
            const last = all[all.length - 1];
            const at = document.activeElement;
            if (e.shiftKey ? at === first || at === e.currentTarget : at === last) {
              e.preventDefault();
              (e.shiftKey ? last : first).focus();
            }
          }
        }}
        className="flex max-h-full w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-panel border border-rule bg-surface px-6 py-5 shadow-lg outline-none"
      >
        <h2 id={`${id}-title`} className="m-0 font-display text-xl font-extrabold">
          {title}
        </h2>
        {children}
        <p role="status" className="m-0 flex items-center gap-2 font-semibold empty:hidden">
          {busy && (
            <>
              <Spinner label={doing} />
              {doing}
            </>
          )}
        </p>
        <div className="flex flex-wrap justify-end gap-3">
          <Button disabled={!closes} onClick={onCancel}>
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
