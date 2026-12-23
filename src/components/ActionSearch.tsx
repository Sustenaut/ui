import { useEffect, useId, useState, type KeyboardEvent } from "react";
import { cn } from "../cn";
import { LineIcon } from "./Frame";

const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent";

export type FoundAction = {
  id: string;
  title: string;
  /** The area it is in, shown beside it. */
  area: string;
  help?: string;
  /** Other words a person may look for, e.g. "tunnel" for an admin window. */
  words?: string[];
  /** From the app's own list of actions, never what a person typed: it is followed as it is. */
  href: string;
  /** Why this person may not use it, e.g. "Needs the role Operator": shown, not followed. */
  blocked?: string;
};

export type ActionSearchText = {
  open: string;
  placeholder: string;
  results: string;
  none: (typed: string) => string;
  close: string;
};

const english: ActionSearchText = {
  open: "Find an action",
  placeholder: "What do you want to do?",
  results: "Actions",
  none: (typed) => `No action matches "${typed}".`,
  close: "Close",
};

/** The actions whose title, area, help or words hold every word typed; a title's start first,
 *  then the rest of the titles, then the others, each in the order given. */
export function findActions(actions: FoundAction[], typed: string): FoundAction[] {
  const words = typed.toLowerCase().split(/\s+/).filter(Boolean);
  const rank = (a: FoundAction): number => {
    const title = a.title.toLowerCase();
    const all = [title, a.area, a.help ?? "", ...(a.words ?? [])].join(" ").toLowerCase();
    if (!words.every((w) => all.includes(w))) return -1;
    if (title.startsWith(words.join(" "))) return 0;
    return words.every((w) => title.includes(w)) ? 1 : 2;
  };
  return actions
    .map((a, i) => ({ a, i, r: rank(a) }))
    .filter((x) => x.r >= 0)
    .sort((x, y) => x.r - y.r || x.i - y.i)
    .map((x) => x.a);
}

/** The top bar's "Find an action" and the dialog it opens (also Ctrl+K, or Cmd+K): type what you
 *  want and go straight to it. Up and Down move, Enter goes, Escape closes. */
export function ActionSearch({
  actions,
  open,
  onOpen,
  onGo,
  shown = 8,
  text = english,
}: {
  actions: FoundAction[];
  open: boolean;
  onOpen: (open: boolean) => void;
  onGo: (action: FoundAction) => void;
  /** How many results show at once. */
  shown?: number;
  text?: ActionSearchText;
}) {
  useEffect(() => {
    const key = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpen(true);
      }
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [onOpen]);
  return (
    <>
      <button
        type="button"
        aria-label={text.open}
        aria-haspopup="dialog"
        onClick={() => onOpen(true)}
        className={cn(
          "inline-flex min-h-control cursor-pointer items-center gap-2.5 rounded-control border border-rule-strong bg-ground px-3.5 text-muted max-sm:border-transparent max-sm:bg-transparent max-sm:px-2.5",
          focus,
        )}
      >
        <LineIcon d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l5 5" className="size-[18px]" />
        <span className="max-sm:hidden">{text.open}</span>
        <kbd className="rounded border border-rule-strong px-1.5 text-xs max-md:hidden">Ctrl K</kbd>
      </button>
      {open && <SearchDialog {...{ actions, onOpen, onGo, shown, text }} />}
    </>
  );
}

function SearchDialog({
  actions,
  onOpen,
  onGo,
  shown,
  text,
}: {
  actions: FoundAction[];
  onOpen: (open: boolean) => void;
  onGo: (action: FoundAction) => void;
  shown: number;
  text: ActionSearchText;
}) {
  const id = useId();
  const [typed, setTyped] = useState("");
  const [at, setAt] = useState(0);
  const found = findActions(actions, typed).slice(0, shown);
  // The focus goes back to where it was once the dialog closes.
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    document.getElementById(`${id}-input`)!.focus();
    return () => before?.focus();
  }, [id]);
  const go = (action: FoundAction | undefined) => {
    if (!action || action.blocked) return;
    onOpen(false);
    onGo(action);
  };
  const keys = (e: KeyboardEvent) => {
    if (e.key === "Escape") onOpen(false);
    else if (e.key === "Enter") go(found[at]);
    else if (e.key === "ArrowDown") setAt(Math.min(at + 1, found.length - 1));
    else if (e.key === "ArrowUp") setAt(Math.max(at - 1, 0));
    else if (e.key !== "Tab") return;
    e.preventDefault(); // Tab too: the input is the dialog's one stop, the results are its list
  };
  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-ink/40 p-4 pt-[12vh]"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onOpen(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={text.open}
        onKeyDown={keys}
        className="flex max-h-[70vh] w-full max-w-xl flex-col gap-3 rounded-panel border border-rule bg-surface p-4 shadow-lg"
      >
        <div className="flex gap-2">
          <input
            id={`${id}-input`}
            role="combobox"
            aria-expanded="true"
            aria-controls={`${id}-list`}
            aria-activedescendant={found[at] ? `${id}-${at}` : undefined}
            aria-label={text.placeholder}
            autoComplete="off"
            placeholder={text.placeholder}
            value={typed}
            onChange={(e) => {
              setTyped(e.target.value);
              setAt(0);
            }}
            className="min-h-12 min-w-0 flex-1 rounded-control border border-rule-strong bg-surface px-3.5 text-lg"
          />
          <button
            type="button"
            tabIndex={-1}
            onClick={() => onOpen(false)}
            className="cursor-pointer rounded-control border border-rule-strong bg-surface px-3.5 font-bold"
          >
            {text.close}
          </button>
        </div>
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-label={text.results}
          className="m-0 flex list-none flex-col gap-1 overflow-y-auto p-0"
        >
          {found.map((a, i) => (
            <li
              key={a.id}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === at}
              aria-disabled={a.blocked ? true : undefined}
              onPointerMove={() => setAt(i)}
              onClick={() => go(a)}
              className={cn(
                "flex cursor-pointer flex-col rounded-control px-3 py-2.5",
                i === at && "bg-sunken",
                a.blocked && "cursor-default text-muted",
              )}
            >
              <span className="flex justify-between gap-3">
                <span className="font-bold">{a.title}</span>
                <span className="text-sm text-muted">{a.area}</span>
              </span>
              {(a.blocked || a.help) && <span className="text-sm text-muted">{a.blocked ?? a.help}</span>}
            </li>
          ))}
        </ul>
        {found.length === 0 && (
          <p role="status" className="m-0 text-muted">
            {text.none(typed)}
          </p>
        )}
      </div>
    </div>
  );
}
