import { useId, type ReactNode } from "react";
import { WarningIcon } from "./Icons";

/** One risky thing a person can do, as a block of its own, usually under a "Danger zone" tab: a
 *  title with the warning icon, a line on what it does, then the control that does it
 *  (`ConfirmByName`, or a button that opens a `ConfirmDialog`). `unavailable` takes the control's
 *  place when it can't be done now, and says why. */
export function DangerAction({
  title,
  help,
  unavailable,
  children,
}: {
  title: ReactNode;
  help?: ReactNode;
  unavailable?: ReactNode;
  children?: ReactNode;
}) {
  const id = useId();
  return (
    // A ConfirmByName in it leaves its own frame out: one box is enough.
    <section
      aria-labelledby={id}
      className="flex min-w-0 flex-col gap-3 rounded-panel border border-warn bg-surface px-5 py-4 [&>details]:m-0 [&>details]:border-0 [&>details]:p-0"
    >
      <h3 id={id} className="m-0 flex items-center gap-2 text-base font-bold">
        <WarningIcon />
        {title}
      </h3>
      {help && <p className="m-0 max-w-[65ch] text-sm text-muted">{help}</p>}
      {unavailable ? <p className="m-0 text-sm font-semibold text-muted">{unavailable}</p> : children}
    </section>
  );
}
