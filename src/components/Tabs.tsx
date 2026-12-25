import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "../cn";
import { Spinner } from "./Waiting";

/** One tab. A `disabled` tab shows but can't be opened; `tip` says why, on hover and to a screen reader.
 *  `icon` goes before the label (e.g. WarningIcon on a tab of risky actions), so the same kind of tab
 *  looks the same across the app; it is decoration: the label names the tab. */
export type Tab = {
  id: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
  tip?: string;
  icon?: ReactNode;
  /** What the tab shows is being read: a small spinner after the label. Give it as false otherwise, so
   *  that its place is kept and no tab moves. It is for the eye alone: the content says it in words. */
  busy?: boolean;
};

/** Content in tabs: one panel at a time, picked from a row of tabs, drawn as tabs (a line under the
 *  row, the open tab underlined), not as buttons. The arrow keys, Home and End move between
 *  tabs, skipping disabled ones. The page keeps which tab is open (`value`) and hears of a change
 *  (`onChange`). A tab's content is drawn only while it is open, so a page can load it then,
 *  and drawn afresh each time: what should outlast a look at another tab, such as a draft, the page keeps. */
export function Tabs({
  label,
  tabs,
  value,
  onChange,
}: {
  /** What the tabs are about, for a screen reader. */
  label?: string;
  tabs: Tab[];
  value: string;
  onChange: (id: string) => void;
}) {
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = Math.max(
    0,
    tabs.findIndex((t) => t.id === value),
  );
  const enabled = tabs.map((t, i) => (t.disabled ? -1 : i)).filter((i) => i >= 0);
  const move = (e: KeyboardEvent) => {
    const at = enabled.indexOf(current);
    const last = enabled.length - 1;
    const targets: Record<string, number | undefined> = {
      ArrowRight: enabled[at === last ? 0 : at + 1],
      ArrowLeft: enabled[at <= 0 ? last : at - 1],
      Home: enabled[0],
      End: enabled[last],
    };
    const next = Object.hasOwn(targets, e.key) ? targets[e.key] : undefined;
    if (next === undefined) return;
    e.preventDefault();
    onChange(tabs[next].id);
    refs.current[next]?.focus();
  };
  const open = tabs[current];
  return (
    <div className="flex flex-col gap-4">
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={move}
        className="flex gap-1 overflow-x-auto overflow-y-hidden border-b border-rule"
      >
        {tabs.map((t, i) => {
          const selected = i === current;
          return (
            <button
              key={t.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${i}`}
              aria-selected={selected}
              aria-controls={`${id}-panel`}
              aria-disabled={t.disabled || undefined}
              title={t.tip}
              tabIndex={selected ? 0 : -1}
              onClick={() => {
                if (!t.disabled) onChange(t.id);
              }}
              className={cn(
                "relative inline-flex min-h-control cursor-pointer items-center gap-2 rounded-none border-0 border-b-3 bg-transparent px-3.5 font-bold whitespace-nowrap",
                t.busy !== undefined && "pr-7",
                selected ? "border-primary text-ink" : "border-transparent text-muted",
                t.disabled ? "cursor-not-allowed opacity-55" : !selected && "hover:text-ink",
                "focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-accent",
              )}
            >
              {t.icon && (
                <span aria-hidden="true" className="inline-flex">
                  {t.icon}
                </span>
              )}
              {t.label}
              {t.tip && <span className="sr-only">: {t.tip}</span>}
              {t.busy && (
                <span aria-hidden="true" data-busy="" className="absolute right-2 inline-flex">
                  <Spinner className="size-3" />
                </span>
              )}
            </button>
          );
        })}
      </div>
      {open && (
        // Its own key: what a person filled in under one tab is never taken for another's.
        <div key={open.id} role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${current}`} tabIndex={0}>
          {open.content}
        </div>
      )}
    </div>
  );
}
