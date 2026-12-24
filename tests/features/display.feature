Feature: The parts every app in the console shows alike
  Links that leave, cards to press, a button that says why it can't be
  pressed, something paused until a time, a risky action, and the dark mode
  switch, drawn in jsdom and read as a screen reader reads them.

  Rule: Links and cards

    Scenario Outline: A link that leaves opens a new tab and says so
      Given <what> to "https://example.org/run/1" that reads "Its run"
      When it is drawn
      Then the link "Its run opens in a new tab" has "href" set to "https://example.org/run/1"
      And the link "Its run opens in a new tab" has "target" set to "_blank"
      And the link "Its run opens in a new tab" has "rel" set to "noopener"

      Examples:
        | what                  |
        | a link that leaves    |
        | an action that leaves |

    Scenario: A card is one link, named by its title and described by its note
      Given a card "Open a window" with the note "Let a person in for a while" to "/maintenance"
      When it is drawn
      Then the link "Open a window" has "href" set to "http://localhost:3000/maintenance"
      And the link "Open a window" has "target" set to ""
      And the link "Open a window" is described by "Let a person in for a while"
      And the page has 0 elements of the role "img"

    Scenario: A card that leaves keeps its plain name, and shows the icon
      Given a card "Open a window" that leaves to "https://example.org/"
      When it is drawn
      Then the link "Open a window" has "target" set to "_blank"
      And there is a img "opens in a new tab"

    Scenario: A card without a link says what it needs
      Given a card "Open a window" that needs "Needs the role convergence"
      When it is drawn
      Then the page has 0 elements of the role "link"
      And the page shows "Needs the role convergence"

  Rule: A button that says why

    Scenario: The reason is read out with the button, which can still be focused
      Given a button "Save" that waits because "A change is in flight."
      When it is drawn
      Then the button "Save" has "aria-disabled" set to "true"
      And the button "Save" has "disabled" set to "false"
      And the button "Save" is described by "A change is in flight."

    Scenario: Pressing it does nothing
      Given a button "Save" that waits because "A change is in flight."
      When it is drawn
      And the person clicks the button "Save", which the page is not told of
      Then the page shows "A change is in flight."

    Scenario: With no reason left it works
      Given a button "Save" that waits because ""
      When it is drawn
      And the person clicks the button "Save"
      Then the result is "pressed"
      And the page has 0 elements of the role "tooltip"

    Scenario: Enter in a field sends no form whose button waits
      Given a form whose button waits because "Choose a set first."
      When it is drawn
      And the person types "x" and Enter in the field "Name", which the page is not told of
      Then the button "Send" is described by "Choose a set first."

    Scenario: Enter sends it once the reason is gone
      Given a form whose button waits because ""
      When it is drawn
      And the person types "x" and Enter in the field "Name"
      Then the result is "sent"

  Rule: Messages

    Scenario: A message lists the lines behind it
      Given a refusal "Not saved" with the details "docs-reviewers is unknown" and "the plan differs"
      When it is drawn
      Then the alert mentions "Not saved"
      And the elements of the role "listitem" read:
        """
        docs-reviewers is unknown
        the plan differs
        """

    Scenario: A spinner says that something is going on
      Given a spinner
      When it is drawn
      Then there is a progressbar "In progress"

  Rule: Something paused until a time

    Scenario Outline: It names the end and counts down to it, then past it
      Given it is "2026-12-24T10:00:00"
      And a notice that auth is paused until "<until>"
      When it is drawn
      Then the alert reads "<reads>"

      Examples:
        | until               | reads                                                        |
        | 2026-12-24T10:04:05 | auth is paused until 10:04 (your time).4:05 left             |
        | 2026-12-24T11:02:09 | auth is paused until 11:02 (your time).1:02:09 left          |
        | 2026-12-24T09:58:30 | auth is paused until 09:58 (your time).1:30 past its end     |
        | sometime            | auth is paused until it ends.                                |

    Scenario: The clock moves by itself
      Given it is "2026-12-24T10:00:00"
      And a notice that auth is paused until "2026-12-24T10:04:05"
      When it is drawn
      And 5 seconds pass
      Then the alert reads "auth is paused until 10:04 (your time).4:00 left"

    Scenario: Another day is named
      Given it is "2026-12-24T23:50:00"
      And a notice that auth is paused until "2026-12-25T00:10:00"
      When it is drawn
      Then the alert mentions "Dec"
      And the alert mentions "00:10 (your time)"

  Rule: A risky action

    Scenario: What it does, then its control
      Given a risky action "Remove kaja" that says "Their account is switched off." with the button "Remove"
      When it is drawn
      Then there is a region "Remove kaja"
      And the region "Remove kaja" holds the button "Remove"
      And the page shows "Their account is switched off."

    Scenario: When it can't be done the reason takes the control's place
      Given a risky action "Remove kaja" that is unavailable because "You can't remove yourself."
      When it is drawn
      Then the page shows "You can't remove yourself."
      And the page has 0 elements of the role "button"

  Rule: The dark mode switch

    Scenario Outline: It says which it is, and what pressing it gives
      Given the dark mode switch is <now>
      When it is drawn
      Then the switch "Dark mode" has "aria-checked" set to "<checked>"
      And the switch "Dark mode" has "title" set to "<title>"
      When the person clicks the switch "Dark mode"
      Then the result is "toggled"

      Examples:
        | now | checked | title           |
        | on  | true    | Switch to light |
        | off | false   | Switch to dark  |
