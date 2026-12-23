import type { ReactNode } from "react";
import { cn } from "../cn";
import { Tag, type Tone } from "./basics";
import { BarPanel, LineIcon } from "./Frame";

// What needs a person, and what is running: drawn the same on a landing page, behind the bell
// and beside the button that started it, whatever service said so.

const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent";

export type OperationState = "asked" | "waiting" | "running" | "done" | "failed" | "stopped";
/** `name` tells the steps of one operation apart, so no two share it. */
export type OperationStep = { name: string; state: OperationState; at?: ReactNode; said?: ReactNode };
export type Operation = {
  id: string;
  title: ReactNode;
  state: OperationState;
  /** Where it is now, in words. */
  step?: ReactNode;
  steps?: OperationStep[];
  /** e.g. "Started by you 12 seconds ago; closes itself at 10:46". */
  detail?: ReactNode;
  /** Why it failed. */
  why?: ReactNode;
  /** From the app or a service it trusts, never what a person typed: it goes into a link as it is. */
  href?: string;
  /** What a person can do about it, e.g. Close, or Try again. */
  action?: ReactNode;
};

const stateTone: Record<OperationState, Tone> = {
  asked: "neutral",
  waiting: "neutral",
  running: "warning",
  done: "success",
  failed: "danger",
  stopped: "neutral",
};
const stateWords: Record<OperationState, string> = {
  asked: "asked",
  waiting: "waiting",
  running: "running",
  done: "done",
  failed: "failed",
  stopped: "stopped",
};
const marks: Partial<Record<OperationState, string>> = {
  done: "M6 12l4 4 8-9",
  failed: "M7 7l10 10M17 7L7 17",
  stopped: "M7 12h10",
};

/** One piece of work and how far it is: its state, the step it is at, and with `steps` each step
 *  with its time and what it said. A screen reader hears each new step as it comes. */
export function OperationStatus({
  operation: o,
  words = stateWords,
}: {
  operation: Operation;
  words?: Record<OperationState, string>;
}) {
  return (
    <article
      className="flex min-w-0 flex-col gap-3 rounded-panel border border-rule bg-surface px-5 py-4"
      data-state={o.state}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h3 className="m-0 text-base font-bold">
          {o.href ? (
            <a href={o.href} className={cn("text-ink underline-offset-4 hover:underline", focus)}>
              {o.title}
            </a>
          ) : (
            o.title
          )}
        </h3>
        <Tag tone={stateTone[o.state]}>{words[o.state]}</Tag>
      </div>
      {o.step && (
        <p role="status" className="m-0 break-words">
          {o.step}
        </p>
      )}
      {o.steps && o.steps.length > 0 && (
        <ol className="m-0 flex list-none flex-col gap-2 p-0">
          {o.steps.map((s) => (
            <li key={s.name} data-state={s.state} className="flex items-start gap-3">
              <StepMark state={s.state} />
              <span className="min-w-0 flex-1">
                <span className={cn(s.state === "running" && "font-bold", s.state === "waiting" && "text-muted")}>
                  {s.name}
                </span>
                <span className="sr-only">, {words[s.state]}</span>
                {s.said && <span className="block text-sm break-words text-muted">{s.said}</span>}
              </span>
              {s.at && <span className="text-sm text-muted tabular-nums">{s.at}</span>}
            </li>
          ))}
        </ol>
      )}
      {o.why && <p className="m-0 break-words text-bad">{o.why}</p>}
      {(o.detail || o.action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
          <span>{o.detail}</span>
          {o.action}
        </div>
      )}
    </article>
  );
}

function StepMark({ state }: { state: OperationState }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-rule-strong",
        state === "running" && "border-primary motion-safe:animate-pulse",
        state === "done" && "border-primary bg-primary text-on-primary",
        state === "failed" && "border-bad bg-bad text-on-primary",
      )}
    >
      {marks[state] && <LineIcon d={marks[state]} className="size-3.5" />}
    </span>
  );
}

export type AttentionItem = {
  id: string;
  /** What kind it is, in a word: "Approve", "Failed", "Signal". */
  tag: string;
  tone: Tone;
  title: ReactNode;
  why?: ReactNode;
  /** What settles it: a link to where it is done, from the app or a service it trusts (see
   *  `Operation.href`). */
  action: { label: string; href: string };
};

export type AttentionText = {
  none: string;
  /** Said for each source that did not answer. */
  unread: (source: string) => string;
};

const english: AttentionText = {
  none: "Nothing needs you.",
  unread: (source) => `${source} could not be read, so something there may need you.`,
};

/** What needs this person, each with the action that settles it. `unread` names the sources that
 *  did not answer: with one missing, an empty list never says that nothing needs you. */
export function AttentionList({
  items,
  unread = [],
  label = "Needs you",
  text = english,
}: {
  items: AttentionItem[];
  unread?: string[];
  label?: string;
  text?: AttentionText;
}) {
  return (
    <section aria-label={label} className="flex flex-col gap-3">
      <Unread unread={unread} text={text} />
      {items.length > 0 ? (
        <ul className="m-0 flex list-none flex-col divide-y divide-rule rounded-panel border border-rule bg-surface p-0">
          {items.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4">
              <span className="min-w-20 font-bold">
                <Tag tone={i.tone}>{i.tag}</Tag>
              </span>
              <span className="min-w-0 flex-[1_1_18rem]">
                <span className="block font-bold break-words">{i.title}</span>
                {i.why && <span className="block text-sm break-words text-muted">{i.why}</span>}
              </span>
              <a
                href={i.action.href}
                className={cn(
                  "inline-flex min-h-control items-center rounded-control bg-primary px-4 font-bold text-on-primary no-underline",
                  focus,
                )}
              >
                {i.action.label}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        unread.length === 0 && <p className="m-0 text-muted">{text.none}</p>
      )}
    </section>
  );
}

function Unread({ unread, text }: { unread: string[]; text: AttentionText }) {
  return unread.map((source) => (
    <p key={source} role="alert" className="m-0 rounded-control bg-warn-soft px-3.5 py-2.5">
      {text.unread(source)}
    </p>
  ));
}

/** The bell: how many things need this person, and under it those things and the work they can
 *  see running. */
export function AttentionBell({
  items,
  operations = [],
  unread = [],
  open,
  onOpen,
  text = english,
  label = (n) => (n === 0 ? "Notifications" : `Notifications, ${n} need${n === 1 ? "s" : ""} you`),
  words = stateWords,
}: {
  items: AttentionItem[];
  operations?: Operation[];
  unread?: string[];
  open: boolean;
  onOpen: (open: boolean) => void;
  text?: AttentionText;
  label?: (n: number) => string;
  words?: Record<OperationState, string>;
}) {
  const row = cn("flex flex-col rounded-control px-2.5 py-2 text-ink no-underline hover:bg-sunken", focus);
  return (
    <BarPanel
      label={label(items.length)}
      open={open}
      onOpen={onOpen}
      trigger={
        <>
          <LineIcon d="M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4" />
          {items.length > 0 && (
            <span
              aria-hidden="true"
              className="absolute top-0 right-0 min-w-5 rounded-full bg-bad px-1 text-center text-xs/5 font-bold text-on-primary"
            >
              {items.length}
            </span>
          )}
        </>
      }
    >
      <Unread unread={unread} text={text} />
      {items.map((i) => (
        <a key={i.id} href={i.action.href} className={row}>
          <span className="font-bold break-words">{i.title}</span>
          <span className="text-sm text-link">{i.action.label}</span>
        </a>
      ))}
      {items.length === 0 && unread.length === 0 && <p className="m-0 text-muted">{text.none}</p>}
      {operations.length > 0 && (
        <div className="flex flex-col gap-1 border-t border-rule pt-2">
          {operations.map((o) => (
            <a key={o.id} href={o.href} className={row}>
              <span className="flex items-center justify-between gap-2">
                <span className="font-bold break-words">{o.title}</span>
                <Tag tone={stateTone[o.state]}>{words[o.state]}</Tag>
              </span>
              {o.step && <span className="text-sm break-words text-muted">{o.step}</span>}
            </a>
          ))}
        </div>
      )}
    </BarPanel>
  );
}
