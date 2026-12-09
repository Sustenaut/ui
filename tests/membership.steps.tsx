import { screen } from "@testing-library/react";
import { expect } from "vitest";
import { Given, Then } from "quickpickle";
import { ConfirmByName, MembershipMatrix, PendingTag, RowActions, type MembershipRow } from "../src";
import { begin, type DomWorld } from "./dom.steps";

// MembershipMatrix, PendingTag and ConfirmByName with removal words. The rows' cells are read with
// shell.steps' "the row … reads …"; what the person asks for is pushed to the world's reports.
{
  const rows: MembershipRow[] = [
    {
      key: "kaja",
      name: "Kaja",
      cells: {
        operators: { member: true },
        docs: { member: false },
        storage: { member: false, pending: "add", href: "https://github.com/o/state/pull/7" },
      },
    },
    {
      key: "mart",
      name: "Mart",
      cells: {
        operators: { member: true, fixed: true, tip: "Controllers are changed by hand" },
        docs: { member: true, pending: "remove", href: "https://github.com/o/state/pull/8" },
      },
      actions: <RowActions usual={{ label: "Remove Mart", icon: "trash", danger: true }} />,
    },
  ];
  const columns = [
    { key: "operators", header: "operators", note: "Default from service needs" },
    { key: "docs", header: "docs-reviewers" },
    { key: "storage", header: "storage" },
  ];

  Given("a membership matrix of two people and three groups", (world: DomWorld) => {
    begin(world).elements.push(
      <MembershipMatrix
        key={world.elements.length}
        caption="People and their sets"
        columns={columns}
        rows={rows}
        onToggle={(row, column, member) => world.reports.push(`${row} ${column} ${member}`)}
      />,
    );
  });

  Given("a membership matrix of two people and three groups, read only", (world: DomWorld) => {
    const shown = rows.map((r) => ({ ...r, actions: undefined }));
    begin(world).elements.push(<MembershipMatrix key={world.elements.length} columns={columns} rows={shown} />);
  });

  Then("there is no {word} {string}", (_w, role: string, name: string) => {
    expect(screen.queryByRole(role, { name })).toBeNull();
  });

  Given("a pending tag {string} for {string}", (world: DomWorld, text: string, href: string) => {
    begin(world).elements.push(
      <PendingTag key={world.elements.length} href={href}>
        {text}
      </PendingTag>,
    );
  });

  Given("a remove-by-name form for {string}", (world: DomWorld, name: string) => {
    begin(world).elements.push(
      <ConfirmByName
        key={world.elements.length}
        name={name}
        summary="Remove this person"
        warning="Their account is disabled now; a pull request records it."
        prompt={`Type ${name} to remove this person`}
        action="Remove now"
        onConfirm={(n) => world.reports.push(`remove ${n}`)}
      />,
    );
  });
}
