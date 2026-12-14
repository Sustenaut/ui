import type { ReactNode } from "react";
import { cn } from "../cn";
import { inputClass } from "./Form";

/** A row of filters over a list: a search form whose controls line up at the shared control height.
 *  `testId` (default "filter-bar") lets a test, or a page that reuses the row, select it on its own. */
export function FilterBar({
  label,
  testId = "filter-bar",
  className,
  children,
}: {
  /** What the filters filter, for a screen reader ("Filter people"). */
  label: string;
  testId?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <form
      role="search"
      aria-label={label}
      data-testid={testId}
      className={cn("flex flex-wrap items-end gap-3", className)}
      onSubmit={(e) => e.preventDefault()}
    >
      {children}
    </form>
  );
}

/** A filter of many choices behind one button, as tall as the inputs beside it: the button says how
 *  many are chosen; each choice is a checkbox the page hears of through `onToggle`. */
export function FilterMenu({
  label,
  legend,
  options,
  chosen,
  onToggle,
}: {
  /** The button's words ("Sets"); the count chosen follows it. */
  label: string;
  /** What the choices mean, for a screen reader ("People in every set chosen"). */
  legend: string;
  options: string[];
  chosen: string[];
  onToggle: (option: string) => void;
}) {
  return (
    <details className="relative">
      <summary
        className={cn(
          inputClass,
          "flex h-control w-auto cursor-pointer list-none items-center gap-2 bg-surface font-bold [&::-webkit-details-marker]:hidden",
        )}
      >
        {label}
        {chosen.length ? ` (${chosen.length})` : ""}
        <svg
          className="size-4 text-muted"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <fieldset className="absolute z-10 mt-1 flex max-h-72 flex-col gap-1 overflow-y-auto rounded-panel border border-rule bg-surface p-3 shadow-lg">
        <legend className="sr-only">{legend}</legend>
        {options.map((o) => (
          <label key={o} className="flex min-h-9 items-center gap-2 whitespace-nowrap">
            <input type="checkbox" checked={chosen.includes(o)} onChange={() => onToggle(o)} />
            {o}
          </label>
        ))}
      </fieldset>
    </details>
  );
}
