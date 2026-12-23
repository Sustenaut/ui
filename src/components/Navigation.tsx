import type { ReactNode } from "react";
import { cn } from "../cn";

const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent";

export type Crumb = { label: ReactNode; href?: string };

/** A page's title as the way to it: each level a link back, the last one the page itself, drawn
 *  as its heading. `size="bar"` is for a top bar: small, on one line, and no heading (the page
 *  under it has its own). */
export function Breadcrumbs({
  items,
  label = "Breadcrumb",
  size = "heading",
}: {
  items: Crumb[];
  label?: string;
  size?: "heading" | "bar";
}) {
  const bar = size === "bar";
  const text = bar ? "text-base" : "text-lg";
  return (
    <nav aria-label={label}>
      <ol className={cn("m-0 flex list-none items-baseline gap-x-2 gap-y-1 p-0", !bar && "flex-wrap")}>
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} className={cn("flex items-baseline gap-2", bar && (last ? "min-w-0" : "shrink-0"))}>
              {last && bar ? (
                <span aria-current="page" className="truncate font-bold">
                  {c.label}
                </span>
              ) : last ? (
                <h1 aria-current="page" className="m-0 font-display text-2xl font-extrabold break-all">
                  {c.label}
                </h1>
              ) : (
                <>
                  {c.href ? (
                    <a href={c.href} className={cn(text, "text-link underline-offset-4 hover:underline", focus)}>
                      {c.label}
                    </a>
                  ) : (
                    <span className={cn(text, "text-muted")}>{c.label}</span>
                  )}
                  <span className={cn(text, "text-muted")} aria-hidden="true">
                    ›
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Pages of a long list: Previous, "Page N of M", Next. The page decides what a page shows. */
export function Pager({
  page,
  pages,
  onPage,
  label = "Pages",
  text = { previous: "Previous", next: "Next", of: (n: number, m: number) => `Page ${n} of ${m}` },
}: {
  /** The page shown, from 1. */
  page: number;
  pages: number;
  onPage: (page: number) => void;
  label?: string;
  text?: { previous: string; next: string; of: (page: number, pages: number) => string };
}) {
  const button = cn(
    "inline-flex min-h-control cursor-pointer items-center rounded-control border border-rule-strong bg-surface px-3.5 font-bold text-ink hover:enabled:border-primary disabled:cursor-default disabled:opacity-55",
    focus,
  );
  return (
    <nav aria-label={label} className="flex items-center gap-3">
      <button type="button" className={button} disabled={page <= 1} onClick={() => onPage(page - 1)}>
        {text.previous}
      </button>
      <span className="text-sm text-muted" aria-live="polite">
        {text.of(page, Math.max(pages, 1))}
      </span>
      <button type="button" className={button} disabled={page >= pages} onClick={() => onPage(page + 1)}>
        {text.next}
      </button>
    </nav>
  );
}
