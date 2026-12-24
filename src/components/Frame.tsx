import { useEffect, useId, useRef, useSyncExternalStore, type ReactNode } from "react";
import { cn } from "../cn";
import { Breadcrumbs, type Crumb } from "./Navigation";

// The frame around every page of an app with many areas: a top bar (brand, sidebar button, the
// way back, then the app's own tools) and a sidebar of areas that can be a column of names, a
// row of icons or away. The page fills the middle.

const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent";

const areaIcons = {
  approvals: "M9 12l2 2 4-5M5 4h14v16H5z",
  services: "M4 5h16v6H4zM4 13h16v6H4zM8 8h.01M8 16h.01",
  releases: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.500M12 12v9M12 12L4 7.500",
  repositories: "M6 4v12M18 8a6 6 0 0 1-6 6H6M4 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0M16 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
  health: "M3 12h4l3-7 4 14 3-7h4",
  maintenance: "M14 6a4 4 0 0 0 5 5l-8 8a2.500 2.500 0 0 1-4-4l8-8a4 4 0 0 1-1-1z",
  access: "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M3 20a5 5 0 0 1 10 0M16 11a3 3 0 1 0 0-6M17 15a5 5 0 0 1 4 5",
  workspace: "M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z",
};
export type AreaIconName = keyof typeof areaIcons;

/** A line icon in the current colour, for something its neighbour already names. */
export function LineIcon({ d, className }: { d: string; className?: string }) {
  return (
    <svg
      className={cn("size-[22px] shrink-0", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

export type FrameArea = {
  key: string;
  label: string;
  /** From the app's own list of areas, never what a person typed: it goes into a link as it is. */
  href: string;
  icon: AreaIconName;
  current?: boolean;
  /** How many things there need a person; none shown for 0. */
  attention?: number;
};

export type SidebarMode = "full" | "icons" | "hidden";

export type FrameText = {
  /** The sidebar button's name, by what pressing it shows next. */
  show: Record<SidebarMode, string>;
  areas: string;
  attention: (n: number) => string;
  skip: string;
};

const english: FrameText = {
  show: { full: "Show the sidebar", icons: "Show only the sidebar's icons", hidden: "Hide the sidebar" },
  areas: "Areas",
  attention: (n) => `${n} need${n === 1 ? "s" : ""} attention`,
  skip: "Skip to the page",
};

/** What the sidebar button shows next: names, icons, nothing, and round again. A phone has no
 *  room for icons beside a page, so there it only opens and closes. */
export function nextSidebar(mode: SidebarMode, phone: boolean): SidebarMode {
  if (phone) return mode === "full" ? "hidden" : "full";
  return mode === "full" ? "icons" : mode === "icons" ? "hidden" : "full";
}

const phoneQuery = () => window.matchMedia?.("(max-width: 639px)");
const watchPhone = (changed: () => void) => {
  const query = phoneQuery();
  query?.addEventListener("change", changed);
  return () => query?.removeEventListener("change", changed);
};

/** Whether the window is as narrow as a phone's, as it is now: a narrowed laptop window counts. */
const useOnPhone = () =>
  useSyncExternalStore(
    watchPhone,
    () => phoneQuery()?.matches ?? false,
    () => false,
  );

/** An app's frame. The page (or the person) decides `sidebar`; the button asks for the next one
 *  through `onSidebar`. On a phone the full sidebar opens over the page, and Escape or a press
 *  beside it closes it. */
export function ConsoleFrame({
  brand,
  crumbs,
  areas,
  sidebar,
  onSidebar,
  tools,
  children,
  text = english,
}: {
  /** The mark top left, a link to the landing page; `label` is its name. */
  brand: { href: string; label: string; mark: ReactNode };
  crumbs: Crumb[];
  areas: FrameArea[];
  sidebar: SidebarMode;
  onSidebar: (mode: SidebarMode) => void;
  /** The top bar's right side: action search, bell, account menu. */
  tools?: ReactNode;
  children: ReactNode;
  text?: FrameText;
}) {
  const phone = useOnPhone();
  const next = nextSidebar(sidebar, phone);
  const over = phone && sidebar === "full";
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!over) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return; // a dialog over it took the key
      onSidebar("hidden");
      button.current!.focus();
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [over, onSidebar]);
  return (
    <div className="flex min-h-screen flex-col bg-ground text-ink">
      <a
        href="#page"
        className={cn("sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-surface focus:p-3", focus)}
      >
        {text.skip}
      </a>
      <header className="sticky top-0 z-30 flex min-h-16 flex-wrap items-center gap-x-3 gap-y-1 border-b border-rule bg-surface px-3 py-2 sm:px-4">
        <a
          href={brand.href}
          aria-label={brand.label}
          title={brand.label}
          className={cn("inline-flex size-11 items-center justify-center rounded-control", focus)}
        >
          {brand.mark}
        </a>
        <button
          ref={button}
          type="button"
          aria-label={text.show[next]}
          aria-expanded={phone ? over : undefined}
          title={text.show[next]}
          onClick={() => onSidebar(next)}
          className={cn(
            "inline-flex size-11 cursor-pointer items-center justify-center rounded-control border-0 bg-transparent text-ink hover:bg-sunken",
            focus,
          )}
        >
          <LineIcon d="M4 4h16v16H4zM9 4v16" />
        </button>
        <div className="min-w-0 flex-1 max-sm:order-last max-sm:h-8 max-sm:basis-full max-sm:px-3">
          <Breadcrumbs items={crumbs} size="bar" />
        </div>
        {tools && <div className="ml-auto flex items-center gap-1 sm:gap-3">{tools}</div>}
      </header>
      <div className="flex flex-1">
        {sidebar !== "hidden" && (
          <>
            {sidebar === "full" && (
              <div
                className="fixed inset-0 z-10 bg-ink/40 sm:hidden"
                data-testid="sidebar-backdrop"
                onClick={() => onSidebar("hidden")}
              />
            )}
            <nav
              aria-label={text.areas}
              className={cn(
                "shrink-0 border-r border-rule bg-surface",
                sidebar === "full"
                  ? "w-58 max-sm:fixed max-sm:top-24 max-sm:bottom-0 max-sm:left-0 max-sm:z-20 max-sm:overflow-y-auto"
                  : "w-16 max-sm:hidden",
              )}
            >
              <ul className="sticky top-16 m-0 flex list-none flex-col gap-1 p-2.5 max-sm:static">
                {areas.map((a) => (
                  <li key={a.key}>
                    <AreaLink area={a} icons={sidebar === "icons"} attention={text.attention} />
                  </li>
                ))}
              </ul>
            </nav>
          </>
        )}
        <main id="page" tabIndex={-1} className="min-w-0 flex-1 px-4 py-8 outline-none sm:px-10">
          <div className="mx-auto flex max-w-[1080px] flex-col gap-8">{children}</div>
        </main>
      </div>
    </div>
  );
}

function AreaLink({ area, icons, attention }: { area: FrameArea; icons: boolean; attention: FrameText["attention"] }) {
  const n = area.attention ?? 0;
  const name = n > 0 ? `${area.label}, ${attention(n)}` : area.label;
  return (
    <a
      href={area.href}
      aria-label={name}
      title={icons ? name : undefined}
      aria-current={area.current ? "page" : undefined}
      className={cn(
        "relative flex min-h-control items-center gap-3 rounded-control px-3 text-ink no-underline hover:bg-sunken",
        icons && "justify-center px-0",
        area.current && "bg-accent-soft font-bold",
        focus,
      )}
    >
      <LineIcon d={areaIcons[area.icon]} className="text-primary" />
      {!icons && <span className="flex-1">{area.label}</span>}
      {n > 0 &&
        (icons ? (
          <span className="absolute top-1.5 right-1.5 size-2.5 rounded-full bg-bad" aria-hidden="true" />
        ) : (
          <span className="min-w-6 rounded-full bg-bad-soft px-2 text-center text-sm font-bold text-bad">{n}</span>
        ))}
    </a>
  );
}

/** A round button in the top bar with a panel under it. Closed by Escape (the focus goes back to
 *  the button), a press outside, or following a link inside. */
export function BarPanel({
  label,
  trigger,
  open,
  onOpen,
  children,
}: {
  label: string;
  trigger: ReactNode;
  open: boolean;
  onOpen: (open: boolean) => void;
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => {
      if (!box.current!.contains(e.target as Node)) onOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open, onOpen]);
  return (
    <div
      ref={box}
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          onOpen(false);
          button.current!.focus();
        }
      }}
    >
      <button
        ref={button}
        id={id}
        type="button"
        aria-label={label}
        title={label}
        aria-expanded={open}
        onClick={() => onOpen(!open)}
        className={cn(
          "relative inline-flex size-11 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-ink hover:bg-sunken",
          focus,
        )}
      >
        {trigger}
      </button>
      {open && (
        <div
          role="region"
          aria-labelledby={id}
          onClick={(e) => {
            if ((e.target as Element).closest("a[href]")) onOpen(false);
          }}
          className="absolute top-full right-0 z-40 mt-2 flex max-h-[80vh] w-80 max-w-[calc(100vw-1.5rem)] flex-col gap-2 overflow-y-auto rounded-panel border border-rule bg-surface p-4 shadow-lg max-sm:fixed max-sm:top-16 max-sm:right-3"
        >
          {children}
        </div>
      )}
    </div>
  );
}

/** Who is signed in and what they can do for the whole app: their roles, then `children` (links
 *  or buttons, e.g. Sign out). */
export function AccountMenu({
  name,
  detail,
  roles = [],
  open,
  onOpen,
  children,
  text = { label: "Account", roles: "Your roles" },
}: {
  name: string;
  detail?: ReactNode;
  roles?: string[];
  open: boolean;
  onOpen: (open: boolean) => void;
  children?: ReactNode;
  text?: { label: string; roles: string };
}) {
  return (
    <BarPanel
      label={text.label}
      open={open}
      onOpen={onOpen}
      trigger={
        <span className="inline-flex size-10 items-center justify-center rounded-full bg-primary font-bold text-on-primary">
          {(name.trim()[0] ?? "?").toUpperCase()}
        </span>
      }
    >
      <strong className="break-words">{name}</strong>
      {detail && <span className="text-sm break-words text-muted">{detail}</span>}
      {roles.length > 0 && (
        <p className="m-0 text-sm">
          <span className="text-muted">{text.roles}: </span>
          {roles.join(", ")}
        </p>
      )}
      {children && <div className="flex flex-col gap-1 border-t border-rule pt-2">{children}</div>}
    </BarPanel>
  );
}

const MOON = "M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z";
const SUN =
  "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4";

export type DarkModeText = { name: string; toLight: string; toDark: string };

/** Light or dark, as a round top-bar button that shows what pressing it gives: the sun or the moon.
 *  The app says which it is and keeps what the person chose. */
export function DarkModeSwitch({
  dark,
  onToggle,
  text = { name: "Dark mode", toLight: "Switch to light", toDark: "Switch to dark" },
}: {
  dark: boolean;
  onToggle: () => void;
  text?: DarkModeText;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={text.name}
      title={dark ? text.toLight : text.toDark}
      onClick={onToggle}
      className={cn(
        "inline-flex size-11 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-ink hover:bg-sunken",
        focus,
      )}
    >
      <LineIcon d={dark ? SUN : MOON} />
    </button>
  );
}
