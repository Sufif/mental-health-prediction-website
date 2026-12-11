export function SectionHeading({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <span className="clay-sm clay-tint-lilac inline-block px-5 py-1.5 text-sm font-extrabold uppercase tracking-wider text-lilac-deep">
        {eyebrow}
      </span>
      <h2 className="mt-5 text-4xl font-bold text-ink sm:text-5xl">{title}</h2>
      {text && <p className="mt-4 text-lg font-semibold leading-relaxed text-ink-soft">{text}</p>}
    </div>
  );
}
