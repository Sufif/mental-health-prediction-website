import { ScoreRing, formatScore } from "./ScoreRing";
import { ClayButton } from "./ui/ClayButton";
import { SCORE_RANGE } from "../config/formSchema";

interface Props {
  score: number;
  summary: { label: string; value: string }[];
  onAgain: () => void;
  onReset: () => void;
}

export function ResultCard({ score, summary, onAgain, onReset }: Props) {
  const fraction = SCORE_RANGE && SCORE_RANGE.max > SCORE_RANGE.min ? (score - SCORE_RANGE.min) / (SCORE_RANGE.max - SCORE_RANGE.min) : null;

  return (
    <div className="animate-pop clay clay-tint-lilac relative overflow-hidden p-6 sm:p-10" aria-live="polite">
      <div className="blob-3d absolute -right-10 -top-10 h-40 w-40 bg-gradient-to-br from-pink to-peach opacity-70" aria-hidden />
      <div className="blob-3d absolute -bottom-12 -left-8 h-36 w-36 bg-gradient-to-br from-mint to-sky opacity-70" aria-hidden />

      <div className="relative grid items-center gap-10 lg:grid-cols-[auto_1fr]">
        <ScoreRing score={score} fraction={fraction} />

        <div className="space-y-5">
          <span className="clay-sm clay-tint-mint inline-flex items-center gap-2 px-4 py-1.5 text-sm font-extrabold text-ink">
            ✨ Prediction complete
          </span>
          <h3 className="text-3xl font-bold text-ink sm:text-4xl">
            Your predicted Mental Health Score is <span className="text-lilac-deep">{formatScore(score)}</span>
          </h3>

          <div className="space-y-3 font-semibold leading-relaxed text-ink-soft">
            <p>
              This number was returned live by the trained machine learning model after reading the lifestyle and digital usage
              details you entered.
            </p>
            {SCORE_RANGE && fraction !== null ? (
              <p>
                In the dataset the model was built on, <code className="rounded-lg bg-white/70 px-1.5">Mental_Health_Score</code> ranges from{" "}
                <b className="text-ink">{SCORE_RANGE.min}</b> to <b className="text-ink">{SCORE_RANGE.max}</b>. The ring shows where your
                predicted value sits within that range ({Math.round(Math.max(0, Math.min(1, fraction)) * 100)}%).
              </p>
            ) : (
              <p>
                The ring is a visual only – it doesn’t imply a scale. The meaning of the number depends on how{" "}
                <code className="rounded-lg bg-white/70 px-1.5">Mental_Health_Score</code> was defined in the dataset.
              </p>
            )}
          </div>

          <div className="clay-sm flex gap-3 !rounded-2xl bg-white/60 p-4 text-sm font-bold text-ink">
            <span aria-hidden className="text-xl">💜</span>
            <p>
              This is a statistical estimate for learning purposes, not a medical diagnosis. If you’re worried about your
              wellbeing, please talk to a qualified health professional.
            </p>
          </div>

          <div className="flex flex-wrap gap-4 pt-1">
            <ClayButton onClick={onAgain}>🔁 Make another prediction</ClayButton>
            <ClayButton variant="light" onClick={onReset}>Clear all fields</ClayButton>
          </div>
        </div>
      </div>

      <details className="relative mt-8 rounded-3xl bg-white/50 p-4 text-sm font-bold text-ink">
        <summary className="cursor-pointer select-none">View the inputs that were sent</summary>
        <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
          {summary.map((s) => (
            <div key={s.label} className="flex justify-between gap-3 border-b border-lilac/40 py-1">
              <dt className="text-ink-soft">{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  );
}
