import meta from "./projectMeta.json";
import { WORLD_COUNTRIES } from "../data/countries";

/** Exact categorical options requested for the form. */
export const GENDERS = ["Male", "Female"];
export const ACADEMIC_LEVELS = ["Undergraduate", "Graduate", "High School"];
export const PLATFORMS = [
  "Facebook",
  "LinkedIn",
  "Instagram",
  "Snapchat",
  "Twitter",
  "YouTube",
  "TikTok",
  "LINE",
  "KakaoTalk",
  "VKontakte",
  "WhatsApp",
  "WeChat",
];
export const PURPOSES = ["Networking", "Education", "Entertainment", "News"];
export const STRESS_LEVELS = ["Low", "Medium", "High", "Very High"];

export const OTHERS = "Others";

/** Top-10 countries come ONLY from the dataset (synced by the script). */
export const TOP_COUNTRIES: string[] = ((meta.dataset.topCountries ?? []) as string[]).slice(0, 10);

const datasetCountries = (meta.dataset.allCountries ?? []) as string[];
const pool: string[] = datasetCountries.length ? datasetCountries : WORLD_COUNTRIES;
export const OTHER_COUNTRIES: string[] = Array.from(new Set<string>(pool))
  .filter((c) => !TOP_COUNTRIES.includes(c))
  .sort((a, b) => a.localeCompare(b));

export const COUNTRY_OPTIONS = [...TOP_COUNTRIES, OTHERS];

export interface NumericSpec {
  key: string;
  label: string;
  unit?: string;
  min: number;
  max: number;
  step: number;
  integer: boolean;
  placeholder: string;
  hint: string;
  emoji: string;
  /** true when limits come from the dataset (synced), false when provisional */
  fromDataset: boolean;
}

interface Base {
  key: string;
  label: string;
  unit?: string;
  integer: boolean;
  step: number;
  /** physical lower bound that is always safe */
  floor: number;
  /** physical upper bound if one exists (e.g. 24h in a day) */
  ceil: number;
  placeholder: string;
  hint: string;
  emoji: string;
}

/**
 * Safe, non-statistical fallbacks (non-negative values; "hours per day" can't exceed 24).
 * When the dataset has been synced, its observed min/max REPLACE these.
 */
const BASES: Base[] = [
  { key: "Age", label: "Age", unit: "years", integer: true, step: 1, floor: 1, ceil: 120, placeholder: "e.g. 21", hint: "Your age in whole years", emoji: "🎂" },
  { key: "Avg_Daily_Usage_Hours", label: "Avg Daily Usage", unit: "hours / day", integer: false, step: 0.1, floor: 0, ceil: 24, placeholder: "e.g. 4.5", hint: "Average hours on social platforms per day", emoji: "📱" },
  { key: "Daily_Unlocks", label: "Daily Unlocks", unit: "unlocks / day", integer: true, step: 1, floor: 0, ceil: 1000, placeholder: "e.g. 60", hint: "How many times you unlock your phone a day", emoji: "🔓" },
  { key: "Study_Hours", label: "Study Hours", unit: "hours / day", integer: false, step: 0.1, floor: 0, ceil: 24, placeholder: "e.g. 3", hint: "Hours you study per day", emoji: "📚" },
  { key: "Physical_Activity_Hours", label: "Physical Activity", unit: "hours / day", integer: false, step: 0.1, floor: 0, ceil: 24, placeholder: "e.g. 1", hint: "Hours of exercise or movement per day", emoji: "🏃" },
  { key: "Sleep_Hours_Per_Night", label: "Sleep", unit: "hours / night", integer: false, step: 0.1, floor: 0, ceil: 24, placeholder: "e.g. 7.5", hint: "Average hours of sleep per night", emoji: "😴" },
];

type Range = { min: number; max: number; integer?: boolean };
const dsNumeric = (meta.dataset.numeric ?? {}) as Record<string, Range | undefined>;

export const NUMERIC_FIELDS: NumericSpec[] = BASES.map((b) => {
  const r = dsNumeric[b.key];
  const integer = r?.integer ?? b.integer;
  return {
    key: b.key,
    label: b.label,
    unit: b.unit,
    min: r ? r.min : b.floor,
    max: r ? r.max : b.ceil,
    step: integer ? 1 : b.step,
    integer,
    placeholder: b.placeholder,
    hint: b.hint,
    emoji: b.emoji,
    fromDataset: Boolean(r),
  };
});

export const numericSpec = (key: string) => NUMERIC_FIELDS.find((n) => n.key === key)!;

export const SCORE_RANGE: { min: number; max: number } | null = (meta.dataset.scoreRange as { min: number; max: number } | null) ?? null;

export interface FormState {
  Age: string;
  Gender: string;
  Country: string;
  CountryOther: string;
  Academic_Level: string;
  Most_Used_Platform: string;
  Purpose_Of_Use: string;
  Avg_Daily_Usage_Hours: string;
  Daily_Unlocks: string;
  Study_Hours: string;
  Physical_Activity_Hours: string;
  Sleep_Hours_Per_Night: string;
  Stress_Level: string;
}

export const EMPTY_FORM: FormState = {
  Age: "",
  Gender: "",
  Country: "",
  CountryOther: "",
  Academic_Level: "",
  Most_Used_Platform: "",
  Purpose_Of_Use: "",
  Avg_Daily_Usage_Hours: "",
  Daily_Unlocks: "",
  Study_Hours: "",
  Physical_Activity_Hours: "",
  Sleep_Hours_Per_Night: "",
  Stress_Level: "",
};
