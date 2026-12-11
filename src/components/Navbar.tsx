import { useEffect, useState } from "react";
import { cn } from "../utils/cn";

const LINKS = [
  { href: "#home", label: "Home" },
  { href: "#about", label: "About Project" },
  { href: "#prediction", label: "Prediction" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#contact", label: "Contact" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#home");

  useEffect(() => {
    const ids = LINKS.map((l) => l.href.slice(1));
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`));
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-[70] px-3 pt-3 sm:px-6 sm:pt-4">
      <nav className="clay mx-auto flex max-w-6xl items-center justify-between !rounded-full px-4 py-2.5 sm:px-6" aria-label="Main">
        <a href="#home" className="flex items-center gap-3" aria-label="MindClay home">
          <span className="blob-3d flex h-11 w-11 items-center justify-center bg-gradient-to-br from-pink to-lilac text-2xl">🧠</span>
          <span className="font-display text-xl font-bold text-ink">
            Mind<span className="text-lilac-deep">Clay</span>
          </span>
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                aria-current={active === l.href ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2 text-[0.95rem] font-extrabold text-ink-soft transition-all hover:-translate-y-0.5 hover:text-ink",
                  active === l.href && "bg-gradient-to-br from-[#e9e0ff] to-[#ffe3ef] text-ink shadow-[inset_0_2px_4px_#fff,0_4px_10px_rgba(143,116,240,.2)]",
                )}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <a href="#prediction" className="clay-btn !hidden !px-5 !py-2.5 !text-base lg:!inline-flex">Get Started</a>

        <button
          type="button"
          className="clay-sm flex h-11 w-11 items-center justify-center !rounded-full lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <svg className="h-6 w-6 text-ink" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>

      <div
        id="mobile-menu"
        className={cn(
          "clay mx-auto mt-3 max-w-6xl origin-top overflow-hidden !rounded-3xl transition-all duration-300 lg:hidden",
          open ? "max-h-96 scale-100 p-3 opacity-100" : "pointer-events-none max-h-0 scale-95 p-0 opacity-0",
        )}
      >
        <ul className="flex flex-col gap-1">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={() => setOpen(false)}
                tabIndex={open ? 0 : -1}
                className={cn("block rounded-2xl px-5 py-3 font-extrabold text-ink", active === l.href ? "bg-gradient-to-r from-lilac/50 to-pink/50" : "hover:bg-[#f3eeff]")}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
