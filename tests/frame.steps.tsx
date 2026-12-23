import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { useState, type ReactElement } from "react";
import { expect, vi } from "vitest";
import { Given, Then, When } from "quickpickle";
import {
  AccountMenu,
  ActionSearch,
  AttentionBell,
  AttentionList,
  Button,
  ConsoleFrame,
  findActions,
  OperationStatus,
  type AttentionItem,
  type FoundAction,
  type Operation,
  type SidebarMode,
} from "../src";

type World = {
  element?: ReactElement;
  narrow?: () => void;
  asked?: ReturnType<typeof vi.fn<(mode: SidebarMode) => void>>;
  gone?: ReturnType<typeof vi.fn<(action: FoundAction) => void>>;
  found?: string[];
};

const draw = (world: World) => {
  render(world.element!);
};
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

// The frame
const frame = (world: World, sidebar: string, device: string) => {
  const query = Object.assign(new EventTarget(), { matches: device === "phone" });
  window.matchMedia = (() => query) as unknown as typeof window.matchMedia;
  world.narrow = () => {
    query.matches = true;
    query.dispatchEvent(new Event("change"));
  };
  world.asked = vi.fn<(mode: SidebarMode) => void>();
  world.element = (
    <ConsoleFrame
      brand={{ href: "/", label: "Sustenaut, home", mark: <span>S</span> }}
      crumbs={[{ label: "Maintenance", href: "/maintenance" }, { label: "Admin windows" }]}
      areas={[
        { key: "approvals", label: "Approvals", href: "/approvals", icon: "approvals", attention: 1 },
        { key: "health", label: "Health", href: "/health", icon: "health", attention: 2 },
        { key: "maintenance", label: "Maintenance", href: "/maintenance", icon: "maintenance", current: true },
      ]}
      sidebar={sidebar as SidebarMode}
      onSidebar={world.asked}
      tools={<span>tools</span>}
    >
      <h1>Admin windows</h1>
    </ConsoleFrame>
  );
};

Given("a console frame on Maintenance's admin windows, its sidebar {string}", (world: World, sidebar: string) => {
  frame(world, sidebar, "laptop");
});

Given(
  "a console frame on Maintenance's admin windows, its sidebar {string}, on a {word}",
  (world: World, sidebar: string, device: string) => {
    frame(world, sidebar, device);
    draw(world);
  },
);

When("the person presses {string}", (_w: World, name: string) => {
  press(name);
});

When("the person presses the key {string}", (_w: World, key: string) => {
  fireEvent.keyDown(document.body, { key });
});

When("the window is made as narrow as a phone", (world: World) => {
  act(world.narrow!);
});

Then("the button {string} says its sidebar is {word}", (_w: World, name: string, how: string) => {
  const said = { open: "true", closed: "false", neither: null }[how];
  expect(screen.getByRole("button", { name }).getAttribute("aria-expanded")).toBe(said);
});

Then("the page is asked for nothing", (world: World) => {
  expect(world.asked).not.toHaveBeenCalled();
});

Then("the focus is on {string}", (_w: World, name: string) => {
  expect(document.activeElement).toBe(screen.getByRole("button", { name }));
});

When("the person presses beside the sidebar", () => {
  fireEvent.click(screen.getByTestId("sidebar-backdrop"));
});

Then("the mark links to {string} as {string}", (_w: World, href: string, name: string) => {
  expect(screen.getByRole("link", { name }).getAttribute("href")).toBe(href);
});

Then("the way back reads {string}, its last part no heading", (_w: World, way: string) => {
  const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
  expect([...nav.querySelectorAll("li")].map((li) => li.textContent!.replace("›", "")).join(" › ")).toBe(way);
  expect(within(nav).queryByRole("heading")).toBeNull();
  expect(nav.querySelector("[aria-current=page]")!.textContent).toBe(way.split(" › ").at(-1));
});

const areas = () => within(screen.getByRole("navigation", { name: "Areas" })).getAllByRole("link");

Then("the areas are {string}, {string}, {string}", (_w: World, a: string, b: string, c: string) => {
  expect(areas().map((link) => link.getAttribute("aria-label"))).toEqual([a, b, c]);
});

Then("{string} is the area being shown", (_w: World, name: string) => {
  expect(
    areas()
      .filter((l) => l.getAttribute("aria-current") === "page")
      .map((l) => l.textContent),
  ).toEqual([name]);
});

Then("no area's name is written out", () => {
  expect(areas().map((link) => link.textContent)).toEqual(["", "", ""]);
});

Then("the page is the main landmark", () => {
  expect(within(screen.getByRole("main")).getByRole("heading", { name: "Admin windows" })).toBeTruthy();
});

Then("there is no list of areas", () => {
  expect(screen.queryByRole("navigation", { name: "Areas" })).toBeNull();
});

Then("the page is asked for the sidebar {string}", (world: World, mode: string) => {
  expect(world.asked!.mock.calls).toEqual([[mode]]);
});

// The account menu
function Account({ name, roles }: { name: string; roles?: string[] }) {
  const [open, setOpen] = useState(false);
  return (
    <AccountMenu name={name} detail="team realm" roles={roles} open={open} onOpen={setOpen}>
      {roles && <a href="#out">Sign out</a>}
    </AccountMenu>
  );
}

Given("an account menu for {string} with the roles {string}", (_w: World, name: string, roles: string) => {
  render(<Account name={name} roles={roles.split(", ")} />);
});

Given("an account menu for {string} with no roles", (_w: World, name: string) => {
  render(<Account name={name} />);
});

Given("the person has opened {string}", (_w: World, name: string) => {
  press(name);
});

const panel = () => screen.queryByRole("region", { name: "Account" });

When("the person presses Escape in it", () => {
  fireEvent.keyDown(within(panel()!).getByText("Sign out"), { key: "Tab" });
  expect(panel()).toBeTruthy();
  fireEvent.keyDown(within(panel()!).getByText("Sign out"), { key: "Escape" });
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Account" }));
});

When("the person presses elsewhere", () => {
  fireEvent.pointerDown(document.body);
});

When("the person follows a link in it", () => {
  fireEvent.click(within(panel()!).getByText("Sign out"));
});

When("the person presses on its text", () => {
  const text = within(panel()!).getByText("team realm");
  fireEvent.pointerDown(text);
  fireEvent.click(text);
});

Then("the panel is closed", () => {
  expect(panel()).toBeNull();
});

Then("the panel says {string}, {string} and {string}", (_w: World, a: string, b: string, c: string) => {
  for (const said of [a, b, c]) expect(panel()!.textContent).toContain(said);
});

Then("the panel shows no roles", () => {
  expect(panel()!.textContent).not.toContain("Your roles");
});

// Finding an action
const actions: FoundAction[] = [
  {
    id: "freeze",
    title: "Freeze account changes",
    area: "Maintenance",
    help: "Sign-in stays open while changes wait.",
    href: "/maintenance/freezes",
    blocked: "Needs the role Operator",
  },
  {
    id: "window.open",
    title: "Open an admin window",
    area: "Maintenance",
    words: ["tunnel", "keycloak"],
    href: "/maintenance/windows",
  },
  { id: "signals.see", title: "See open signals", area: "Health", href: "/health" },
];

function Search({ world, opened }: { world: World; opened: boolean }) {
  const [open, setOpen] = useState(opened);
  return <ActionSearch actions={actions} open={open} onOpen={setOpen} onGo={world.gone!} />;
}

const searching = (world: World) => {
  world.gone = vi.fn<(action: FoundAction) => void>();
  render(<Search world={world} opened={false} />);
};
const dialog = () => screen.queryByRole("dialog", { name: "Find an action" });
const opener = () => document.querySelector<HTMLElement>("button[aria-haspopup=dialog]")!;

Given("an app with an action search", searching);

Given("an app with an open action search", (world: World) => {
  searching(world);
  opener().focus();
  fireEvent.click(opener());
});

When("the actions are searched for {string}", (world: World, typed: string) => {
  world.found = findActions(actions, typed).map((a) => a.title);
});

Then("they are {string}", (world: World, found: string) => {
  expect(world.found!.join(", ")).toBe(found);
});

When(/^the person presses (Ctrl|Cmd)\+(Shift\+)?K$/, (_w: World, key: string, shift?: string) => {
  fireEvent.keyDown(document.body, { key: "k", ctrlKey: key === "Ctrl", metaKey: key === "Cmd", shiftKey: !!shift });
});

When("the person presses Find an action", () => {
  fireEvent.click(opener());
});

When("the person types {string} and the keys {string}", (_w: World, typed: string, keys: string) => {
  const input = screen.getByRole("combobox");
  fireEvent.change(input, { target: { value: typed } });
  for (const key of keys.split(" ")) fireEvent.keyDown(input, { key });
});

When("the person presses the result {string}", (_w: World, title: string) => {
  const option = screen.getByRole("option", { name: new RegExp(title) });
  fireEvent.pointerMove(option);
  expect(option.getAttribute("aria-selected")).toBe("true");
  fireEvent.click(option);
});

When("the person escapes the search", () => {
  const input = screen.getByRole("combobox");
  fireEvent.keyDown(input, { key: "a" });
  fireEvent.keyDown(input, { key: "Escape" });
});

When("the person presses Close in the search", () => {
  press("Close");
});

When("the person presses beside the search", () => {
  fireEvent.pointerDown(dialog()!.parentElement!);
});

When("the person presses inside the search", () => {
  fireEvent.pointerDown(dialog()!);
});

Then("the search is open and its input has the focus", () => {
  expect(document.activeElement).toBe(within(dialog()!).getByRole("combobox"));
});

Then("the search is closed", () => {
  expect(dialog()).toBeNull();
});

Then("the focus is back on Find an action", () => {
  expect(document.activeElement).toBe(opener());
});

Then("the page goes to {string}", (world: World, id: string) => {
  expect(world.gone!.mock.calls.map(([a]) => a.id)).toEqual([id]);
  expect(dialog()).toBeNull();
});

Then(/^the search is still open, saying "(.*)"$/, (world: World, said: string) => {
  expect(dialog()!.textContent).toContain(said);
  expect(world.gone).not.toHaveBeenCalled();
});

// What needs a person, and what runs
const items: AttentionItem[] = [
  {
    id: "a1",
    tag: "Approve",
    tone: "success",
    title: "A plan for notebooks is waiting",
    why: "It adds one missing need.",
    action: { label: "Review the plan", href: "/approvals/a1" },
  },
  {
    id: "n1",
    tag: "Failed",
    tone: "danger",
    title: "The nightly failed for one repository",
    action: { label: "See what failed", href: "/maintenance/runs" },
  },
];
const opening: Operation = {
  id: "window:f1",
  title: "Admin window of auth",
  state: "running",
  step: "Container started",
  href: "/maintenance/windows",
  detail: "Started by you",
  steps: [
    { name: "Job made", state: "done", at: "12:00:01" },
    { name: "Container started", state: "running", at: "12:00:03", said: "its pod is Pending" },
    { name: "Verdict read", state: "waiting" },
  ],
};

Given("two things that need the person", (world: World) => {
  world.element = <AttentionList items={items} />;
});

Given("nothing that needs the person", (world: World) => {
  world.element = <AttentionList items={[]} />;
});

Given("nothing that needs the person, and {string} not read", (world: World, source: string) => {
  world.element = <AttentionList items={[]} unread={[source]} />;
});

When("the list is drawn", draw);

Then("{string} offers {string} at {string}", (_w: World, title: string, action: string, href: string) => {
  const row = screen.getByText(title).closest("li")!;
  expect(within(row).getByRole("link", { name: action }).getAttribute("href")).toBe(href);
});

Then("it never says {string}", (_w: World, text: string) => {
  expect(screen.queryByText(text)).toBeNull();
});

function Bell(props: Partial<Parameters<typeof AttentionBell>[0]>) {
  const [open, setOpen] = useState(false);
  return <AttentionBell items={[]} {...props} open={open} onOpen={setOpen} />;
}

Given("a bell with two things that need the person and an admin window opening", () => {
  const { step: _, ...quiet } = opening;
  render(<Bell items={items} operations={[opening, { ...quiet, id: "window:f2", title: "Another" }]} />);
});

Given(/^a bell with (nothing|nothing, and Health not read|one thing)$/, (_w: World, what: string) => {
  render(<Bell items={what === "one thing" ? [items[0]] : []} unread={what.includes("Health") ? ["Health"] : []} />);
});

Then("it links {string} to {string}", (_w: World, title: string, href: string) => {
  expect(screen.getByText(title).closest("a")!.getAttribute("href")).toBe(href);
});

Given("an admin window that is opening", (world: World) => {
  world.element = <OperationStatus operation={opening} />;
});

Given("an admin window that did not close", (world: World) => {
  world.element = (
    <OperationStatus
      operation={{
        id: "window:f1",
        title: "Admin window of auth",
        state: "failed",
        why: "not closed: the API server said 403",
        steps: [{ name: "Verdict read", state: "failed" }],
        action: <Button>Close again</Button>,
      }}
    />
  );
});

Given("a finished nightly", (world: World) => {
  world.element = <OperationStatus operation={{ id: "n1", title: "Fleet nightly", state: "done" }} />;
});

When("the work is drawn", draw);

Then("it is {string} at {string}", (_w: World, state: string, step: string) => {
  expect(screen.getByRole("article").dataset.state).toBe(state);
  expect(screen.getByRole("status").textContent).toBe(step);
});

const steps = () => screen.getAllByRole("listitem");

Then("its steps read {string}, {string}, {string}", (_w: World, a: string, b: string, c: string) => {
  expect(steps().map((li) => li.querySelector("span.flex-1")!.textContent!.replace("its pod is Pending", ""))).toEqual([
    a,
    b,
    c,
  ]);
});

Then("the step {string} says {string}", (_w: World, name: string, said: string) => {
  expect(steps().find((li) => li.textContent!.startsWith(name))!.textContent).toContain(said);
});

Then("it offers {string}", (_w: World, name: string) => {
  expect(screen.getByRole("button", { name })).toBeTruthy();
});

Then("it is only a title and {string}", (_w: World, state: string) => {
  expect(screen.getByRole("article").textContent).toBe(`Fleet nightly${state}`);
});
