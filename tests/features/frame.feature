Feature: The frame of an app with many areas

  Rule: The top bar and the sidebar

    Scenario: The frame shows where the person is and where they can go
      Given a console frame on Maintenance's admin windows, its sidebar "full"
      When the frame is drawn
      Then the mark links to "/" as "Sustenaut, home"
      And the way back reads "Maintenance › Admin windows", its last part no heading
      And the areas are "Approvals, 1 needs attention", "Health, 2 need attention", "Maintenance"
      And "Maintenance" is the area being shown
      And the page is the main landmark

    Scenario: As icons, each area keeps its name
      Given a console frame on Maintenance's admin windows, its sidebar "icons"
      When the frame is drawn
      Then the areas are "Approvals, 1 needs attention", "Health, 2 need attention", "Maintenance"
      And no area's name is written out

    Scenario: Hidden, there is no list of areas
      Given a console frame on Maintenance's admin windows, its sidebar "hidden"
      When the frame is drawn
      Then there is no list of areas

    Scenario Outline: The sidebar button asks for the next state
      Given a console frame on Maintenance's admin windows, its sidebar "<now>", on a <device>
      When the person presses "<button>"
      Then the page is asked for the sidebar "<next>"

      Examples:
        | device | now    | button                        | next   |
        | laptop | full   | Show only the sidebar's icons | icons  |
        | laptop | icons  | Hide the sidebar              | hidden |
        | laptop | hidden | Show the sidebar              | full   |
        | phone  | full   | Hide the sidebar              | hidden |
        | phone  | icons  | Show the sidebar              | full   |

    Scenario: On a phone, a press beside the open sidebar puts it away
      Given a console frame on Maintenance's admin windows, its sidebar "full", on a phone
      When the person presses beside the sidebar
      Then the page is asked for the sidebar "hidden"

    Scenario: On a phone, Escape puts the open sidebar away, and the focus goes to its button
      Given a console frame on Maintenance's admin windows, its sidebar "full", on a phone
      When the person presses the key "Escape"
      Then the page is asked for the sidebar "hidden"
      And the focus is on "Hide the sidebar"

    Scenario Outline: No other key does, and Escape does nothing where the sidebar stands beside the page
      Given a console frame on Maintenance's admin windows, its sidebar "full", on a <device>
      When the person presses the key "<key>"
      Then the page is asked for nothing

      Examples:
        | device | key    |
        | phone  | a      |
        | laptop | Escape |

    Scenario Outline: On a phone the button says whether the sidebar is open
      Given a console frame on Maintenance's admin windows, its sidebar "<now>", on a <device>
      When the person presses the key "Tab"
      Then the button "<button>" says its sidebar is <said>

      Examples:
        | device | now    | button                        | said    |
        | phone  | full   | Hide the sidebar              | open    |
        | phone  | hidden | Show the sidebar              | closed  |
        | laptop | full   | Show only the sidebar's icons | neither |

    Scenario: A window made narrow is a phone's from then on
      Given a console frame on Maintenance's admin windows, its sidebar "icons", on a laptop
      When the window is made as narrow as a phone
      Then the button "Show the sidebar" says its sidebar is closed

  Rule: The account menu

    Scenario: The menu says who is signed in, their roles and what they can do
      Given an account menu for "kaja@example.eu" with the roles "Operator, Approver"
      When the person presses "Account"
      Then the panel says "kaja@example.eu", "Operator, Approver" and "Sign out"

    Scenario Outline: The menu closes when the person leaves it
      Given an account menu for "kaja@example.eu" with the roles "Operator, Approver"
      And the person has opened "Account"
      When the person <leaves>
      Then the panel is closed

      Examples:
        | leaves               |
        | presses Escape in it |
        | presses elsewhere    |
        | follows a link in it |

    Scenario: A press inside the menu keeps it open
      Given an account menu for "kaja@example.eu" with the roles "Operator, Approver"
      And the person has opened "Account"
      When the person presses on its text
      Then the panel says "kaja@example.eu", "Operator, Approver" and "Sign out"

    Scenario: Someone with no name and no role still gets a menu
      Given an account menu for "" with no roles
      When the person presses "Account"
      Then the panel shows no roles

  Rule: Finding an action

    Scenario Outline: Words find actions by title, area, help and other words, best first
      When the actions are searched for "<typed>"
      Then they are "<found>"

      Examples:
        | typed         | found                                                           |
        | open          | Open an admin window, See open signals, Freeze account changes  |
        | tunnel        | Open an admin window                                            |
        | signals open  | See open signals                                                |
        | maintenance   | Freeze account changes, Open an admin window                    |
        | tunnel freeze |                                                                 |

    Scenario Outline: Ctrl+K or the button opens it, ready to type
      Given an app with an action search
      When the person <opens>
      Then the search is open and its input has the focus

      Examples:
        | opens                   |
        | presses Ctrl+K          |
        | presses Cmd+K           |
        | presses Find an action  |

    Scenario: Another shortcut opens nothing
      Given an app with an action search
      When the person presses Ctrl+Shift+K
      Then the search is closed

    Scenario Outline: The keys move and go
      Given an app with an open action search
      When the person types "<typed>" and the keys "<keys>"
      Then the page goes to "<goes>"

      Examples:
        | typed  | keys                              | goes            |
        | tunnel | Enter                             | window.open     |
        | open   | ArrowDown Enter                   | signals.see     |
        | open   | ArrowDown ArrowUp ArrowUp Enter   | window.open     |
        | open   | ArrowDown ArrowDown ArrowDown ArrowUp Tab Enter | signals.see |

    Scenario: A press on a result goes there
      Given an app with an open action search
      When the person presses the result "See open signals"
      Then the page goes to "signals.see"

    Scenario: An action the person may not use says why and goes nowhere
      Given an app with an open action search
      When the person types "freeze" and the keys "Enter"
      Then the search is still open, saying "Needs the role Operator"

    Scenario: Nothing found says so
      Given an app with an open action search
      When the person types "teapot" and the keys "Enter"
      Then the search is still open, saying "No action matches "teapot"."

    Scenario Outline: It closes, and the focus goes back
      Given an app with an open action search
      When the person <closes> the search
      Then the search is closed
      And the focus is back on Find an action

      Examples:
        | closes         |
        | escapes        |
        | presses Close in |
        | presses beside |

    Scenario: A press inside the search keeps it open
      Given an app with an open action search
      When the person presses inside the search
      Then the search is open and its input has the focus

  Rule: What needs a person, and what runs

    Scenario: Each thing has the action that settles it
      Given two things that need the person
      When the list is drawn
      Then "A plan for notebooks is waiting" offers "Review the plan" at "/approvals/a1"
      And it never says "Nothing needs you."

    Scenario: With every source read and nothing found, it says so
      Given nothing that needs the person
      When the list is drawn
      Then it says "Nothing needs you."

    Scenario: With a source missing, an empty list never says that nothing needs you
      Given nothing that needs the person, and "Health" not read
      When the list is drawn
      Then it says "Health could not be read, so something there may need you."
      And it never says "Nothing needs you."

    Scenario: The bell counts what needs the person and lists what runs
      Given a bell with two things that need the person and an admin window opening
      When the person presses "Notifications, 2 need you"
      Then it links "A plan for notebooks is waiting" to "/approvals/a1"
      And it links "Admin window of auth" to "/maintenance/windows"

    Scenario Outline: The bell with little to say
      Given a bell with <what>
      When the person presses "<named>"
      Then it says "<said>"

      Examples:
        | what                        | named                      | said                                                        |
        | nothing                     | Notifications              | Nothing needs you.                                          |
        | nothing, and Health not read | Notifications             | Health could not be read, so something there may need you.  |
        | one thing                   | Notifications, 1 needs you | A plan for notebooks is waiting                             |

    Scenario: Work under way shows the step it is at, each step's state and its time
      Given an admin window that is opening
      When the work is drawn
      Then it is "running" at "Container started"
      And its steps read "Job made, done", "Container started, running", "Verdict read, waiting"
      And the step "Container started" says "its pod is Pending"

    Scenario: Failed work says why and offers to try again
      Given an admin window that did not close
      When the work is drawn
      Then it says "not closed: the API server said 403"
      And it offers "Close again"

    Scenario: Work with only a state draws only that
      Given a finished nightly
      When the work is drawn
      Then it is only a title and "done"
