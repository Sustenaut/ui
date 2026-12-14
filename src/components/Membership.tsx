import type { ReactNode } from "react";
import { cn } from "../cn";
import { ExternalIcon } from "./basics";

const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent";

/** One row's place in one group. `pending` is a change waiting elsewhere (e.g. for review):
 *  "add" or "remove", with `href` where it waits. A `fixed` place can't be changed here; `tip`
 *  says why and is read out with the cell. */
export type MembershipCell = {
  member: boolean;
  pending?: "add" | "remove";
  href?: string;
  fixed?: boolean;
  tip?: string;
};

export type MembershipRow = {
  key: string;
  /** The row's name, e.g. a person; it names the cell buttons too. */
  name: string;
  /** A line under the name, e.g. an email address. */
  detail?: ReactNode;
  /** Tags after the name, e.g. a role badge or a pending change. */
  tags?: ReactNode;
  cells: Record<string, MembershipCell>;
  /** The row's actions in the last column, e.g. RowActions. */
  actions?: ReactNode;
};

export type MembershipText = {
  member: string;
  notMember: string;
  adding: string;
  removing: string;
};

const look = {
  member: "bg-accent-soft font-bold text-ink",
  notMember: "bg-transparent font-normal text-muted",
  adding: "border-dashed border-warn bg-warn-soft font-bold text-warn",
  removing: "border-dashed border-warn bg-warn-soft font-normal text-warn line-through",
};

function stateOf(cell: MembershipCell): keyof MembershipText {
  if (cell.pending === "add") return "adding";
  if (cell.pending === "remove") return "removing";
  return cell.member ? "member" : "notMember";
}

/** Who is in which group: one row each (e.g. a person), one column per group (e.g. a permission
 *  set). Each cell says member or not; a change waiting elsewhere shows dashed in the warn colour
 *  and links to where it waits. With `onToggle`, a cell that is neither fixed nor pending is a
 *  toggle button and tells the page what the person asked for; the page decides what happens.
 *  A row without a column's key is not a member and, with `onToggle`, gets a toggle: pass `fixed`
 *  for a column that doesn't apply to a row. Scrolls sideways on a phone instead of squeezing. */
export function MembershipMatrix({
  columns,
  rows,
  caption,
  rowHeader = "Person",
  actionsHeader = "Actions",
  onToggle,
  text = { member: "Member", notMember: "—", adding: "Adding", removing: "Removing" },
  cellLabel = (row, column) => `${row} in ${column}`,
  newTabLabel = "opens in a new tab",
}: {
  columns: { key: string; header: string; note?: ReactNode }[];
  rows: MembershipRow[];
  caption?: string;
  rowHeader?: ReactNode;
  /** The last column's header; shown only when a row has actions. */
  actionsHeader?: ReactNode;
  /** The person asked to make `row` a member of `column` (true) or to take it out (false). */
  onToggle?: (row: string, column: string, member: boolean) => void;
  /** The words for each state, for translation. */
  text?: MembershipText;
  /** A cell button's name, for translation; "{row} in {column}" by default. */
  cellLabel?: (row: string, column: string) => string;
  /** Said after a pending cell's link, which opens in a new tab. */
  newTabLabel?: string;
}) {
  const withActions = rows.some((r) => r.actions !== undefined);
  return (
    <div className="overflow-x-auto rounded-panel border border-rule bg-surface">
      <table className="w-full border-collapse text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="bg-sunken">
            <th scope="col" className="px-3.5 py-2.5 text-left font-bold">
              {rowHeader}
            </th>
            {columns.map((c) => (
              <th key={c.key} scope="col" className="px-3 py-2.5 text-center align-bottom font-bold whitespace-nowrap">
                {c.header}
                {c.note && <span className="block text-xs font-normal text-muted">{c.note}</span>}
              </th>
            ))}
            {withActions && (
              <th scope="col" className="px-3 py-2.5 text-right font-bold">
                {actionsHeader}
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className="border-t border-rule">
              <th scope="row" className="px-3.5 py-2 text-left font-normal">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-bold whitespace-nowrap">{r.name}</span>
                  {r.tags}
                </span>
                {r.detail && <span className="block text-xs text-muted">{r.detail}</span>}
              </th>
              {columns.map((c) => {
                const cell = r.cells[c.key] ?? { member: false };
                const state = stateOf(cell);
                const pill = cn(
                  "inline-flex min-h-control min-w-20 items-center justify-center rounded-full border border-transparent px-2.5 whitespace-nowrap",
                  look[state],
                );
                const words = text[state];
                const tip = cell.tip && <span className="sr-only">: {cell.tip}</span>;
                let content: ReactNode;
                if (cell.pending && cell.href) {
                  content = (
                    <a
                      href={cell.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${cellLabel(r.name, c.header)}: ${words} (${newTabLabel})`}
                      className={cn(pill, "no-underline", focus)}
                    >
                      {words}
                    </a>
                  );
                } else if (onToggle && !cell.fixed && !cell.pending) {
                  content = (
                    <button
                      type="button"
                      aria-pressed={cell.member}
                      aria-label={cellLabel(r.name, c.header)}
                      onClick={() => onToggle(r.key, c.key, !cell.member)}
                      className={cn(pill, "cursor-pointer hover:border-primary", focus)}
                    >
                      {words}
                    </button>
                  );
                } else {
                  content = (
                    <span className={cn(pill, cell.fixed && "opacity-75")}>
                      {words}
                      {tip}
                    </span>
                  );
                }
                return (
                  <td key={c.key} title={cell.tip} className="px-2 py-1.5 text-center">
                    {content}
                  </td>
                );
              })}
              {withActions && <td className="px-2 py-1.5 text-right">{r.actions}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A change waiting elsewhere, e.g. a pull request in review: a tag in the warn colour that
 *  links to it and opens in a new tab. */
export function PendingTag({
  href,
  children,
  newTabLabel = "opens in a new tab",
}: {
  href: string;
  children: ReactNode;
  newTabLabel?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-dashed border-warn bg-warn-soft px-2.5 py-0.5 text-sm text-warn no-underline hover:underline",
        focus,
      )}
    >
      <span className="size-2 rounded-full bg-warn" aria-hidden="true" />
      {children} <ExternalIcon label={newTabLabel} />
    </a>
  );
}
