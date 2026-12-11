import heroImg from "../assets/hero.jpg";
import { ClayLink } from "./ui/ClayButton";

function Floater({ className, children, delay = "0s" }: { className: string; children: React.ReactNode; delay?: string }) {
  return (
    <div
      className={`blob-3d animate-float absolute flex items-center justify-center text-3xl ${className}`}
      style={{ animationDelay: delay }}
      aria-hidden
    >
      {children}
    </div>
  );
}

export function Hero() {
  return (
    <section id="home" className="relative overflow-hidden px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-20">
      <Floater className="left-[4%] top-[10%] h-16 w-16 bg-gradient-to-br from-butter to-peach" delay="0.5s">🌙</Floater>
      <Floater className="right-[6%] top-[6%] hidden h-20 w-20 bg-gradient-to-br from-mint to-sky sm:flex" delay="1.5s">🌱</Floater>
      <Floater className="bottom-[8%] left-[46%] hidden h-14 w-14 bg-gradient-to-br from-pink to-lilac md:flex" delay="2.5s">💜</Floater>

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
        <div className="animate-rise text-center lg:text-left">
          <span className="clay-sm clay-tint-pink inline-flex items-center gap-2 px-5 py-2 text-sm font-extrabold text-ink">
            <span aria-hidden>🤖</span> Machine learning · Digital lifestyle · Wellbeing
          </span>
          <h1 className="mt-6 text-4xl font-bold leading-[1.1] text-ink sm:text-5xl xl:text-6xl">
            Understand Your <span className="bg-gradient-to-r from-lilac-deep to-pink-deep bg-clip-text text-transparent">Digital Lifestyle.</span>{" "}
            Predict Your Mental Health Score.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg font-semibold leading-relaxed text-ink-soft lg:mx-0">
            Discover how your digital habits, daily activities, sleep, and lifestyle patterns relate to your predicted mental
            health score using machine learning.
          </p>
          <div className="mt-9 flex flex-col items-stretch justify-center gap-4 sm:flex-row lg:justify-start">
            <ClayLink href="#prediction" large>🚀 Get Started</ClayLink>
            <ClayLink href="#about" large variant="light">🔍 Explore Project</ClayLink>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-lg animate-rise" style={{ animationDelay: "0.15s" }}>
          <div className="clay clay-tint-lilac animate-float-slow overflow-hidden !rounded-[3rem] p-3 sm:p-4">
            <img
              src={heroImg}
              alt="3D clay cartoon of a smiling smartphone character next to a happy brain with a heart"
              className="aspect-square w-full rounded-[2.3rem] object-cover"
              width={800}
              height={800}
            />
          </div>
          <div className="clay-sm absolute -left-3 bottom-10 flex items-center gap-2 !rounded-full px-4 py-2 text-sm font-extrabold text-ink animate-bob sm:-left-8">
            😴 Sleep
          </div>
          <div className="clay-sm absolute -right-2 top-12 flex items-center gap-2 !rounded-full px-4 py-2 text-sm font-extrabold text-ink animate-bob sm:-right-6" style={{ animationDelay: "1s" }}>
            📱 Screen time
          </div>
          <div className="clay-sm absolute -right-1 bottom-2 flex items-center gap-2 !rounded-full px-4 py-2 text-sm font-extrabold text-ink animate-bob sm:-right-4" style={{ animationDelay: "2s" }}>
            🏃 Activity
          </div>
        </div>
      </div>
    </section>
  );
}
