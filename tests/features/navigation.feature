Feature: Pages with levels, long lists and questions to confirm
  Breadcrumbs, Pager, DotMatrix and ConfirmDialog, drawn in jsdom and read
  as a screen reader reads them; and the person slug, against the vectors
  the convergence engine shares.

  Rule: Breadcrumbs

    Scenario: Each level links back and the last is the page's heading
      Given breadcrumbs "Convergence" at "/", "Team access" at "/access" and "kaja@x.eu"
      When it is drawn
      Then there is a navigation "Breadcrumb"
      And the link "Convergence" has "href" set to "http://localhost:3000/"
      And the link "Team access" has "href" set to "http://localhost:3000/access"
      And the heading "kaja@x.eu" has "aria-current" set to "page"
      And the page has 2 elements of the role "link"

    Scenario: A level without an address is plain text
      Given breadcrumbs "Convergence", "Team access" at "/access" and "kaja@x.eu"
      When it is drawn
      Then the page has 1 element of the role "link"
      And the page shows "Convergence"

  Rule: Pager

    Scenario: The pager says where it is and moves on
      Given a pager on page 2 of 3
      When it is drawn
      Then the page shows "Page 2 of 3"
      When the person clicks the button "Next"
      Then the result is 3

    Scenario: The pager goes back
      Given a pager on page 2 of 3
      When it is drawn
      And the person clicks the button "Previous"
      Then the result is 1

    Scenario: The first page has no Previous and the last no Next
      Given a pager on page 1 of 1
      When it is drawn
      Then the button "Previous" has "disabled" set to "true"
      And the button "Next" has "disabled" set to "true"

    Scenario: No pages reads as page 1 of 1
      Given a pager on page 1 of 0
      When it is drawn
      Then the page shows "Page 1 of 1"

  Rule: DotMatrix

    Scenario: A dot for each group a person is in
      Given a dot matrix of two people and three groups
      When it is drawn
      Then the element "tbody tr:first-child" holds 2 elements of the role "img"
      And there is a img "in storage-readers"
      And the element "tbody tr:last-child" holds 1 element matching "span.bg-primary"
      And the columnheader "docs-reviewers" has "title" set to "docs-reviewers: storage, review"

    Scenario: A ring where a person has a group another way, never over a dot, and names that lean
      Given a dot matrix of two people and three groups
      When it is drawn
      Then the element "tbody tr:last-child" holds 1 element matching "[data-ring]"
      And there is a img "has storage-readers another way"
      And the element "tbody tr:last-child" holds 2 elements of the role "img"
      And the columnheader "operators" holds 1 element matching "span.-rotate-45"

    Scenario: The whole row is a link to the person's page
      Given a dot matrix of two people and three groups
      When it is drawn
      Then the link "kaja@x.eu" has "href" set to "http://localhost:3000/access/kaja%5Bat%5Dx%5Bdot%5Deu"
      And the element "tbody tr:first-child" holds 1 element matching "a.after\:absolute"
      And the element "tbody tr:first-child" holds 1 element matching "svg.group-hover\:opacity-100"

    Scenario: Nobody to show
      Given a dot matrix of no people
      When it is drawn
      Then the page shows "Nobody matches."
      And the page has 0 elements of the role "table"

  Rule: ConfirmDialog

    Scenario: The dialog names what it asks and focuses the confirm button
      Given a confirm dialog "Save these changes?" that is open
      When it is drawn
      Then there is a dialog "Save these changes?"
      And the dialog "Save these changes?" has "aria-modal" set to "true"
      And the button "Confirm and apply" is focused
      When the person clicks the button "Confirm and apply"
      Then the result is "confirmed"

    Scenario: Tab keeps the focus inside the dialog
      Given a confirm dialog "Save these changes?" that is open
      When it is drawn
      And the person presses Tab on the dialog "Save these changes?"
      Then the button "Cancel" is focused
      When the person presses Shift+Tab on the dialog "Save these changes?"
      Then the button "Confirm and apply" is focused

    Scenario: Cancel closes it
      Given a confirm dialog "Save these changes?" that is open
      When it is drawn
      And the person clicks the button "Cancel"
      Then the result is "cancelled"

    Scenario: Escape closes it
      Given a confirm dialog "Save these changes?" that is open
      When it is drawn
      And the person presses "Escape" on the dialog "Save these changes?"
      Then the result is "cancelled"

    Scenario: While busy, nothing can be pressed and Escape does nothing
      Given a confirm dialog "Save these changes?" that is open and busy
      When it is drawn
      Then the button "Confirm and apply" has "disabled" set to "true"
      And the button "Cancel" has "disabled" set to "true"
      When the person presses "Escape a" on the dialog "Save these changes?", which the page is not told of
      Then there is a dialog "Save these changes?"

    Scenario: While busy, a spinner says what is being done, and the dialog keeps the focus
      Given a confirm dialog "Save these changes?" that is open and busy with "Saving them"
      When it is drawn
      Then there is a progressbar "Saving them"
      And the page shows "Saving them"
      And the dialog "Save these changes?" is focused
      When the person presses Tab on the dialog "Save these changes?"
      Then the dialog "Save these changes?" is focused

    Scenario: While busy with what can be stopped, Cancel and Escape work
      Given a confirm dialog "Save these changes?" that is open and busy with "Saving them", which can be stopped
      When it is drawn
      Then the button "Confirm and apply" has "disabled" set to "true"
      When the person presses Shift+Tab on the dialog "Save these changes?"
      Then the button "Cancel" is focused
      When the person clicks the button "Cancel"
      Then the result is "cancelled"
      When the person presses "Escape" on the dialog "Save these changes?"
      Then the result is "cancelled"

    Scenario: A closed dialog draws nothing
      Given a confirm dialog "Save these changes?" that is closed
      When it is drawn
      Then the page shows nothing

  Rule: The person slug

    Scenario: Every vector's address gives its slug and every form of it reads back
      Given the slug vectors
      When each vector is read through slugOf and emailOf
      Then each address gives its slug
      And each slug and each other form reads back as its address
      And no "none" entry names an address
