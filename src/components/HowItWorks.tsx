import { SectionHeading } from "./SectionHeading";
import s1 from "../assets/step1.jpg";
import s2 from "../assets/step2.jpg";
import s3 from "../assets/step3.jpg";
import s4 from "../assets/step4.jpg";

const STEPS = [
  { img: s1, title: "You share your habits", text: "User enters lifestyle and digital usage information.", tint: "clay-tint-pink", alt: "Cartoon character filling in a form on a tablet" },
  { img: s2, title: "We check your answers", text: "Frontend validates the information.", tint: "clay-tint-mint", alt: "Cartoon shield with a check mark and magnifying glass" },
  { img: s3, title: "The API does the work", text: "FastAPI processes the request using the trained ML pipeline.", tint: "clay-tint-sky", alt: "Cartoon server robot with a cloud and gears" },
  { img: s4, title: "You get your score", text: "The model returns the predicted Mental Health Score.", tint: "clay-tint-peach", alt: "Cartoon brain holding a score gauge" },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow="How it works" title="From your habits to a score in four steps" />
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className={`clay clay-pressable ${s.tint} relative flex flex-col p-4 pb-7`}>
              <span className="blob-3d absolute -left-3 -top-3 z-10 flex h-12 w-12 items-center justify-center bg-gradient-to-br from-lilac to-lilac-deep font-display text-xl font-bold text-white">
                {i + 1}
              </span>
              <img src={s.img} alt={s.alt} loading="lazy" className="aspect-square w-full rounded-3xl object-cover shadow-[inset_0_0_0_3px_rgba(255,255,255,.6)]" />
              <h3 className="mt-5 px-2 text-xl font-bold text-ink">{s.title}</h3>
              <p className="mt-2 px-2 font-semibold leading-relaxed text-ink-soft">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
