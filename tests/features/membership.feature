Feature: Who is in which group
  MembershipMatrix and PendingTag, drawn in jsdom and read as a screen
  reader reads them. The matrix tells the page what the person asked for:
  the result is the last thing it was told. The page decides what happens.

  Rule: MembershipMatrix

    Scenario: Each cell says member, not a member, adding or removing
      Given a membership matrix of two people and three groups, read only
      When it is drawn
      Then the row "Kaja" reads "Member", "—" and "Adding"
      And the row "Mart" reads "Member: Controllers are changed by hand", "Removing" and "—"
      And the page shows "Default from service needs"

    Scenario: A waiting change links to where it waits
      Given a membership matrix of two people and three groups
      When it is drawn
      Then the link "Kaja in storage: Adding (opens in a new tab)" has "href" set to "https://github.com/o/state/pull/7"
      And the link "Mart in docs-reviewers: Removing (opens in a new tab)" has "href" set to "https://github.com/o/state/pull/8"

    Scenario: Without onToggle the matrix only shows
      Given a membership matrix of two people and three groups, read only
      When it is drawn
      Then the page has 0 elements of the role "button"

    Scenario: Pressing a cell asks to add the person to the group
      Given a membership matrix of two people and three groups
      When it is drawn
      Then the button "Kaja in docs-reviewers" has "aria-pressed" set to "false"
      And the button "Kaja in docs-reviewers" is at least 44 px tall
      When the person clicks the button "Kaja in docs-reviewers"
      Then the result is "kaja docs true"

    Scenario: Pressing a member's cell asks to take the person out
      Given a membership matrix of two people and three groups
      When it is drawn
      And the person clicks the button "Kaja in operators"
      Then the result is "kaja operators false"

    Scenario: A fixed cell is no button and says why
      Given a membership matrix of two people and three groups
      When it is drawn
      Then there is no button "Mart in operators"
      And there is a button "Mart in storage"

    Scenario: The actions column shows only when a row has actions
      Given a membership matrix of two people and three groups
      When it is drawn
      Then there is a columnheader "Actions"
      And there is a button "Remove Mart"

  Rule: PendingTag

    Scenario: A pending change is a link that opens in a new tab
      Given a pending tag "1 change in review" for "https://github.com/o/state/pull/9"
      When it is drawn
      Then the link "1 change in review opens in a new tab" has "target" set to "_blank"
      And the link "1 change in review opens in a new tab" has "href" set to "https://github.com/o/state/pull/9"

  Rule: ConfirmByName for a removal

    Scenario: Removal words replace the cancel words
      Given a remove-by-name form for "kaja@example.org"
      When it is drawn
      And the person types "kaja@example.org" in the field "Type kaja@example.org to remove this person"
      And the person clicks the button "Remove now"
      Then the result is "remove kaja@example.org"
