import { useEffect, useId, useState } from "react";

interface Props {
  score: number;
  /** 0–1 position inside the dataset's score range; null when the range isn't known */
  fraction: number | null;
}

const R = 90;
const C = 2 * Math.PI * R;

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, ""));

/** Animated circular score indicator with a count-up number. */
export function ScoreRing({ score, fraction }: Props) {
  const gid = useId();
  const [progress, setProgress] = useState(0);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const dur = 1400;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(eased);
      setShown(score * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  const frac = fraction === null ? 1 : Math.max(0.02, Math.min(1, fraction));
  const offset = C * (1 - frac * progress);

  return (
    <div className="relative mx-auto h-64 w-64 sm:h-72 sm:w-72" role="img" aria-label={`Predicted Mental Health Score: ${fmt(score)}`}>
      <div className="clay absolute inset-0 !rounded-full" />
      <svg viewBox="0 0 220 220" className="absolute inset-0 h-full w-full -rotate-90 p-4">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff9ec6" />
            <stop offset="55%" stopColor="#b9a3ff" />
            <stop offset="100%" stopColor="#7fd8ff" />
          </linearGradient>
        </defs>
        <circle cx="110" cy="110" r={R} fill="none" stroke="#ece4ff" strokeWidth="22" />
        <circle
          cx="110" cy="110" r={R} fill="none" stroke={`url(#${gid})`} strokeWidth="22" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={offset}
          style={{ filter: "drop-shadow(0 6px 6px rgba(143,116,240,.35))" }}
        />
      </svg>
      <div className="absolute inset-[22%] flex flex-col items-center justify-center rounded-full bg-gradient-to-br from-white to-[#f3ecff] text-center shadow-[inset_0_-6px_12px_rgba(143,116,240,0.15),inset_0_4px_8px_#fff]">
        <span className="text-xs font-extrabold uppercase tracking-wider text-ink-soft">Predicted</span>
        <span className="font-display text-5xl font-bold leading-none text-ink sm:text-6xl">{fmt(Number(shown.toFixed(2)))}</span>
        <span className="mt-1 text-xs font-bold text-ink-soft">Mental Health Score</span>
      </div>
    </div>
  );
}

export { fmt as formatScore };
