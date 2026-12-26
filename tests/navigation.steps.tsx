import { fireEvent } from "@testing-library/react";
import { expect } from "vitest";
import { Given, Then, When } from "quickpickle";
import { Breadcrumbs, ConfirmDialog, DotMatrix, Pager, emailOf, slugOf, type Crumb, type DotRow } from "../src";
import vectors from "../src/slug-vectors.json";
import { begin, find, type DomWorld } from "./dom.steps";

// Breadcrumbs, Pager, DotMatrix, ConfirmDialog and the person slug. What the person asks for is
// pushed to the world's reports.
{
  const crumbs = (text: string): Crumb[] =>
    text.split(/, | and /).map((part) => {
      const [, label, href] = /^"([^"]*)"(?: at "([^"]*)")?$/.exec(part.trim())!;
      return href ? { label, href } : { label };
    });

  Given(/^breadcrumbs (.*)$/, (world: DomWorld, text: string) => {
    begin(world).elements.push(<Breadcrumbs key={world.elements.length} items={crumbs(text)} />);
  });

  Given("a pager on page {int} of {int}", (world: DomWorld, page: number, pages: number) => {
    begin(world).elements.push(
      <Pager key={world.elements.length} page={page} pages={pages} onPage={(p) => world.reports.push(p)} />,
    );
  });

  const columns = [
    { key: "storage", header: "storage-readers" },
    { key: "docs", header: "docs-reviewers", title: "docs-reviewers: storage, review" },
    { key: "ops", header: "operators" },
  ];
  const rows: DotRow[] = [
    {
      key: "kaja",
      name: "kaja@x.eu",
      href: `/access/${encodeURIComponent(slugOf("kaja@x.eu"))}`,
      dots: ["storage", "docs"],
    },
    {
      key: "mart",
      name: "mart@x.eu",
      href: "/access/mart[at]x[dot]eu",
      tags: <span>Controller</span>,
      detail: "Since 2026",
      dots: ["ops"],
      rings: ["storage", "ops"],
    },
  ];

  Given("a dot matrix of two people and three groups", (world: DomWorld) => {
    begin(world).elements.push(
      <DotMatrix key={world.elements.length} caption="Who is in which set" columns={columns} rows={rows} />,
    );
  });

  Given("a dot matrix of no people", (world: DomWorld) => {
    begin(world).elements.push(<DotMatrix key={world.elements.length} columns={columns} rows={[]} />);
  });

  const dialog = (world: DomWorld, title: string, open: boolean, busy = false, doing?: string, stoppable?: boolean) =>
    begin(world).elements.push(
      <ConfirmDialog
        key={world.elements.length}
        open={open}
        busy={busy}
        doing={doing}
        stoppable={stoppable}
        title={title}
        confirm="Confirm and apply"
        onConfirm={() => world.reports.push("confirmed")}
        onCancel={() => world.reports.push("cancelled")}
      >
        <p>kaja@x.eu joins storage-readers.</p>
      </ConfirmDialog>,
    );
  Given("a confirm dialog {string} that is open", (world: DomWorld, title: string) => dialog(world, title, true));
  Given("a confirm dialog {string} that is open and busy", (world: DomWorld, title: string) =>
    dialog(world, title, true, true),
  );
  Given("a confirm dialog {string} that is open and busy with {string}", (world: DomWorld, title: string, doing) =>
    dialog(world, title, true, true, doing),
  );
  Given(
    "a confirm dialog {string} that is open and busy with {string}, which can be stopped",
    (world: DomWorld, title: string, doing: string) => dialog(world, title, true, true, doing, true),
  );
  Given("a confirm dialog {string} that is closed", (world: DomWorld, title: string) => dialog(world, title, false));

  When(
    "the person presses {string} on the {word} {string}, which the page is not told of",
    (world: DomWorld, keys: string, kind: string, name: string) =>
      world.attempt(() => {
        const before = world.reports.length;
        for (const key of keys.split(" ")) fireEvent.keyDown(find(world, kind, name), { key });
        if (world.reports.length !== before) throw new Error(`the page was told ${String(world.reports.at(-1))}`);
      }),
  );

  When(
    /^the person presses (Shift\+)?Tab on the dialog "([^"]*)"$/,
    (world: DomWorld, shift: string | undefined, name: string) => {
      fireEvent.keyDown(find(world, "dialog", name), { key: "Tab", shiftKey: Boolean(shift) });
    },
  );

  Then("the result is {int}", (world: DomWorld, n: number) => {
    expect(world.reports.at(-1)).toBe(n);
  });

  Given("the slug vectors", () => {
    expect(vectors.pairs.length).toBeGreaterThan(0);
  });
  When(
    "each vector is read through slugOf and emailOf",
    (world: { slugs: Map<string, string>; emails: Map<string, string | null> }) => {
      world.slugs = new Map(vectors.pairs.map((v) => [v.email, slugOf(v.email)]));
      world.emails = new Map(
        [...vectors.pairs.flatMap((v) => [v.slug, ...v.also]), ...vectors.none].map((form) => [form, emailOf(form)]),
      );
    },
  );
  Then("each address gives its slug", (world: { slugs: Map<string, string> }) => {
    for (const v of vectors.pairs) expect(world.slugs.get(v.email), v.email).toBe(v.slug);
  });
  Then("each slug and each other form reads back as its address", (world: { emails: Map<string, string | null> }) => {
    for (const v of vectors.pairs)
      for (const form of [v.slug, ...v.also]) expect(world.emails.get(form), form).toBe(v.email);
  });
  Then('no "none" entry names an address', (world: { emails: Map<string, string | null> }) => {
    for (const form of vectors.none) expect(world.emails.get(form), form).toBeNull();
  });
}
