// @sustenaut/ui: presentation only. Components take data and callbacks as props; they never
// fetch, store or decide anything. Styled with Tailwind: the app imports "@sustenaut/ui/theme.css"
// after "tailwindcss" (see README.md).
export { cn } from "./cn";
export { Button, Callout, ExternalIcon, Panel, Stat, Tag } from "./components/basics";
export type { ButtonProps, Tone } from "./components/basics";
export { LinkCard, OutLink } from "./components/Links";
export { PausedNotice, pauseEnd, Spinner } from "./components/Waiting";
export type { PauseText } from "./components/Waiting";
export { DangerAction } from "./components/Danger";
export { Stepper } from "./components/Stepper";
export type { Step } from "./components/Stepper";
export { Meter } from "./components/Meter";
export { ChoiceGroup, Field, FieldError, FormSection, inputClass } from "./components/Form";
export type { Choice } from "./components/Form";
export {
  CheckboxField,
  DateRangeField,
  FieldGroup,
  MultiChoiceField,
  NumberField,
  RangeField,
} from "./components/Inputs";
export type { DateRange } from "./components/Inputs";
export { CellInput, TableField } from "./components/TableField";
export type { CellChoice, CellType, TableFieldColumn, TableRow } from "./components/TableField";
export { Tabs } from "./components/Tabs";
export { HelpTip, WarningIcon } from "./components/Icons";
export { FilterBar, FilterMenu } from "./components/Filters";
export type { Tab } from "./components/Tabs";
export { Distribution } from "./components/Distribution";
export { Presence } from "./components/Presence";
export type { PresenceGroup } from "./components/Presence";
// react-hook-form bindings: the page owns useForm and its rules; these connect fields and show errors.
export { ChoiceField, Form, TextField } from "./form/bindings";
// A whole form for one action, described by the page.
export { ActionForm } from "./form/ActionForm";
export type { ActionField, ActionFormText, ActionOption, ActionQuestion } from "./form/ActionForm";
export { DataTable, Disclosure, LinkList, PageHeading, TagLink } from "./components/Content";
export type { Column, LinkItem } from "./components/Content";
export { LocaleMenu } from "./components/LocaleMenu";
export type { LocaleOption } from "./components/LocaleMenu";
// An app's frame and the dashboard's building blocks.
export { AppShell, SideNav } from "./components/Shell";
export type { NavItem, NavSection } from "./components/Shell";
export { StepList } from "./components/StepList";
export type { StepItem } from "./components/StepList";
export { LaunchTile } from "./components/LaunchTile";
export { CapabilityMatrix } from "./components/CapabilityMatrix";
export type { CapabilityCell, CapabilityRow } from "./components/CapabilityMatrix";
export { DeviceList } from "./components/DeviceList";
export type { Device } from "./components/DeviceList";
export { UnlockList } from "./components/UnlockList";
export type { Unlock } from "./components/UnlockList";
export { AccountChip, ActionIcon, MenuButton, RowActions } from "./components/Menus";
export type { MenuItem } from "./components/Menus";
// The convergence engine's live run page.
export {
  ConfirmByName,
  Journal,
  MachineStrip,
  ModeSwitch,
  NeedRow,
  NeedTable,
  RunHeader,
  StateBadge,
  StopLabel,
} from "./components/LiveRun";
export type { JournalEntry, NeedMode, NeedState, RunAction, StopClass } from "./components/LiveRun";
// Who is in which group, and changes waiting for review.
export { MembershipMatrix, PendingTag } from "./components/Membership";
export type { MembershipCell, MembershipRow, MembershipText } from "./components/Membership";
// Pages with levels, long lists and questions to confirm; the team access page's matrix.
export { Breadcrumbs, Pager } from "./components/Navigation";
export type { Crumb } from "./components/Navigation";
export { DotMatrix } from "./components/DotMatrix";
export type { DotRow } from "./components/DotMatrix";
export { ConfirmDialog } from "./components/Dialog";
// The frame of an app with many areas (the console): top bar, sidebar, action search, bell,
// account menu, and how far a piece of work is.
export { AccountMenu, BarPanel, ConsoleFrame, DarkModeSwitch, LineIcon, nextSidebar } from "./components/Frame";
export type { AreaIconName, DarkModeText, FrameArea, FrameText, SidebarMode } from "./components/Frame";
export { ActionSearch, findActions } from "./components/ActionSearch";
export type { ActionSearchText, FoundAction } from "./components/ActionSearch";
export { AttentionBell, AttentionList, OperationStatus } from "./components/Attention";
export type { AttentionItem, AttentionText, Operation, OperationState, OperationStep } from "./components/Attention";
// A person's address as a path segment, and back (vectors in slug-vectors.json, shared with the engine).
export { emailOf, slugOf } from "./slug";
