import type { ReactNode } from "react";

interface Props {
  label: string;
  emoji?: string;
  unit?: string;
  hint?: string;
  error?: string;
  errId?: string;
  htmlFor?: string;
  children: ReactNode;
}

/** Shared label / hint / error wrapper for every form control. */
export function FieldShell({ label, emoji, unit, hint, error, errId, htmlFor, children }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className="flex items-center gap-2 text-sm font-extrabold text-ink">
        {emoji && (
          <span className="clay-sm flex h-8 w-8 items-center justify-center !rounded-xl text-base" aria-hidden>
            {emoji}
          </span>
        )}
        <span>{label}</span>
        {unit && <span className="ml-auto rounded-full bg-[#efe8ff] px-2.5 py-0.5 text-xs font-bold text-ink-soft">{unit}</span>}
      </label>
      {children}
      {error ? (
        <p id={errId} role="alert" className="flex items-start gap-1.5 text-sm font-bold text-[#e0426f]">
          <span aria-hidden>⚠️</span> {error}
        </p>
      ) : hint ? (
        <p className="text-xs font-semibold text-ink-soft">{hint}</p>
      ) : null}
    </div>
  );
}
