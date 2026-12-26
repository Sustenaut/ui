import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Given, Then, When } from "quickpickle";
import { useState } from "react";
import { expect } from "vitest";
import { ActionForm, Tabs, type ActionField } from "../src";
import { begin, find, type DomWorld } from "./dom.steps";

// ActionForm, with a form that uses every kind of field. What the page is told is pushed to the world's reports.
{
  const start = {
    who: "",
    tray: "",
    place: "",
    light: [] as string[],
    pots: 2,
    days: 3,
    notes: "",
  };
  type Booking = typeof start;
  const fields = ({ tray }: Booking): ActionField<Booking>[] => [
    {
      name: "who",
      kind: "email",
      label: "Who",
      help: "They get the key.",
      check: (who) => (who === "mart@x.eu" ? "Mart has one already." : undefined),
    },
    { name: "tray", kind: "choice", label: "Tray", options: ["small", { value: "large", label: "Large" }] },
    {
      name: "place",
      kind: "choice",
      label: "Place",
      options: tray === "large" ? ["corner", "window"] : ["window"],
      none: "Anywhere",
      optional: true,
    },
    { name: "light", kind: "choices", label: "Light", options: ["sun", "led"] },
    { name: "pots", kind: "number", label: "Pots", min: 1, max: 12 },
    {
      name: "days",
      kind: "own",
      label: "Days",
      draw: ({ value, onChange }) => (
        <input type="range" min={1} max={9} value={String(value)} onChange={(e) => onChange(Number(e.target.value))} />
      ),
    },
    { name: "notes", kind: "lines", label: "Notes", optional: true },
  ];
  let end: (how: string) => void;
  const book = (
    world: DomWorld,
    more: { blocked?: string; refused?: string; slow?: boolean; stopping?: string } = {},
  ) => {
    begin(world).elements.push(
      <ActionForm
        key={world.elements.length}
        title="Book a tray"
        help="It is yours until you bring it back."
        start={start}
        fields={fields}
        submit="Book"
        blocked={more.blocked}
        check={({ tray }) => (tray === "small" ? "A small tray gets no notes." : undefined)}
        ask={({ who, tray, light }) => ({
          title: `Book a ${tray} tray?`,
          lines: [`${who} gets it, in ${light.join(", ")}.`, "It is watered.", "It is watered."],
          note: "It can be brought back at any time.",
          confirm: "Yes, book it",
          ...(more.stopping && { doing: "Booking it", stopping: more.stopping }),
        })}
        onSubmit={async ({ who, tray, light, pots, days }, signal) => {
          if (more.slow) {
            const how = await new Promise<string>((done) => (end = done));
            if (how === "could not be undone") throw new Error("too late");
            if (signal.aborted) world.reports.push(how === "is undone" ? "undone" : "stopped");
            if (how === "stops at once") signal.throwIfAborted();
            if (signal.aborted) return;
          }
          if (more.refused) throw new Error(more.refused);
          world.reports.push(`sent ${who} ${tray} ${light.join("+")} ${pots} ${days}`);
        }}
        onRefused={(e) => world.reports.push(`refused: ${(e as Error).message}`)}
      />,
    );
  };
  Given("the form for booking a tray", (world: DomWorld) => book(world));
  Given("the form for booking a tray, which is refused with {string}", (world: DomWorld, refused) =>
    book(world, { refused }),
  );
  Given("the form for booking a tray, which takes its time", (world: DomWorld) => book(world, { slow: true }));
  Given("the form for booking a tray, which takes its time and can be stopped", (world: DomWorld) =>
    book(world, { slow: true, stopping: "Taking it back" }),
  );
  When(/^the booking (ends|is undone|stops at once|could not be undone)$/, (_: DomWorld, how: string) =>
    act(async () => end(how)),
  );
  Given("the form for booking a tray, blocked because {string}", (world: DomWorld, blocked) =>
    book(world, { blocked }),
  );

  function Changing({ from, to, sent }: { from: string[]; to: string[]; sent: (pick: string) => void }) {
    const [options, setOptions] = useState(from);
    return (
      <>
        <ActionForm
          title="Pick one"
          start={{ pick: from[0] }}
          fields={[{ name: "pick", kind: "choice", label: "Pick", options }]}
          submit="Go"
          onSubmit={async ({ pick }) => sent(pick)}
          onRefused={() => undefined}
        />
        <button onClick={() => setOptions(to)}>Swap</button>
      </>
    );
  }
  function TwoForms() {
    const [tab, setTab] = useState("one");
    const form = (name: string) => (
      <ActionForm
        title={`Form ${name}`}
        start={{ pick: `${name} tray` }}
        fields={[{ name: "pick", label: "Pick" }]}
        submit="Go"
        onSubmit={async () => undefined}
        onRefused={() => undefined}
      />
    );
    const tabs = ["one", "two"].map((id) => ({ id, label: `Tab ${id}`, content: form(id) }));
    return <Tabs value={tab} onChange={setTab} tabs={tabs} />;
  }
  Given("a form under each of two tabs", (world: DomWorld) => {
    begin(world).elements.push(<TwoForms key="t" />);
  });
  Given("a form whose only choice changes from {string} to {string}", (world: DomWorld, from: string, to: string) => {
    begin(world).elements.push(
      <Changing key="c" from={from.split(", ")} to={to.split(", ")} sent={(p) => world.reports.push(`sent ${p}`)} />,
    );
  });

  When("they fill in {string}, {string} and {string}", async (world: DomWorld, who: string, tray: string, light) => {
    await userEvent.type(find(world, "field", "Who"), who);
    await userEvent.selectOptions(find(world, "field", "Tray"), tray);
    await userEvent.click(find(world, "checkbox", light));
    await userEvent.type(find(world, "field", "Notes"), "Mind the leak");
  });
  When("they type {string} as {string}", async (world: DomWorld, words: string, label: string) => {
    await userEvent.clear(find(world, "field", label));
    if (words) await userEvent.type(find(world, "field", label), words);
  });
  When("they choose {string} as {string}", (world: DomWorld, option: string, label: string) =>
    userEvent.selectOptions(find(world, "field", label), option),
  );
  When("they press {string}", (world: DomWorld, name: string) => userEvent.click(find(world, "button", name)));

  Then("no tray was booked", (world: DomWorld) => {
    expect(world.reports).toEqual([]);
  });
  Then("it booked {string}", (world: DomWorld, what: string) =>
    waitFor(() => {
      expect(world.reports).toEqual([`sent ${what}`]);
      expect(screen.queryByRole("dialog")).toBeNull();
    }),
  );
  Then("the page was told {string}", (world: DomWorld, what: string) =>
    waitFor(() => expect(world.reports).toEqual([what])),
  );
}
