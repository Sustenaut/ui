import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "../cn";
import { ExternalIcon } from "./basics";

const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent";
const newTab = { target: "_blank", rel: "noopener" };

/** A link that opens in a new tab, and says so with its icon: in a sentence, or with
 *  `variant="action"` standing by itself, e.g. "Details" beside a piece of work. The address is the
 *  app's own or from a service it trusts, never what a person typed: it goes into the link as it is. */
export function OutLink({
  variant = "text",
  newTabLabel,
  className,
  children,
  ...rest
}: ComponentProps<"a"> & {
  href: string;
  variant?: "text" | "action";
  /** The icon's name, for translation. */
  newTabLabel?: string;
}) {
  return (
    <a
      className={cn(
        "text-link",
        variant === "text" ? "underline underline-offset-4" : "inline-flex min-h-8 items-center font-semibold",
        focus,
        className,
      )}
      {...newTab}
      {...rest}
    >
      {children} <ExternalIcon label={newTabLabel} />
    </a>
  );
}

const card = "flex flex-wrap items-center gap-x-4 gap-y-1 rounded-panel border border-rule bg-surface px-5 py-4";

/** Something to go to or do, as a card pressed anywhere on it and outlined in the link's colour
 *  under the pointer. For a screen reader the link is its title, described by its note. Without an
 *  `href` it goes nowhere and nothing hovers: `needs` says what is missing, e.g. a role. */
export function LinkCard({
  title,
  note,
  href,
  newTab: opensNew,
  newTabLabel,
  needs,
}: {
  title: ReactNode;
  note?: ReactNode;
  /** From the app or a service it trusts, never what a person typed. */
  href?: string;
  /** Opens in a new tab, with the icon that says so. */
  newTab?: boolean;
  newTabLabel?: string;
  needs?: ReactNode;
}) {
  const id = useId();
  const words = (
    <span className="min-w-0 flex-[1_1_18rem]">
      <span id={`${id}-title`} className="block font-bold">
        {title}
      </span>
      {note && (
        <span id={`${id}-note`} className="block text-sm text-muted">
          {note}
        </span>
      )}
    </span>
  );
  if (!href)
    return (
      <div className={card}>
        {words}
        {needs && <span className="text-sm font-semibold text-muted">{needs}</span>}
      </div>
    );
  return (
    <a
      href={href}
      {...(opensNew ? newTab : {})}
      aria-labelledby={`${id}-title`}
      aria-describedby={note ? `${id}-note` : undefined}
      className={cn(card, "text-ink no-underline transition hover:border-link hover:ring-1 hover:ring-link", focus)}
    >
      {words}
      {opensNew && (
        <span className="text-link">
          <ExternalIcon label={newTabLabel} />
        </span>
      )}
    </a>
  );
}
