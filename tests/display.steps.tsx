import { act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { After, Given, When } from "quickpickle";
import type { ReactElement } from "react";
import { vi } from "vitest";
import { Button, Callout, DangerAction, DarkModeSwitch, Field, LinkCard, OutLink, PausedNotice, Spinner } from "../src";
import { begin, find, type DomWorld } from "./dom.steps";

// The parts apps in the console share. What the page is told is pushed to the world's reports.
{
  const add = (world: DomWorld, element: ReactElement) => {
    begin(world).elements.push(<div key={world.elements.length}>{element}</div>);
  };

  Given(/^an? (link|action) that leaves to "([^"]*)" that reads "([^"]*)"$/, (world: DomWorld, kind, href, text) =>
    add(
      world,
      <OutLink href={href} variant={kind === "action" ? "action" : undefined}>
        {text}
      </OutLink>,
    ),
  );
  Given("a card {string} with the note {string} to {string}", (world: DomWorld, title, note, href) =>
    add(world, <LinkCard title={title} note={note} href={href} />),
  );
  Given("a card {string} that leaves to {string}", (world: DomWorld, title, href) =>
    add(world, <LinkCard title={title} href={href} newTab />),
  );
  Given("a card {string} that needs {string}", (world: DomWorld, title, needs) =>
    add(world, <LinkCard title={title} needs={needs} />),
  );

  Given("a button {string} that waits because {string}", (world: DomWorld, name, why) =>
    add(
      world,
      <Button why={why} onClick={() => world.reports.push("pressed")}>
        {name}
      </Button>,
    ),
  );
  Given("a form whose button waits because {string}", (world: DomWorld, why) =>
    add(
      world,
      <form
        onSubmit={(e) => {
          e.preventDefault();
          world.reports.push("sent");
        }}
      >
        <Field label="Name">
          <input />
        </Field>
        <Button type="submit" why={why}>
          Send
        </Button>
      </form>,
    ),
  );
  const enter = (world: DomWorld, text: string, name: string) =>
    userEvent.type(find(world, "field", name), `${text}{Enter}`);
  When("the person types {string} and Enter in the field {string}", (world: DomWorld, text, name) =>
    world.attempt(async () => {
      await enter(world, text, name);
      return world.reports.at(-1);
    }),
  );
  When(
    "the person types {string} and Enter in the field {string}, which the page is not told of",
    (world: DomWorld, text, name) =>
      world.attempt(async () => {
        await enter(world, text, name);
        if (world.reports.length > 0) throw new Error(`the page was told ${String(world.reports.at(-1))}`);
      }),
  );

  Given("a refusal {string} with the details {string} and {string}", (world: DomWorld, text, one, two) =>
    add(
      world,
      <Callout tone="danger" details={[one, two]}>
        {text}
      </Callout>,
    ),
  );
  Given("a spinner", (world: DomWorld) => add(world, <Spinner />));

  // Times without a zone are the reader's own, as the notice shows them.
  Given("it is {string}", (_: DomWorld, now) => {
    vi.useFakeTimers({ now: new Date(now), toFake: ["Date", "setInterval", "clearInterval"] });
  });
  When("{int} seconds pass", (_: DomWorld, seconds) => {
    act(() => vi.advanceTimersByTime(seconds * 1000));
  });
  After(async () => {
    vi.useRealTimers();
  });
  Given("a notice that auth is paused until {string}", (world: DomWorld, until) =>
    add(world, <PausedNotice until={until} say={(end) => `auth is paused until ${end}.`} />),
  );

  Given("a risky action {string} that says {string} with the button {string}", (world: DomWorld, title, help, name) =>
    add(
      world,
      <DangerAction title={title} help={help}>
        <Button>{name}</Button>
      </DangerAction>,
    ),
  );
  Given("a risky action {string} that is unavailable because {string}", (world: DomWorld, title, why) =>
    add(
      world,
      <DangerAction title={title} unavailable={why}>
        <Button>Go</Button>
      </DangerAction>,
    ),
  );

  Given(/^the dark mode switch is (on|off)$/, (world: DomWorld, now) =>
    add(world, <DarkModeSwitch dark={now === "on"} onToggle={() => world.reports.push("toggled")} />),
  );
}
