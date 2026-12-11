import { useCallback, useEffect, useRef, useState } from "react";
import { Select } from "./ui/Select";
import { NumberField } from "./ui/NumberField";
import { ClayButton } from "./ui/ClayButton";
import { ResultCard } from "./ResultCard";
import { SectionHeading } from "./SectionHeading";
import {
  ACADEMIC_LEVELS, COUNTRY_OPTIONS, EMPTY_FORM, GENDERS, NUMERIC_FIELDS, OTHERS, OTHER_COUNTRIES,
  PLATFORMS, PURPOSES, STRESS_LEVELS, TOP_COUNTRIES, type FormState,
} from "../config/formSchema";
import { API_BASE_URL, META_SYNCED, PREDICT_PATH } from "../config/api";
import { validateForm, validateNumber, type FormErrors } from "../lib/validation";
import { ApiError, buildPayload, predict } from "../lib/api";

type Status = "idle" | "loading" | "success" | "error";

function Group({ title, emoji, tint, children }: { title: string; emoji: string; tint: string; children: React.ReactNode }) {
  return (
    <fieldset className={`clay-sm ${tint} relative p-5 sm:p-7`}>
      <legend className="sr-only">{title}</legend>
      <h3 className="mb-5 flex items-center gap-3 text-xl font-bold text-ink" aria-hidden>
        <span className="clay-sm flex h-11 w-11 items-center justify-center !rounded-2xl text-xl">{emoji}</span>
        {title}
      </h3>
      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

export function PredictionSection() {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [score, setScore] = useState<number | null>(null);
  const [apiError, setApiError] = useState<ApiError | null>(null);
  const [summary, setSummary] = useState<{ label: string; value: string }[]>([]);
  const topRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const set = useCallback(<K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => {
      const next = { ...f, [key]: value };
      if (key === "Country" && value !== OTHERS) next.CountryOther = "";
      return next;
    });
    setErrors((e) => {
      if (!e[key] && !(key === "Country" && e.CountryOther)) return e;
      const copy = { ...e };
      delete copy[key];
      if (key === "Country") delete copy.CountryOther;
      return copy;
    });
  }, []);

  const blurNumber = (key: keyof FormState) => {
    const msg = validateNumber(key, form[key]);
    setErrors((e) => {
      const copy = { ...e };
      if (msg) copy[key] = msg;
      else delete copy[key];
      return copy;
    });
  };

  const reset = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setApiError(null);
    setScore(null);
    setStatus("idle");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "loading") return;
    const errs = validateForm(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      setStatus("idle");
      setApiError(null);
      setTimeout(() => {
        const el = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        el?.focus({ preventScroll: true });
      }, 50);
      return;
    }

    setStatus("loading");
    setApiError(null);
    try {
      const payload = buildPayload(form);
      const { score } = await predict(payload);
      setScore(score);
      setSummary(Object.entries(payload).map(([label, value]) => ({ label, value: String(value) })));
      setStatus("success");
    } catch (err) {
      setApiError(err instanceof ApiError ? err : new ApiError("network", "Something unexpected went wrong. Please try again."));
      setStatus("error");
    }
  };

  // bring result / error into view
  useEffect(() => {
    if (status === "success" || status === "error") {
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [status]);

  const loading = status === "loading";
  const countryIsOther = form.Country === OTHERS;

  return (
    <section id="prediction" className="relative px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          eyebrow="Try it yourself"
          title="Predict your Mental Health Score"
          text="Fill in your lifestyle and digital usage details. Your answers are sent to the trained model running on the FastAPI backend, and the real prediction comes straight back."
        />

        <div ref={topRef} className="scroll-mt-24" />

        {import.meta.env.DEV && !META_SYNCED && (
          <div className="clay-sm mb-6 !rounded-2xl bg-[#fff6c9] p-4 text-sm font-bold text-ink">
            🛠️ <b>Dev note:</b> project metadata hasn’t been synced yet. Run{" "}
            <code>python scripts/sync_from_project.py --main backend/main.py --csv "Student Social Media And Mental Health Impact.csv"</code> so the top-10 countries, numeric
            limits and request field names come from your real files. Currently POSTing to{" "}
            <code>{API_BASE_URL}{PREDICT_PATH}</code>.
          </div>
        )}

        {status === "success" && score !== null ? (
          <ResultCard
            score={score}
            summary={summary}
            onAgain={() => { setStatus("idle"); setTimeout(() => topRef.current?.scrollIntoView({ behavior: "smooth" }), 30); }}
            onReset={reset}
          />
        ) : (
          <form ref={formRef} onSubmit={submit} noValidate className="clay relative space-y-6 p-4 sm:p-8" aria-busy={loading}>
            <Group title="About you" emoji="🧑‍🎓" tint="clay-tint-pink">
              <NumberField spec={NUMERIC_FIELDS[0]} value={form.Age} error={errors.Age} onChange={(v) => set("Age", v)} onBlur={() => blurNumber("Age")} />
              <Select label="Gender" emoji="🧬" options={GENDERS} value={form.Gender} onChange={(v) => set("Gender", v)} error={errors.Gender} />
              <Select
                label="Country" emoji="🌍" options={COUNTRY_OPTIONS} value={form.Country}
                onChange={(v) => set("Country", v)} error={errors.Country}
                placeholder="Choose your country"
                hint={TOP_COUNTRIES.length ? undefined : "Pick “Others” to search all countries."}
              />
              {countryIsOther ? (
                <div className="animate-pop">
                  <Select
                    label="Your country" emoji="🔎" options={OTHER_COUNTRIES} value={form.CountryOther}
                    onChange={(v) => set("CountryOther", v)} error={errors.CountryOther} searchable
                    searchPlaceholder="Search countries…" placeholder="Search & select your country"
                    emptyText="No country matches your search"
                  />
                </div>
              ) : null}
              <Select label="Academic Level" emoji="🎓" options={ACADEMIC_LEVELS} value={form.Academic_Level} onChange={(v) => set("Academic_Level", v)} error={errors.Academic_Level} />
            </Group>

            <Group title="Digital habits" emoji="📱" tint="clay-tint-sky">
              <Select label="Most Used Platform" emoji="💬" options={PLATFORMS} value={form.Most_Used_Platform} onChange={(v) => set("Most_Used_Platform", v)} error={errors.Most_Used_Platform} />
              <Select label="Purpose of Use" emoji="🎯" options={PURPOSES} value={form.Purpose_Of_Use} onChange={(v) => set("Purpose_Of_Use", v)} error={errors.Purpose_Of_Use} />
              {[1, 2].map((i) => {
                const s = NUMERIC_FIELDS[i];
                const k = s.key as keyof FormState;
                return <NumberField key={s.key} spec={s} value={form[k]} error={errors[k]} onChange={(v) => set(k, v)} onBlur={() => blurNumber(k)} />;
              })}
            </Group>

            <Group title="Daily lifestyle" emoji="🌿" tint="clay-tint-mint">
              {[3, 4, 5].map((i) => {
                const s = NUMERIC_FIELDS[i];
                const k = s.key as keyof FormState;
                return <NumberField key={s.key} spec={s} value={form[k]} error={errors[k]} onChange={(v) => set(k, v)} onBlur={() => blurNumber(k)} />;
              })}
              <Select label="Stress Level" emoji="😮‍💨" options={STRESS_LEVELS} value={form.Stress_Level} onChange={(v) => set("Stress_Level", v)} error={errors.Stress_Level} />
            </Group>

            {status === "error" && apiError && (
              <div role="alert" className="animate-pop clay-sm clay-tint-pink flex gap-4 p-5">
                <span className="text-4xl" aria-hidden>🫧</span>
                <div className="space-y-1 text-sm font-bold text-ink">
                  <p className="font-display text-lg font-semibold">Oops — we couldn’t get a prediction</p>
                  <p>{apiError.message}</p>
                  {apiError.details.length > 0 && (
                    <ul className="list-inside list-disc text-ink-soft">
                      {apiError.details.slice(0, 6).map((d, i) => <li key={i}>{d}</li>)}
                    </ul>
                  )}
                  <p className="text-ink-soft">Your answers are still here — try again in a moment.</p>
                </div>
              </div>
            )}

            {Object.keys(errors).length > 0 && (
              <p role="alert" className="text-center text-sm font-extrabold text-[#e0426f]">
                Please fix the highlighted fields above and try again.
              </p>
            )}

            <div className="flex flex-col items-center gap-4 pt-2 sm:flex-row sm:justify-center">
              <ClayButton type="submit" variant="pink" large disabled={loading} className="w-full sm:w-auto">
                {loading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-[3px] border-white/40 border-t-white" aria-hidden />
                    Predicting…
                  </>
                ) : (
                  <>🔮 Predict My Mental Health Score</>
                )}
              </ClayButton>
              <ClayButton type="button" variant="light" onClick={reset} disabled={loading} className="w-full sm:w-auto">
                ↺ Reset form
              </ClayButton>
            </div>

            {loading && (
              <div className="animate-pop absolute inset-0 z-[60] flex flex-col items-center justify-center gap-5 rounded-[32px] bg-white/80 backdrop-blur-sm" role="status">
                <div className="spinner-clay" />
                <div className="text-center">
                  <p className="font-display text-2xl font-semibold text-ink">Asking the model…</p>
                  <p className="font-semibold text-ink-soft">Your answers are being processed by the ML pipeline</p>
                </div>
                <div className="flex gap-3 text-3xl" aria-hidden>
                  {["🧠", "💤", "📱"].map((e, i) => (
                    <span key={e} className="animate-bob" style={{ animationDelay: `${i * 0.25}s` }}>{e}</span>
                  ))}
                </div>
              </div>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
