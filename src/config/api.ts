import meta from "./projectMeta.json";

/**
 * Backend connection settings.
 *
 * Everything here is overridable WITHOUT touching code:
 *   - VITE_API_BASE_URL       base URL of the FastAPI server  (default http://localhost:8000)
 *   - VITE_PREDICT_PATH       prediction route                 (default: value synced from main.py, else /predict)
 *   - VITE_RESPONSE_FIELD     key holding the score in the JSON response (optional)
 *
 * Run `python scripts/sync_from_project.py --main <main.py> --csv <data.csv>`
 * to read the real route, request field names and response key from your project.
 */
const env = import.meta.env as Record<string, string | undefined>;

const clean = (v?: string) => (v && v.trim() ? v.trim() : undefined);

export const API_BASE_URL = (clean(env.VITE_API_BASE_URL) ?? "http://localhost:8000").replace(/\/+$/, "");

export const PREDICT_PATH = clean(env.VITE_PREDICT_PATH) ?? meta.api.predictPath ?? "/predict";

export const PREDICT_METHOD = (meta.api.method ?? "POST").toUpperCase();

export const RESPONSE_FIELD = clean(env.VITE_RESPONSE_FIELD) ?? meta.api.responseField ?? undefined;

/** UI field name -> backend JSON key. Identity unless the sync script found a different spelling. */
export const FIELD_MAP: Record<string, string> = (meta.api.fieldMap ?? {}) as Record<string, string>;

export const PREDICT_URL = `${API_BASE_URL}${PREDICT_PATH.startsWith("/") ? "" : "/"}${PREDICT_PATH}`;

export const META_SYNCED = Boolean((meta as { synced?: boolean }).synced);
