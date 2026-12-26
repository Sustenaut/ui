import { useEffect, useState, type ReactNode } from "react";
import { cn } from "../cn";
import { Callout } from "./basics";

// What a person waits for: work in progress, and something paused until a time.

/** Work in progress of unknown length, beside the words that say what it is. */
export function Spinner({ label = "In progress", className }: { label?: string; className?: string }) {
  return (
    <span
      role="progressbar"
      aria-label={label}
      className={cn(
        "inline-block size-4 shrink-0 animate-spin rounded-full border-2 border-rule border-t-primary motion-reduce:[animation-duration:4s]",
        className,
      )}
    />
  );
}

export type PauseText = {
  /** The end, as the sentence names it: `time` is the reader's own clock, with the day when it is another. */
  end: (time: string) => string;
  /** In place of the end when `until` is no time. */
  unknown: string;
  left: (clock: string) => string;
  past: (clock: string) => string;
};

const english: PauseText = {
  end: (time) => `${time} (your time)`,
  unknown: "it ends",
  left: (clock) => `${clock} left`,
  past: (clock) => `${clock} past its end`,
};

/** When a pause ends, for a sentence: "13:45 (your time)", or "26 Dec, 13:45 (your time)" on another
 *  day than `now`. The same words as `PausedNotice`, for a button's `why`. */
export function pauseEnd(until: string, text: Partial<PauseText> = {}, now = new Date()): string {
  const { end, unknown } = { ...english, ...text };
  const at = new Date(until);
  if (Number.isNaN(at.getTime())) return unknown;
  const other = at.toDateString() !== now.toDateString();
  return end(
    at.toLocaleString([], {
      ...(other && { day: "numeric", month: "short" }),
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }),
  );
}

/** "4:05", or "1:02:09" from an hour on. */
function clock(ms: number): string {
  const seconds = Math.round(Math.abs(ms) / 1000);
  const two = (n: number) => String(n).padStart(2, "0");
  const [h, m, s] = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  return h ? `${h}:${two(m)}:${two(s)}` : `${m}:${two(s)}`;
}

/** Says that something is paused and until when, and counts down to it. The page gives the sentence:
 *  `say` gets the end in words. A pause that runs over is still a pause: it counts on past its end. */
export function PausedNotice({
  until,
  say,
  text,
}: {
  /** ISO 8601. */
  until: string;
  say: (end: string) => ReactNode;
  text?: Partial<PauseText>;
}) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const { left, past } = { ...english, ...text };
  const ms = Date.parse(until) - now;
  return (
    <Callout tone="warning">
      {say(pauseEnd(until, text, new Date(now)))}
      {!Number.isNaN(ms) && (
        // Not read out: the notice is an alert, which would then speak every second.
        <span aria-hidden="true" className="ml-2 font-semibold whitespace-nowrap tabular-nums">
          {ms >= 0 ? left(clock(ms)) : past(clock(ms))}
        </span>
      )}
    </Callout>
  );
}
