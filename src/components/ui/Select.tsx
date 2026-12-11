import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { cn } from "../../utils/cn";
import { FieldShell } from "./FieldShell";

interface SelectProps {
  label: string;
  emoji?: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  error?: string;
  hint?: string;
  disabled?: boolean;
  emptyText?: string;
}

/**
 * Real, accessible dropdown (WAI-ARIA combobox + listbox).
 * - Click / tap to open, click outside or Esc to close
 * - Arrow keys, Home/End, Enter, Space, Tab, type-ahead
 * - Optional search box for long lists
 * - Animated open/close, flips upward when there's no room below
 */
export function Select({
  label,
  emoji,
  options,
  value,
  onChange,
  placeholder = "Select an option",
  searchable = false,
  searchPlaceholder = "Type to search…",
  error,
  hint,
  disabled,
  emptyText = "No matches found",
}: SelectProps) {
  const uid = useId();
  const listId = `${uid}-list`;
  const errId = `${uid}-err`;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [flip, setFlip] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typeBuf = useRef({ text: "", t: 0 });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return searchable && q ? options.filter((o) => o.toLowerCase().includes(q)) : options;
  }, [options, query, searchable]);

  const openMenu = useCallback(() => {
    if (disabled) return;
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      const below = window.innerHeight - rect.bottom;
      setFlip(below < 330 && rect.top > below);
    }
    setQuery("");
    const idx = options.indexOf(value);
    setActive(idx >= 0 ? idx : 0);
    setOpen(true);
  }, [disabled, options, value]);

  const closeMenu = useCallback((refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  }, []);

  const choose = useCallback(
    (opt: string) => {
      onChange(opt);
      closeMenu();
    },
    [onChange, closeMenu],
  );

  // focus search box when opened
  useEffect(() => {
    if (open && searchable) {
      const t = setTimeout(() => searchRef.current?.focus({ preventScroll: true }), 30);
      return () => clearTimeout(t);
    }
  }, [open, searchable]);

  // close on outside pointer
  useEffect(() => {
    if (!open) return;
    const handler = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [open]);

  // keep active option visible
  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.children[active] as HTMLElement | undefined;
    el?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  // keep active index in bounds while filtering
  useEffect(() => {
    setActive((a) => Math.min(a, Math.max(filtered.length - 1, 0)));
  }, [filtered.length]);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (disabled) return;
    const isSearch = e.target === searchRef.current;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!open) return openMenu();
        setActive((a) => (a + 1) % Math.max(filtered.length, 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!open) return openMenu();
        setActive((a) => (a - 1 + filtered.length) % Math.max(filtered.length, 1));
        break;
      case "Home":
        if (open && !isSearch) { e.preventDefault(); setActive(0); }
        break;
      case "End":
        if (open && !isSearch) { e.preventDefault(); setActive(Math.max(filtered.length - 1, 0)); }
        break;
      case "Enter":
        e.preventDefault();
        if (!open) openMenu();
        else if (filtered[active]) choose(filtered[active]);
        break;
      case " ":
        if (isSearch) return; // allow spaces in search
        e.preventDefault();
        if (!open) openMenu();
        else if (!searchable && filtered[active]) choose(filtered[active]);
        break;
      case "Escape":
        if (open) { e.preventDefault(); closeMenu(); }
        break;
      case "Tab":
        if (open) setOpen(false);
        break;
      default:
        // type-ahead for non-searchable lists
        if (!searchable && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const now = Date.now();
          const b = typeBuf.current;
          b.text = now - b.t > 700 ? e.key.toLowerCase() : b.text + e.key.toLowerCase();
          b.t = now;
          const start = open ? active : Math.max(options.indexOf(value), -1);
          const ordered = [...options.slice(start + 1), ...options.slice(0, start + 1)];
          const match = ordered.find((o) => o.toLowerCase().startsWith(b.text));
          if (match) {
            const i = options.indexOf(match);
            if (open) setActive(i);
            else onChange(match);
          }
        }
    }
  };

  return (
    <FieldShell label={label} emoji={emoji} error={error} hint={hint} errId={errId} htmlFor={`${uid}-btn`}>
      <div ref={rootRef} className={cn("relative", open && "z-40")}>
        <button
          ref={triggerRef}
          id={`${uid}-btn`}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errId : undefined}
          aria-activedescendant={open && !searchable && filtered[active] ? `${uid}-opt-${active}` : undefined}
          disabled={disabled}
          onClick={() => (open ? closeMenu(false) : openMenu())}
          onKeyDown={onKeyDown}
          className={cn(
            "clay-input flex items-center justify-between gap-3 text-left",
            open && "!border-lilac-deep !bg-white",
            disabled && "cursor-not-allowed opacity-60",
          )}
        >
          <span className={cn("truncate", !value && "font-semibold text-[#a9a3cc]")}>{value || placeholder}</span>
          <svg
            className={cn("h-5 w-5 shrink-0 text-lilac-deep transition-transform duration-300", open && "rotate-180")}
            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>

        <div
          data-open={open}
          className={cn(
            "dd-panel clay absolute left-0 right-0 z-50 overflow-hidden !rounded-3xl p-2",
            flip ? "bottom-full mb-3 !origin-bottom" : "top-full mt-3",
          )}
        >
          {searchable && (
            <div className="relative p-1 pb-2">
              <svg className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-[60%] text-lilac-deep" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" aria-hidden>
                <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
              </svg>
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setActive(0); }}
                onKeyDown={onKeyDown}
                placeholder={searchPlaceholder}
                aria-label={`Search ${label}`}
                aria-controls={listId}
                aria-activedescendant={open && filtered[active] ? `${uid}-opt-${active}` : undefined}
                autoComplete="off"
                tabIndex={open ? 0 : -1}
                className="clay-input !rounded-2xl !py-2.5 !pl-10 !text-base"
              />
            </div>
          )}
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={label}
            className="scroll-soft max-h-60 overflow-y-auto overscroll-contain"
          >
            {filtered.length === 0 && (
              <li className="px-4 py-3 text-sm font-semibold text-ink-soft" role="presentation">{emptyText}</li>
            )}
            {filtered.map((opt, i) => {
              const selected = opt === value;
              return (
                <li
                  key={opt}
                  id={`${uid}-opt-${i}`}
                  role="option"
                  aria-selected={selected}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(opt)}
                  onMouseMove={() => active !== i && setActive(i)}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-2 rounded-2xl px-4 py-3 font-bold transition-colors",
                    i === active && "bg-[#efe8ff]",
                    selected && "bg-gradient-to-r from-lilac to-pink text-ink",
                  )}
                >
                  <span className="truncate">{opt}</span>
                  {selected && (
                    <svg className="h-5 w-5 shrink-0 text-ink" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="m5 12 5 5L20 7" />
                    </svg>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </FieldShell>
  );
}
