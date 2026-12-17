import { Field } from "@/components/forms/field";
import { NativeSelect } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";

/** One change at a time: the control that is being saved, by its own id, and what it sends. */
export type Write = (id: string, action: () => Promise<void>) => void;
/** What a table of the control page is handed: its rows, whether a change is out, and the writer. */
export type TableProps<T> = { rows: readonly T[]; busy: boolean; write: Write };

/** A switch in a table cell: its name is hidden from sight (the column and the row say it). */
export function CellSwitch({
  id,
  name,
  checked,
  disabled,
  onChange,
}: {
  id: string;
  name: string;
  checked: boolean;
  disabled: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <Field
      id={id}
      label={<span className="sr-only">{name}</span>}
      required={false}
      refusal={null}
      layout="inline"
    >
      {(control) => (
        <Switch
          {...control}
          data-testid={id}
          aria-label={name}
          checked={checked}
          disabled={disabled}
          onCheckedChange={onChange}
        />
      )}
    </Field>
  );
}

/** A select in a table cell, named the same way. */
export function CellSelect({
  id,
  name,
  value,
  options,
  disabled,
  onChange,
}: {
  id: string;
  name: string;
  value: string;
  options: readonly { value: string; label: string }[];
  disabled: boolean;
  onChange: (next: string) => void;
}) {
  return (
    <Field
      id={id}
      label={<span className="sr-only">{name}</span>}
      required={false}
      refusal={null}
      layout="inline"
    >
      {(control) => (
        <NativeSelect
          {...control}
          data-testid={id}
          aria-label={name}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect>
      )}
    </Field>
  );
}
