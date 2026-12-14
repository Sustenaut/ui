Feature: Filter rows, help marks and the warning icon
  A row of filters lines up at the shared control height and can be
  selected by its test id; a help mark explains on hover or focus; the
  warning icon marks risky actions the same way everywhere.

  Rule: FilterBar and FilterMenu

    Scenario: The filter row is a search form a test can select, and its menu is as tall as its inputs
      Given a filter bar of a name field and a filter menu "Sets" of "admins, docs-reviewers"
      When it is drawn
      Then there is a search "Filter people"
      And the element "[data-testid=filter-bar]" holds 1 element matching "summary.h-control"
      And the element "[data-testid=filter-bar]" holds 1 element matching "input.min-h-control"
      And the element "summary" reads "Sets (1)"

    Scenario: Ticking a choice tells the page which
      Given a filter bar of a name field and a filter menu "Sets" of "admins, docs-reviewers"
      When it is drawn
      And the person clicks the checkbox "docs-reviewers"
      Then the result is "docs-reviewers"

    Scenario: Nothing chosen shows the plain label, and the row stops a submit
      Given a filter bar "Filter runs" with the test id "runs-filter"
      When it is drawn
      And the search "Filter runs" is submitted
      Then the submit is stopped
      And the element "[data-testid=runs-filter]" reads "empty"

  Rule: HelpTip

    Scenario: A help mark is a button described by its text
      Given a help mark for "Email address" saying "Where the invitation goes."
      When it is drawn
      Then the button "Help: Email address" is described by "Where the invitation goes."
      And there is a tooltip "Where the invitation goes."

    Scenario: A field's help mark follows its label, outside it
      Given a field "Email address" with the help "Where the invitation goes."
      When it is drawn
      Then there is a textbox "Email address"
      And the button "Help: Email address" is described by "Where the invitation goes."

    Scenario: A field whose label is not words names its help mark generically
      Given a field labelled by an element with the help "Their address."
      When it is drawn
      Then there is a button "Help: this field"

  Rule: WarningIcon

    Scenario: A labelled warning icon is an image a screen reader names
      Given a warning icon labelled "Risky"
      When it is drawn
      Then there is a img "Risky"
