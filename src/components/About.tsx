import { SectionHeading } from "./SectionHeading";

const FEATURES = [
  { emoji: "🤖", title: "Machine Learning Powered", text: "A trained regression model turns your inputs into a numeric Mental Health Score.", tint: "clay-tint-lilac" },
  { emoji: "🌿", title: "Lifestyle-Based Prediction", text: "Sleep, activity, study time, stress and social platform habits are all part of the picture.", tint: "clay-tint-mint" },
  { emoji: "⚡", title: "Real-Time API Integration", text: "Every prediction is computed live by the FastAPI backend – nothing is pre-baked.", tint: "clay-tint-sky" },
  { emoji: "📊", title: "Data-Driven Insights", text: "Built on a real dataset of digital usage and lifestyle records to learn patterns.", tint: "clay-tint-peach" },
];

const FACTS = [
  { big: "5,000", small: "records", emoji: "🗂️" },
  { big: "13", small: "columns", emoji: "🧩" },
  { big: "Mental_Health_Score", small: "prediction target", emoji: "🎯" },
];

export function About() {
  return (
    <section id="about" className="relative px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="About the project"
          title="A friendly look at lifestyle & wellbeing"
          text="This project uses a trained machine learning regression model to predict a Mental Health Score from lifestyle and digital usage patterns."
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <article key={f.title} className={`clay clay-pressable ${f.tint} p-6`} style={{ animationDelay: `${i * 80}ms` }}>
              <div className="blob-3d animate-bob flex h-16 w-16 items-center justify-center bg-white/80 text-3xl" style={{ animationDelay: `${i * 0.4}s` }}>
                {f.emoji}
              </div>
              <h3 className="mt-5 text-xl font-bold text-ink">{f.title}</h3>
              <p className="mt-2 font-semibold leading-relaxed text-ink-soft">{f.text}</p>
            </article>
          ))}
        </div>

        <div className="clay mt-10 grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h3 className="text-3xl font-bold text-ink">About the dataset</h3>
            <p className="mt-3 font-semibold leading-relaxed text-ink-soft">
              The model learns from a tabular dataset describing each person’s demographics, social media habits, sleep, study,
              physical activity and stress level. The value it predicts is <b className="text-ink">Mental_Health_Score</b>.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {FACTS.map((f, i) => (
              <div key={f.small} className={`clay-sm clay-pressable p-5 text-center ${["clay-tint-pink", "clay-tint-sky", "clay-tint-mint"][i]}`}>
                <div className="text-3xl" aria-hidden>{f.emoji}</div>
                <div className={`mt-2 font-display font-bold text-ink ${f.big.length > 8 ? "text-lg break-words" : "text-4xl"}`}>{f.big}</div>
                <div className="text-sm font-extrabold uppercase tracking-wide text-ink-soft">{f.small}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
