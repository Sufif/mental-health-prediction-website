import { useId } from "react";
import type { KeyboardEvent } from "react";
import type { NumericSpec } from "../../config/formSchema";
import { FieldShell } from "./FieldShell";

interface Props {
  spec: NumericSpec;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  onBlur: () => void;
}

/** Numeric-only input with min/max/step taken from the field spec. */
export function NumberField({ spec, value, error, onChange, onBlur }: Props) {
  const uid = useId();
  const errId = `${uid}-err`;

  // block characters that never belong in these values (minus, plus, exponent, and decimal point for integers)
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const blocked = ["-", "+", "e", "E"];
    if (spec.integer) blocked.push(".", ",");
    if (blocked.includes(e.key)) e.preventDefault();
  };

  const range = `${spec.min}–${spec.max}`;
  return (
    <FieldShell
      label={spec.label}
      emoji={spec.emoji}
      unit={spec.unit}
      hint={`${spec.hint} (${range})`}
      error={error}
      errId={errId}
      htmlFor={uid}
    >
      <input
        id={uid}
        type="number"
        inputMode={spec.integer ? "numeric" : "decimal"}
        min={spec.min}
        max={spec.max}
        step={spec.step}
        value={value}
        placeholder={spec.placeholder}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
        onWheel={(e) => (e.target as HTMLInputElement).blur()}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errId : undefined}
        className="clay-input"
      />
    </FieldShell>
  );
}
