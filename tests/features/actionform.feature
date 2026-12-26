Feature: A form for one action, described by the page
  ActionForm draws what a page describes: the fields, their errors, the
  question before it goes on, and the wait. The forms here book a tray.

  Rule: What it asks

    Scenario: Each kind of field, with its label and help
      Given the form for booking a tray
      When it is drawn
      Then there is a form "Book a tray"
      And there is a textbox "Who"
      And there is a combobox "Tray"
      And there is a checkbox "sun"
      And there is a button "Help: Who"
      And the field "Notes" has "tagName" set to "TEXTAREA"
      And there is a slider "Days"
      And there is a spinbutton "Pots"

    Scenario: Pressed too early, it names what is missing and goes nowhere
      Given the form for booking a tray
      When it is drawn
      And they press "Book"
      Then the elements of the role "alert" read:
        """
        Fill this in.
        Fill this in.
        Choose at least one.
        """
      And no tray was booked

    Scenario Outline: A value that is filled in wrongly says so at its field
      Given the form for booking a tray
      When it is drawn
      And they fill in "<who>", "<tray>" and "sun"
      And they press "Book"
      Then the page shows "<said>"
      And no tray was booked

      Examples:
        | who           | tray  | said                           |
        | kaja          | large | This is not an email address.  |
        | mart@x.eu     | large | Mart has one already.          |
        | kaja@x.eu     | small | A small tray gets no notes.    |

    Scenario: A choice another field takes away is dropped
      Given the form for booking a tray
      When it is drawn
      And they fill in "kaja@x.eu", "large" and "sun"
      And they choose "corner" as "Place"
      And they choose "small" as "Tray"
      Then the field "Place" has "value" set to ""

    Scenario: A choice that has to be made and is no longer there is made again
      Given a form whose only choice changes from "one, two" to "three, four"
      When it is drawn
      Then the field "Pick" has "value" set to "one"
      When they press "Swap"
      Then the field "Pick" has "value" set to ""
      And the page shows "Choose one"
      When they press "Go"
      Then the page shows "Fill this in."
      And no tray was booked
      When they choose "four" as "Pick"
      And they press "Go"
      Then it booked "four"

    Scenario Outline: A number that is not one of those asked for
      Given the form for booking a tray
      When it is drawn
      And they fill in "kaja@x.eu", "large" and "sun"
      And they type "<pots>" as "Pots"
      And they press "Book"
      Then the page shows "<said>"
      And no tray was booked

      Examples:
        | pots | said                                |
        |      | Fill this in.                       |
        | 0    | Give a whole number from 1 to 12.   |
        | 13   | Give a whole number from 1 to 12.   |
        | 1.5  | Give a whole number from 1 to 12.   |

    Scenario: A number goes out as a number
      Given the form for booking a tray
      When it is drawn
      And they fill in "kaja@x.eu", "large" and "sun"
      And they type "12" as "Pots"
      And they press "Book"
      And they press "Yes, book it"
      Then it booked "kaja@x.eu large sun 12 3"

    Scenario: A form under another tab starts with its own values
      Given a form under each of two tabs
      When it is drawn
      Then the field "Pick" has "value" set to "one tray"
      When the person clicks the tab "Tab two", which the page is not told of
      Then the field "Pick" has "value" set to "two tray"

  Rule: Going on

    Scenario: It asks first, and only the confirmation sends it, without the spaces around the words
      Given the form for booking a tray
      When it is drawn
      And they fill in " kaja@x.eu ", "large" and "sun"
      And they press "Book"
      Then there is a dialog "Book a large tray?"
      And the page shows "kaja@x.eu gets it, in sun."
      And no tray was booked
      When they press "Yes, book it"
      Then it booked "kaja@x.eu large sun 2 3"
      And the page has 0 elements of the role "dialog"
      And the field "Notes" has "value" set to ""

    Scenario: Cancel keeps what was filled in
      Given the form for booking a tray
      When it is drawn
      And they fill in "kaja@x.eu", "large" and "sun"
      And they press "Book"
      And they press "Cancel"
      Then the page has 0 elements of the role "dialog"
      And the textbox "Who" has "value" set to "kaja@x.eu"
      And no tray was booked

    Scenario: Refused, the page is told and everything stays
      Given the form for booking a tray, which is refused with "no tray left"
      When it is drawn
      And they fill in "kaja@x.eu", "large" and "sun"
      And they press "Book"
      And they press "Yes, book it"
      Then the page was told "refused: no tray left"
      And the textbox "Who" has "value" set to "kaja@x.eu"

    Scenario: While it goes on, a spinner says so, and Cancel waits when it can't be stopped
      Given the form for booking a tray, which takes its time
      When it is drawn
      And they fill in "kaja@x.eu", "large" and "sun"
      And they press "Book"
      And they press "Yes, book it"
      Then there is a progressbar "In progress"
      And the button "Cancel" has "disabled" set to "true"
      When the booking ends
      Then it booked "kaja@x.eu large sun 2 3"

    Scenario Outline: Cancelled while it goes on, the question stays until that is undone: <ends>
      Given the form for booking a tray, which takes its time and can be stopped
      When it is drawn
      And they fill in "kaja@x.eu", "large" and "sun"
      And they press "Book"
      And they press "Yes, book it"
      Then there is a progressbar "Booking it"
      When they press "Cancel"
      Then there is a progressbar "Taking it back"
      And the button "Cancel" has "disabled" set to "true"
      And there is a dialog "Book a large tray?"
      When the booking <ends>
      Then the page was told "<told>"
      And the page has 0 elements of the role "dialog"
      And the textbox "Who" has "value" set to "kaja@x.eu"

      Examples:
        | ends                | told               |
        | is undone           | undone             |
        | stops at once       | stopped            |
        | could not be undone | refused: too late  |

    Scenario: A form with nothing to ask goes on at once
      Given a form whose only choice changes from "one, two" to "three, four"
      When it is drawn
      And they press "Go"
      Then it booked "one"

    Scenario: While the page has it blocked, the button says why
      Given the form for booking a tray, blocked because "Trays are being washed."
      When it is drawn
      And they fill in "kaja@x.eu", "large" and "sun"
      And they press "Book"
      Then the button "Book" is described by "Trays are being washed."
      And the page has 0 elements of the role "dialog"
