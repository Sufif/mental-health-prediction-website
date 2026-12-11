import { FIELD_MAP, PREDICT_METHOD, PREDICT_URL, RESPONSE_FIELD, API_BASE_URL } from "../config/api";
import { NUMERIC_FIELDS, OTHERS, type FormState } from "../config/formSchema";

export class ApiError extends Error {
  kind: "network" | "validation" | "server" | "response";
  details: string[];
  constructor(kind: ApiError["kind"], message: string, details: string[] = []) {
    super(message);
    this.kind = kind;
    this.details = details;
  }
}

const backendKey = (uiKey: string) => FIELD_MAP[uiKey] ?? uiKey;

/** Convert the form state into the JSON body the FastAPI endpoint expects. */
export function buildPayload(f: FormState): Record<string, string | number> {
  const body: Record<string, string | number> = {
    [backendKey("Age")]: Number(f.Age),
    [backendKey("Gender")]: f.Gender,
    [backendKey("Country")]: f.Country === OTHERS ? f.CountryOther : f.Country,
    [backendKey("Academic_Level")]: f.Academic_Level,
    [backendKey("Most_Used_Platform")]: f.Most_Used_Platform,
    [backendKey("Purpose_Of_Use")]: f.Purpose_Of_Use,
    [backendKey("Stress_Level")]: f.Stress_Level,
  };
  for (const spec of NUMERIC_FIELDS) {
    if (spec.key === "Age") continue;
    body[backendKey(spec.key)] = Number(f[spec.key as keyof FormState]);
  }
  return body;
}

const CANDIDATE_KEYS = [
  "predicted_mental_health_score",
  "Predicted_Mental_Health_Score",
  "mental_health_score",
  "Mental_Health_Score",
  "predicted_score",
  "prediction",
  "predictions",
  "score",
  "result",
  "output",
];

const toNum = (v: unknown): number | undefined => {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
  return undefined;
};

/** Pull the numeric score out of whatever shape the backend returned. Never fabricates a value. */
export function extractScore(data: unknown): number | undefined {
  const direct = toNum(data);
  if (direct !== undefined) return direct;
  if (Array.isArray(data)) return data.length ? extractScore(data[0]) : undefined;
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    const keys = [RESPONSE_FIELD, ...CANDIDATE_KEYS].filter(Boolean) as string[];
    for (const k of keys) {
      if (k in obj) {
        const n = extractScore(obj[k]);
        if (n !== undefined) return n;
      }
    }
  }
  return undefined;
}

function parseDetail(detail: unknown): string[] {
  if (typeof detail === "string") return [detail];
  if (Array.isArray(detail)) {
    return detail.map((d) => {
      if (d && typeof d === "object") {
        const o = d as { loc?: unknown[]; msg?: string };
        const field = Array.isArray(o.loc) ? o.loc.filter((p) => p !== "body").join(".") : "";
        return field ? `${field}: ${o.msg ?? "invalid value"}` : o.msg ?? JSON.stringify(d);
      }
      return String(d);
    });
  }
  return [];
}

export async function predict(payload: Record<string, string | number>): Promise<{ score: number; raw: unknown }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  let res: Response;
  try {
    res = await fetch(PREDICT_URL, {
      method: PREDICT_METHOD,
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch (e) {
    const aborted = e instanceof DOMException && e.name === "AbortError";
    throw new ApiError(
      "network",
      aborted
        ? "The prediction server took too long to respond."
        : `We couldn't reach the prediction server at ${API_BASE_URL}. Make sure the FastAPI backend is running and CORS allows this site.`,
    );
  } finally {
    clearTimeout(timer);
  }

  let data: unknown = null;
  const text = await res.text();
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    const details = parseDetail((data as { detail?: unknown } | null)?.detail);
    if (res.status === 422) throw new ApiError("validation", "The server didn't accept some of the values.", details);
    throw new ApiError("server", `The prediction server returned an error (HTTP ${res.status}).`, details);
  }

  const score = extractScore(data);
  if (score === undefined) {
    throw new ApiError(
      "response",
      "The server replied, but no numeric score was found in the response. Set VITE_RESPONSE_FIELD to the key that holds the score.",
    );
  }
  return { score, raw: data };
}
