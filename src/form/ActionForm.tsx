// A form for one action, described by the page and drawn here: always the same layout, errors,
// question before it goes on, and wait. The description says what is asked, never who may do it or
// what then happens: those stay in the page's own code (`blocked`, `onSubmit`).
import { useEffect, useRef, useState, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { Controller, useForm, type Control, type DefaultValues, type FieldValues, type Path } from "react-hook-form";
import { Button, Callout } from "../components/basics";
import { ConfirmDialog } from "../components/Dialog";
import { Field, FormSection } from "../components/Form";
import { MultiChoiceField } from "../components/Inputs";

export type ActionOption = string | { value: string; label: string };

type Asked<T extends FieldValues> = {
  name: Path<T>;
  label: string;
  /** Behind a help mark after the label. */
  help?: ReactNode;
  /** May be left empty; every other field must be filled in. */
  optional?: boolean;
  /** What is wrong with a value that is filled in, if anything. */
  check?: (value: never, values: T) => string | undefined;
};

/** One thing a form asks. Text comes without the spaces around it. */
export type ActionField<T extends FieldValues> = Asked<T> &
  (
    | { kind?: "text" | "email" | "lines"; placeholder?: string }
    /** A whole number, `min` and `max` included; null while it is empty. */
    | { kind: "number"; min: number; max: number }
    /** One of a list; an optional one offers `none` first. */
    | { kind: "choice"; options: ActionOption[]; none?: string }
    /** Any number of a list: the value is the array of those chosen. */
    | { kind: "choices"; options: ActionOption[] }
    /** The page's own input, for what no kind here draws. It gets its label, error and ids as any other. */
    | { kind: "own"; draw: (input: { value: unknown; onChange: (value: unknown) => void }) => ReactElement<object> }
  );

export type ActionFormText = {
  missing: string;
  noneChosen: string;
  noEmail: string;
  outside: (min: number, max: number) => string;
  choose: string;
  /** Beside the spinner while it goes on, when the question has no words of its own. */
  doing: string;
};
const english: ActionFormText = {
  missing: "Fill this in.",
  noneChosen: "Choose at least one.",
  noEmail: "This is not an email address.",
  outside: (min, max) => `Give a whole number from ${min} to ${max}.`,
  choose: "Choose one",
  doing: "In progress",
};

/** What the person is asked before the form goes on. */
export type ActionQuestion = {
  title: string;
  lines: string[];
  note?: ReactNode;
  confirm: string;
  /** Beside the spinner once it is confirmed, e.g. "Opening the window". */
  doing?: string;
  /** Beside the spinner once it is cancelled while it goes on, e.g. "Closing it again". Without it,
   *  what was confirmed can't be stopped, and Cancel waits. */
  stopping?: string;
};

const listed = (options: ActionOption[]) => options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
const empty = (value: unknown) =>
  value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0);

/** One of a list. A choice the list no longer offers, since another field changed it, is dropped:
 *  the person chooses again, and nothing is chosen for them. */
function Choice({
  value,
  onChange,
  options,
  none,
  required,
  ...rest
}: Omit<ComponentProps<"select">, "value" | "onChange"> & {
  value: string;
  onChange: (value: string) => void;
  options: ActionOption[];
  /** The words of the empty choice. */
  none: string;
}) {
  const all = listed(options);
  const offered = all.some((o) => o.value === value);
  useEffect(() => {
    if (!offered && value !== "") onChange("");
  }, [offered, value, onChange]);
  return (
    <select {...rest} aria-required={required} value={offered ? value : ""} onChange={(e) => onChange(e.target.value)}>
      {(!required || !offered) && <option value="">{none}</option>}
      {all.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function Drawn<T extends FieldValues>({
  field: f,
  control,
  text,
}: {
  field: ActionField<T>;
  control: Control<T>;
  text: ActionFormText;
}) {
  const wrong = (value: unknown, values: T) => {
    const said = typeof value === "string" ? value.trim() : value;
    if (empty(said)) return f.optional ? true : Array.isArray(said) ? text.noneChosen : text.missing;
    if (f.kind === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(said))) return text.noEmail;
    if (f.kind === "number" && !(Number.isInteger(said) && Number(said) >= f.min && Number(said) <= f.max))
      return text.outside(f.min, f.max);
    return f.check?.(said as never, values) ?? true;
  };
  return (
    <Controller
      name={f.name}
      control={control}
      rules={{ validate: wrong }}
      render={({ field: { value, onChange, ref, onBlur }, fieldState: { error } }) => {
        if (f.kind === "choices")
          return (
            <MultiChoiceField
              label={f.label}
              hint={f.help}
              error={error?.message}
              choices={listed(f.options)}
              value={value as string[]}
              onChange={onChange}
            />
          );
        const input = { ref, onBlur, "aria-required": !f.optional };
        const typed = {
          ...input,
          value: value as string,
          onChange: (e: { target: { value: string } }) => onChange(e.target.value),
        };
        return (
          <Field label={f.label} help={f.help} error={error?.message}>
            {f.kind === "own" ? (
              f.draw({ value, onChange })
            ) : f.kind === "choice" ? (
              <Choice
                {...input}
                required={!f.optional}
                value={value as string}
                onChange={onChange}
                options={f.options}
                none={f.optional ? (f.none ?? "") : text.choose}
              />
            ) : f.kind === "number" ? (
              <input
                {...input}
                type="number"
                inputMode="numeric"
                min={f.min}
                max={f.max}
                value={(value as number | null) ?? ""}
                onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
              />
            ) : f.kind === "lines" ? (
              <textarea rows={3} placeholder={f.placeholder} {...typed} />
            ) : (
              <input type={f.kind ?? "text"} placeholder={f.placeholder} {...typed} />
            )}
          </Field>
        );
      }}
    />
  );
}

/** A form for one action. Its button says why while the page has it `blocked`; pressed too early, the
 *  form names what is missing, field by field. With `ask`, a question lists what will happen and only
 *  its confirmation goes on. It waits for `onSubmit`, then starts afresh; when `onSubmit` rejects,
 *  the page is told and everything filled in stays. With the question's `stopping`, Cancel still works
 *  while it goes on: it aborts the `signal` that `onSubmit` was given, and the question stays until
 *  `onSubmit` settles, so that the page can undo what it had begun. What was filled in stays then too. */
export function ActionForm<T extends FieldValues>({
  title,
  help,
  start,
  fields,
  submit,
  blocked,
  check,
  ask,
  onSubmit,
  onRefused,
  text,
}: {
  title: string;
  help?: ReactNode;
  /** Every field's value when the form opens. Read once: when it changes later, give the form a `key` that changes too. */
  start: T;
  /** What it asks; a function when that depends on what is filled in so far. */
  fields: ActionField<T>[] | ((values: T) => ActionField<T>[]);
  /** The button's words. */
  submit: string;
  /** Why the action can't be done now, or by this person. */
  blocked?: string;
  /** What is wrong with the values together, once each is right by itself. */
  check?: (values: T) => string | undefined;
  ask?: (values: T) => ActionQuestion;
  /** Does it. Once `signal` is aborted, it stops, undoes what it had begun and then resolves, or
   *  rejects with the reason it could not. */
  onSubmit: (values: T, signal: AbortSignal) => Promise<void>;
  onRefused: (e: unknown) => void;
  text?: Partial<ActionFormText>;
}) {
  const { control, handleSubmit, reset, watch } = useForm<T>({ defaultValues: start as DefaultValues<T> });
  const [asked, setAsked] = useState<T>();
  const [busy, setBusy] = useState(false);
  const running = useRef<AbortController>(null);
  const [stopping, setStopping] = useState(false);
  const [wrong, setWrong] = useState<string>();
  const words = { ...english, ...text };
  const now = watch();
  const all = typeof fields === "function" ? fields(now) : fields;
  const go = async (values: T) => {
    const { signal } = (running.current = new AbortController());
    setBusy(true);
    try {
      await onSubmit(values, signal);
      if (!signal.aborted) reset();
    } catch (e) {
      if (!signal.aborted || e !== signal.reason) onRefused(e);
    } finally {
      setBusy(false);
      setStopping(false);
      setAsked(undefined);
    }
  };
  const filled = (said: T) => {
    const values = Object.fromEntries(
      Object.entries(said).map(([name, value]) => [name, typeof value === "string" ? value.trim() : value]),
    ) as T;
    const together = check?.(values);
    setWrong(together);
    if (together) return;
    if (ask) setAsked(values);
    else void go(values);
  };
  const question = asked && ask?.(asked);
  const cancel = () => {
    if (!busy) return setAsked(undefined);
    setStopping(true);
    running.current?.abort();
  };
  return (
    <>
      <form
        noValidate
        aria-label={title}
        className="max-w-xl"
        onSubmit={(e) => void handleSubmit(filled, () => setWrong(undefined))(e)}
      >
        <FormSection legend={title} hint={help}>
          {all.map((field) => (
            <Drawn key={field.name} field={field} control={control} text={words} />
          ))}
          {wrong && <Callout tone="danger">{wrong}</Callout>}
          <span>
            <Button type="submit" variant="primary" why={blocked ?? ""} disabled={busy}>
              {submit}
            </Button>
          </span>
        </FormSection>
      </form>
      <ConfirmDialog
        open={question !== undefined}
        title={question?.title}
        confirm={question?.confirm ?? ""}
        busy={busy}
        doing={(stopping ? question?.stopping : question?.doing) ?? words.doing}
        stoppable={question?.stopping !== undefined && !stopping}
        onConfirm={() => void go(asked!)}
        onCancel={cancel}
      >
        <ul className="m-0 flex list-disc flex-col gap-1 pl-5">
          {question?.lines.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
        {question?.note && <p className="m-0 text-sm text-muted">{question.note}</p>}
      </ConfirmDialog>
    </>
  );
}
