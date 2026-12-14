import type { ReactNode } from "react";
import { cn } from "../cn";

export type DotRow = {
  key: string;
  /** The row's name, e.g. an email address; it is the row's link. */
  name: string;
  detail?: ReactNode;
  /** Tags after the name, e.g. a role badge. */
  tags?: ReactNode;
  /** Where the row leads: clicking anywhere on it opens this. */
  href: string;
  /** The columns the row has a dot in. */
  dots: string[];
  /** The columns the row has another way (e.g. a controller, who has every set's permissions without
   *  being in the set): a hollow ring, so a dot always means "is in it". */
  rings?: string[];
};

/** Who is in which group, at a glance: one row each, one narrow column per group, a dot where the
 *  row is in it, a ring where it has the group another way. Column names lean at 45 degrees, which
 *  keeps the columns narrow and reads more easily than names on end; the full name (`title`) on hover. A whole row is
 *  its link, and a pencil shows at its end on hover or focus. Changing happens on the row's page. */
export function DotMatrix({
  columns,
  rows,
  caption,
  rowHeader = "Person",
  empty = "Nobody matches.",
  inLabel = (column) => `in ${column}`,
  ringLabel = (column) => `has ${column} another way`,
  editLabel = "Edit",
}: {
  columns: { key: string; header: string; title?: string }[];
  rows: DotRow[];
  caption?: string;
  rowHeader?: ReactNode;
  /** Said instead of the table when there are no rows. */
  empty?: ReactNode;
  /** A dot's words for a screen reader; "in {column}" by default. */
  inLabel?: (column: string) => string;
  /** A ring's words for a screen reader; "has {column} another way" by default. */
  ringLabel?: (column: string) => string;
  /** The pencil's hint, shown beside it. */
  editLabel?: string;
}) {
  if (rows.length === 0) return <p className="m-0 text-muted">{empty}</p>;
  return (
    <div className="overflow-x-auto rounded-panel border border-rule bg-surface">
      <table className="m-0 w-full border-collapse text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="bg-sunken">
            <th scope="col" className="px-3 py-2 text-left align-bottom font-bold">
              {rowHeader}
            </th>
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                title={c.title ?? c.header}
                className="relative h-30 w-7 min-w-7 p-0 align-bottom text-xs font-semibold"
              >
                <span className="absolute bottom-2 left-1/2 block max-w-36 origin-bottom-left -rotate-45 overflow-hidden text-left text-ellipsis whitespace-nowrap">
                  {c.header}
                </span>
              </th>
            ))}
            <th scope="col" className="w-24 min-w-24">
              <span className="sr-only">{editLabel}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const inside = new Set(r.dots);
            const other = new Set(r.rings ?? []);
            return (
              <tr key={r.key} className="group relative border-t border-rule focus-within:bg-sunken hover:bg-sunken">
                <th scope="row" className="px-3 py-1 text-left font-normal">
                  <span className="flex flex-wrap items-center gap-2">
                    <a
                      href={r.href}
                      className={cn(
                        "font-semibold text-ink no-underline after:absolute after:inset-0 after:content-['']",
                        "focus-visible:outline-none",
                      )}
                    >
                      {r.name}
                    </a>
                    {r.tags}
                  </span>
                  {r.detail && <span className="block text-xs text-muted">{r.detail}</span>}
                </th>
                {columns.map((c) => (
                  <td key={c.key} className="px-0.5 py-1 text-center">
                    {inside.has(c.key) ? (
                      <span
                        role="img"
                        aria-label={inLabel(c.header)}
                        className="inline-block size-2.5 rounded-full bg-primary"
                      />
                    ) : (
                      other.has(c.key) && (
                        <span
                          role="img"
                          aria-label={ringLabel(c.header)}
                          data-ring=""
                          className="inline-block size-2.5 rounded-full border-2 border-primary"
                        />
                      )
                    )}
                  </td>
                ))}
                <td className="px-2 py-1 text-right">
                  <svg
                    className="inline size-4 text-muted opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M4 20h4L19 9l-4-4L4 16v4M13.5 6.5l4 4" />
                  </svg>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
