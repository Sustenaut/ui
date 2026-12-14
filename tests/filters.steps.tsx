import { fireEvent } from "@testing-library/react";
import { expect } from "vitest";
import { Given, Then, When } from "quickpickle";
import { Field, FilterBar, FilterMenu, HelpTip, WarningIcon } from "../src";
import { begin, find, type DomWorld } from "./dom.steps";

// FilterBar, FilterMenu, HelpTip and WarningIcon. A filter menu's toggles are pushed to the world's reports.
{
  Given(
    "a filter bar of a name field and a filter menu {string} of {string}",
    (world: DomWorld, label: string, list) => {
      const options = String(list).split(", ");
      begin(world).elements.push(
        <FilterBar key={world.elements.length} label="Filter people">
          <Field label="Name">
            <input />
          </Field>
          <FilterMenu
            label={label}
            legend="People in every set chosen"
            options={options}
            chosen={options.slice(0, 1)}
            onToggle={(o) => world.reports.push(o)}
          />
        </FilterBar>,
      );
    },
  );

  Given("a filter bar {string} with the test id {string}", (world: DomWorld, label: string, testId: string) => {
    begin(world).elements.push(
      <FilterBar key={world.elements.length} label={label} testId={testId}>
        <span>empty</span>
      </FilterBar>,
    );
  });

  Given("a help mark for {string} saying {string}", (world: DomWorld, label: string, text: string) => {
    begin(world).elements.push(
      <HelpTip key={world.elements.length} label={label}>
        {text}
      </HelpTip>,
    );
  });

  Given("a field {string} with the help {string}", (world: DomWorld, label: string, help: string) => {
    begin(world).elements.push(
      <Field key={world.elements.length} label={label} help={help}>
        <input />
      </Field>,
    );
  });

  Given("a field labelled by an element with the help {string}", (world: DomWorld, help: string) => {
    begin(world).elements.push(
      <Field key={world.elements.length} label={<em>Email</em>} help={help}>
        <input />
      </Field>,
    );
  });

  Given("a warning icon labelled {string}", (world: DomWorld, label: string) => {
    begin(world).elements.push(<WarningIcon key={world.elements.length} label={label} />);
  });

  When("the search {string} is submitted", (world: DomWorld & { sent?: boolean }, name: string) => {
    world.sent = fireEvent.submit(find(world, "search", name));
  });

  /** fireEvent says false when the page prevented the event's default. */
  Then("the submit is stopped", (world: DomWorld & { sent?: boolean }) => {
    expect(world.sent).toBe(false);
  });
}
