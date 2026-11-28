"use client";
import { useLocale, useT } from "@/components/i18n/I18nProvider";
import { motion } from "framer-motion";
import { useState, type ReactNode } from "react";
import { SCENTS } from "@/lib/scents";
import type { Box, Candle } from "@/lib/types";
import type { Item } from "./helpers";
import { Chooser, fold, type ChooserOption } from "./panel/Chooser";

const ease = [0.22, 1, 0.36, 1] as const;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h3 className="label text-muted">{title}</h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Rows({ items }: { items: string[] }) {
  return (
    <ul className="border-t border-rule">
      {items.map((it, i) => (
        <li key={i} className="border-b border-rule py-3 text-[16px] leading-snug">
          {it}
        </li>
      ))}
    </ul>
  );
}

function StampImage({ src, alt }: { src?: string; alt: string }) {
  const t = useT();
  const [failed, setFailed] = useState(false);
  return (
    <div className="border border-rule bg-linen p-6">
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} onError={() => setFailed(true)} className="mx-auto max-h-[46vh] w-auto object-contain shadow-[0_1px_0_#dadad6]" />
      ) : (
        <div className="grid aspect-[4/5] place-items-center bg-fog">
          <span className="label text-muted">{t("panel.stamp.unavailable")}</span>
        </div>
      )}
    </div>
  );
}

function RecipeChooser({ box, onChange }: { box: Box; onChange: (b: Box) => void }) {
  const t = useT();
  const others = (box.recipeOptions ?? []).filter((o) => o.recipe.title !== box.recipe.title);
  if (others.length === 0) return null;
  const options: ChooserOption[] = others.map((o, i) => ({
    key: `r${i}-${o.recipe.title}`,
    title: o.recipe.title,
    meta: o.recipe.story,
    tags: o.spices.map((s) => s.name),
    haystack: fold([o.recipe.title, o.recipe.story, ...o.spices.map((s) => s.name), ...o.recipe.ingredientsToBuy].join(" ")),
    selected: false,
    onSelect: () => onChange({ ...box, recipe: o.recipe, spices: o.spices }), // spices travel with their recipe
  }));
  return (
    <Chooser
      buttonText={t("panel.choose.dish")}
      searchLabel={t("panel.choose.dishSearchLabel")}
      placeholder={t("panel.choose.dishPlaceholder")}
      emptyText={t("panel.choose.noDishes")}
      confirmText={t("panel.choose.dishUpdated")}
      groups={[{ label: t("panel.choose.recommended"), options }]}
    />
  );
}

const tiers = (c: Candle) =>
  [c.notes.top, c.notes.heart, c.notes.base]
    .map((n) => n.join(", "))
    .filter(Boolean)
    .join(" · ");

function CandleChooser({ box, onChange }: { box: Box; onChange: (b: Box) => void }) {
  const t = useT();
  const made = box.candleOptions ?? [];
  const madeNames = new Set(made.map((c) => c.name));
  const option = (c: Candle, key: string): ChooserOption => ({
    key,
    title: c.name,
    notes: tiers(c),
    meta: c.description,
    haystack: fold([c.name, c.description, ...c.notes.top, ...c.notes.heart, ...c.notes.base].join(" ")),
    selected: c.name === box.candle.name,
    onSelect: () => onChange({ ...box, candle: c }),
  });
  return (
    <Chooser
      buttonText={t("panel.choose.scent")}
      searchLabel={t("panel.choose.scentSearchLabel")}
      placeholder={t("panel.choose.scentPlaceholder")}
      emptyText={t("panel.choose.noScents")}
      confirmText={t("panel.choose.scentUpdated")}
      groups={[
        {
          label: t("panel.choose.recommended"),
          options: made.filter((c) => c.name !== box.candle.name).map((c, i) => option(c, `m${i}-${c.name}`)),
        },
        {
          label: t("panel.choose.ourScents"),
          options: SCENTS.filter((c) => !madeNames.has(c.name)).map((c, i) => option(c, `o${i}-${c.name}`)),
        },
      ]}
    />
  );
}

function Body({ box, item, onChange }: { box: Box; item: Item; onChange: (b: Box) => void }) {
  const t = useT();
  switch (item.kind) {
    case "recipe": {
      const r = box.recipe;
      return (
        <>
          <h2 className="font-serif text-[44px] leading-[1.02]">{r.title}</h2>
          <p className="mt-5 font-serif text-[22px] italic leading-snug text-ink/80">{r.story}</p>
          <RecipeChooser box={box} onChange={onChange} />
          <Section title={t("panel.toBuy")}>
            <Rows items={r.ingredientsToBuy} />
          </Section>
          <Section title={t("panel.equipment")}>
            <Rows items={r.equipment} />
          </Section>
          <Section title={t("panel.method")}>
            <ol className="border-t border-rule">
              {r.steps.map((s, i) => (
                <li key={i} className="grid grid-cols-[40px_1fr] border-b border-rule py-4 text-[16px] leading-relaxed">
                  <span className="label pt-[3px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </Section>
        </>
      );
    }
    case "spices":
      return (
        <>
          <h2 className="font-serif text-[44px] leading-[1.02]">{t("panel.spices.title")}</h2>
          <p className="mt-5 font-serif text-[22px] italic leading-snug text-ink/80">{t("panel.spices.subtitle")}</p>
          <ul className="mt-10 border-t border-rule">
            {box.spices.map((s, i) => (
              <li key={i} className="border-b border-rule py-5">
                <div className="flex items-baseline justify-between gap-6">
                  <span className="font-serif text-[26px] leading-tight">{s.name}</span>
                  <span className="label shrink-0 text-muted">{s.amount}</span>
                </div>
                <p className="mt-2 text-[16px] leading-relaxed text-ink/75">{s.why}</p>
              </li>
            ))}
          </ul>
        </>
      );
    case "stamp": {
      const s = box.stamps[item.stampIndex ?? 0];
      return (
        <>
          <StampImage src={s.imageUrl} alt={s.title} />
          <h2 className="mt-8 font-serif text-[40px] leading-[1.05]">{s.title}</h2>
          <p className="mt-4 text-[16px] leading-relaxed text-ink/80">{s.description}</p>
          {s.sourceUrl && (
            <a href={s.sourceUrl} target="_blank" rel="noreferrer" className="label mt-8 inline-block border-b border-ink/40 pb-0.5 text-muted hover:text-ink">
              {t("panel.stamp.source")}
            </a>
          )}
        </>
      );
    }
    case "candle": {
      const c = box.candle;
      const notes: [string, string[]][] = [
        [t("panel.candle.top"), c.notes.top],
        [t("panel.candle.heart"), c.notes.heart],
        [t("panel.candle.base"), c.notes.base],
      ];
      return (
        <>
          <h2 className="font-serif text-[44px] leading-[1.02]">{c.name}</h2>
          <p className="mt-5 font-serif text-[22px] italic leading-snug text-ink/80">{c.description}</p>
          <Section title={t("panel.candle.notes")}>
            <dl className="border-t border-rule">
              {notes.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[88px_1fr] items-baseline border-b border-rule py-4">
                  <dt className="label text-muted">{k}</dt>
                  <dd className="font-serif text-[22px] italic leading-snug">{v.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </Section>
          <p className="label mt-6 text-muted">{t("panel.candle.specs")}</p>
          <CandleChooser box={box} onChange={onChange} />
        </>
      );
    }
  }
}

export function FocusPanel({
  box,
  item,
  index,
  total,
  onClose,
  onChange,
}: {
  box: Box;
  item: Item;
  index: number;
  total: number;
  onClose: () => void;
  onChange: (b: Box) => void; // swap recipe/candle; the caller persists it
}) {
  const t = useT();
  const { dir } = useLocale();
  return (
    <motion.aside
      key="panel"
      initial={{ opacity: 0, x: dir === "rtl" ? -48 : 48 }}
      animate={{ opacity: 1, x: 0, transition: { duration: 0.6, ease, delay: 0.15 } }}
      exit={{ opacity: 0, x: dir === "rtl" ? -32 : 32, transition: { duration: 0.3, ease } }}
      className="fixed inset-x-0 bottom-0 z-30 h-[58vh] border-t border-rule bg-paper text-ink md:inset-x-auto md:end-0 md:top-0 md:h-full md:w-[min(480px,45vw)] md:border-s md:border-t-0"
      role="dialog"
      aria-label={item.label}
    >
      <button
        onClick={onClose}
        aria-label={t("panel.close")}
        className="absolute end-4 top-4 z-10 grid size-11 place-items-center border border-ink bg-paper transition-colors hover:bg-ink hover:text-paper md:end-8 md:top-8"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.2">
          <path d="M1 1l12 12M13 1L1 13" />
        </svg>
      </button>
      <motion.div
        key={item.id}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease, delay: 0.3 } }}
        className="text-zoom-local h-full overflow-y-auto px-8 pb-16 pt-8 md:px-10 md:pt-10"
      >
        <p className="label text-muted">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")} — {item.label}
        </p>
        <div className="mt-8 pe-2">
          <Body box={box} item={item} onChange={onChange} />
        </div>
      </motion.div>
    </motion.aside>
  );
}
