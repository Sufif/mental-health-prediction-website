import { NUMERIC_FIELDS, OTHERS, type FormState } from "../config/formSchema";

export type FormErrors = Partial<Record<keyof FormState, string>>;

const REQUIRED_CATEGORICAL: { key: keyof FormState; label: string }[] = [
  { key: "Gender", label: "gender" },
  { key: "Country", label: "country" },
  { key: "Academic_Level", label: "academic level" },
  { key: "Most_Used_Platform", label: "most used platform" },
  { key: "Purpose_Of_Use", label: "purpose of use" },
  { key: "Stress_Level", label: "stress level" },
];

export function validateNumber(key: string, raw: string): string | undefined {
  const spec = NUMERIC_FIELDS.find((n) => n.key === key);
  if (!spec) return undefined;
  const v = raw.trim();
  if (v === "") return `Please enter your ${spec.label.toLowerCase()}.`;
  const n = Number(v);
  if (!Number.isFinite(n)) return "Please enter a valid number.";
  if (n < 0) return "This value can't be negative.";
  if (spec.integer && !Number.isInteger(n)) return "Please enter a whole number.";
  if (n < spec.min) return `Must be at least ${spec.min}${spec.unit ? " " + spec.unit : ""}.`;
  if (n > spec.max) return `Must be at most ${spec.max}${spec.unit ? " " + spec.unit : ""}.`;
  return undefined;
}

export function validateForm(f: FormState): FormErrors {
  const errors: FormErrors = {};
  for (const { key, label } of REQUIRED_CATEGORICAL) {
    if (!f[key]) errors[key] = `Please choose your ${label}.`;
  }
  if (f.Country === OTHERS && !f.CountryOther) errors.CountryOther = "Please search and select your country.";
  for (const spec of NUMERIC_FIELDS) {
    const msg = validateNumber(spec.key, f[spec.key as keyof FormState]);
    if (msg) errors[spec.key as keyof FormState] = msg;
  }
  return errors;
}
