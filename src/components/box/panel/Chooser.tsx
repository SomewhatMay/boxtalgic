"use client";
import { useT } from "@/components/i18n/I18nProvider";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

export type ChooserOption = {
  key: string;
  title: string;
  /** Courier small-caps line under the title (scent notes). */
  notes?: string;
  /** One-line description or story. */
  meta?: string;
  /** Small Courier tags (a dish's spices). */
  tags?: string[];
  /** Lower-cased text the search matches against. */
  haystack: string;
  selected: boolean;
  onSelect: () => void;
};

export type ChooserGroup = { label: string; options: ChooserOption[] };

/** Case- and accent-insensitive form used for both the query and the haystack. */
export const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase();

function Row({ o }: { o: ChooserOption }) {
  const t = useT();
  return (
    <li className="border-b border-rule">
      <button
        type="button"
        onClick={o.onSelect}
        aria-pressed={o.selected}
        className={`grid w-full grid-cols-[22px_1fr] items-baseline gap-3 py-4 pe-3 ps-1 text-start transition-colors focus-visible:outline-1 focus-visible:outline-offset-[-1px] focus-visible:outline-ink ${
          o.selected ? "bg-linen" : "hover:bg-linen"
        }`}
      >
        <span aria-hidden className={`mt-[5px] block size-[11px] border border-ink ${o.selected ? "bg-ink" : ""}`} />
        <span className="min-w-0">
          <span className="flex items-baseline justify-between gap-3">
            {/* dir="auto": AI/house content may be in another script than the UI (English names in the Urdu UI). */}
            <span dir="auto" className="font-serif text-[22px] leading-tight">
              {o.title}
            </span>
            {o.selected && <span className="label shrink-0 text-ink">{t("options.selected")}</span>}
          </span>
          {o.notes && (
            <span dir="auto" className="mt-1.5 block rtl:text-right font-mono text-[15px] leading-[1.35] tracking-[0.02em] text-ink/60 [font-variant-caps:all-small-caps]">
              {o.notes}
            </span>
          )}
          {o.meta && (
            <span dir="auto" className="mt-1.5 block text-[14px] rtl:text-right leading-snug text-ink/75">
              {o.meta}
            </span>
          )}
          {o.tags && o.tags.length > 0 && (
            <span className="mt-2.5 flex flex-wrap gap-1.5">
              {o.tags.map((tag) => (
                <span key={tag} dir="auto" className="border border-rule bg-paper px-2 py-[3px] font-mono text-[11px] uppercase leading-none tracking-[0.04em] text-ink/80">
                  {tag}
                </span>
              ))}
            </span>
          )}
        </span>
      </button>
    </li>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <motion.svg
      aria-hidden
      width="12"
      height="8"
      viewBox="0 0 12 8"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      animate={{ rotate: open ? 180 : 0 }}
      transition={{ duration: 0.35, ease }}
      className="shrink-0"
    >
      <path d="M1 1.5l5 5 5-5" />
    </motion.svg>
  );
}

/**
 * Collapsed "choose a different …" disclosure: a button that expands a search box and grouped option rows.
 * Picking a row runs its onSelect, collapses the section and flashes `confirmText`.
 */
export function Chooser({
  buttonText,
  searchLabel,
  placeholder,
  emptyText,
  confirmText,
  groups,
}: {
  buttonText: string;
  searchLabel: string;
  placeholder: string;
  emptyText: string;
  confirmText: string;
  groups: ChooserGroup[];
}) {
  const t = useT();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [confirmed, setConfirmed] = useState(0); // bump to show the confirmation
  const toggle = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const q = fold(query.trim());
  const shown = useMemo(
    () => groups.map((g) => ({ ...g, options: q ? g.options.filter((o) => o.haystack.includes(q)) : g.options })).filter((g) => g.options.length > 0),
    [groups, q],
  );

  // Desktop: put the caret in the search box. Touch: don't pop the keyboard over the sheet.
  useEffect(() => {
    if (open && window.matchMedia("(pointer: fine)").matches) input.current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!confirmed) return;
    const timer = setTimeout(() => setConfirmed(0), 2600);
    return () => clearTimeout(timer);
  }, [confirmed]);

  const close = () => {
    setOpen(false);
    setQuery("");
    toggle.current?.focus({ preventScroll: true });
  };

  const choose = (o: ChooserOption) => {
    if (!o.selected) {
      o.onSelect();
      setConfirmed((n) => n + 1);
    }
    close();
  };

  // Escape: clear the search first, then collapse. Stop it here so the focus panel itself stays open.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Escape") return;
    e.stopPropagation();
    if (query) {
      setQuery("");
      input.current?.focus();
    } else close();
  };

  return (
    <div className="mt-10">
      <button
        ref={toggle}
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-region`}
        onClick={() => (open ? close() : (setOpen(true), setConfirmed(0)))}
        className={`btn w-full justify-between gap-4 px-6 ${open ? "bg-ink text-paper" : "bg-paper"}`}
      >
        <span className="text-start">{buttonText}</span>
        <Chevron open={open} />
      </button>

      <p aria-live="polite" className="h-0">
        <AnimatePresence>
          {confirmed > 0 && !open && (
            <motion.span
              key={confirmed}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.35, ease } }}
              exit={{ opacity: 0, transition: { duration: 0.4 } }}
              className="label mt-3 flex items-center gap-2 text-ink"
            >
              <svg aria-hidden width="12" height="10" viewBox="0 0 12 10" fill="none" stroke="currentColor" strokeWidth="1.4">
                <path d="M1 5.5l3.2 3L11 1.5" />
              </svg>
              {confirmText}
            </motion.span>
          )}
        </AnimatePresence>
      </p>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-region`}
            key="region"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1, transition: { height: { duration: 0.5, ease }, opacity: { duration: 0.35, delay: 0.1 } } }}
            exit={{ height: 0, opacity: 0, transition: { height: { duration: 0.4, ease }, opacity: { duration: 0.2 } } }}
            className="overflow-hidden"
            onKeyDown={onKeyDown}
          >
            <div className="pt-6">
              <div className="relative">
                <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" className="pointer-events-none absolute start-0 top-[9px] text-muted">
                  <circle cx="6.5" cy="6.5" r="5.5" />
                  <path d="M10.5 10.5L15 15" />
                </svg>
                <input
                  ref={input}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label={searchLabel}
                  placeholder={placeholder}
                  autoComplete="off"
                  spellCheck={false}
                  className={`block w-full appearance-none text-ellipsis rounded-none border-0 border-b border-rule bg-transparent pb-3 ps-7 pt-1 font-sans text-[15px] font-light leading-[1.5] text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-ink md:text-[16px] [&::-webkit-search-cancel-button]:hidden ${query ? "pe-9" : "pe-0"}`}
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      input.current?.focus();
                    }}
                    aria-label={t("panel.choose.clear")}
                    className="absolute end-0 top-0 grid size-9 place-items-center text-muted hover:text-ink"
                  >
                    <svg aria-hidden width="10" height="10" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.4">
                      <path d="M1 1l12 12M13 1L1 13" />
                    </svg>
                  </button>
                )}
              </div>

              {shown.length === 0 ? (
                <p className="mt-8 border-y border-rule py-8 text-center font-serif text-[22px] italic text-ink/70">{emptyText}</p>
              ) : (
                shown.map((g) => (
                  <Group key={g.label} label={g.label}>
                    {g.options.map((o) => (
                      <Row key={o.key} o={{ ...o, onSelect: () => choose(o) }} />
                    ))}
                  </Group>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h4 className="label border-b border-ink pb-2 text-muted">{label}</h4>
      <ul>{children}</ul>
    </section>
  );
}
