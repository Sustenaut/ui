import { useId, type ReactNode } from "react";
import { cn } from "../cn";

// Small icons that mean the same thing everywhere in the app, so a person learns them once: the
// warning triangle marks risky actions (a "Danger zone" tab, a button that removes); the help
// mark opens a short explanation on hover or focus.

/** A warning triangle, soft yellow (the theme's seed amber) unless `className` gives a colour. */
export function WarningIcon({ className, label }: { className?: string; label?: string }) {
  return (
    <svg
      className={cn("inline size-4 shrink-0 text-seed", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-icon="warning"
    >
      <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4M12 17h.01" />
    </svg>
  );
}

/** A help mark ("?" in a circle) whose text shows on hover or keyboard focus, and is the mark's
 *  description for a screen reader. `label` names what it helps with ("Help: Email address"). */
export function HelpTip({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  return (
    <span className="group relative inline-flex align-middle">
      <button
        type="button"
        aria-label={`Help: ${label}`}
        aria-describedby={id}
        className="inline-flex size-5 min-h-0 cursor-help items-center justify-center rounded-full border-0 bg-transparent p-0 text-muted hover:text-ink focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-accent"
      >
        <svg
          className="size-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" />
        </svg>
      </button>
      <span
        role="tooltip"
        id={id}
        className="invisible absolute top-full left-0 z-20 mt-1 w-64 rounded-control border border-rule bg-surface px-3 py-2 text-sm font-normal text-ink shadow-lg group-focus-within:visible group-hover:visible sm:left-1/2 sm:-translate-x-1/2"
      >
        {children}
      </span>
    </span>
  );
}
