"use client";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { mockBox } from "@/lib/mockBox";
import { loadBox } from "@/lib/session";
import type { Box } from "@/lib/types";
import { fontVars } from "@/components/box/fontVars";

const PRICE = 48;
const SHIPPING = 12;
const ease = [0.22, 1, 0.36, 1] as const;
const money = (n: number) => `$${n.toFixed(2)}`;

function Field({
  label,
  name,
  type = "text",
  placeholder,
  autoComplete,
  className = "",
  inputMode,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  className?: string;
  inputMode?: "numeric" | "email" | "text";
}) {
  return (
    <label className={`block ${className}`}>
      <span className="label text-muted">{label}</span>
      <input
        required
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        className="mt-2 block w-full rounded-none border-0 border-b border-rule bg-transparent py-3 text-[16px] outline-none transition-colors placeholder:text-muted/50 focus:border-ink"
      />
    </label>
  );
}

function Group({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-ink pt-6">
      <legend className="sr-only">{title}</legend>
      <div className="flex items-baseline gap-4">
        <span className="label text-muted">{n}</span>
        <h2 className="font-serif text-[32px] leading-none">{title}</h2>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-7">{children}</div>
    </fieldset>
  );
}

function contents(box: Box): [string, string][] {
  return [
    ["Recipe card", box.recipe.title],
    ...(box.spices.length ? [["Spices", box.spices.map((s) => s.name).join(", ")] as [string, string]] : []),
    ...box.stamps.map((s, i): [string, string] => [box.stamps.length > 1 ? `Stamp ${String(i + 1).padStart(2, "0")}` : "Stamp", s.title]),
    ["Candle", box.candle.name],
  ];
}

export default function Checkout() {
  const [box, setBox] = useState<Box>(mockBox);
  const [placed, setPlaced] = useState<{ name: string; order: string } | null>(null);

  useEffect(() => {
    const b = loadBox();
    if (b) setBox(b);
  }, []);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").split(" ")[0] || "friend";
    setPlaced({ name, order: `BX-${Math.floor(100000 + Math.random() * 900000)}` });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="min-h-screen bg-paper text-ink" style={fontVars}>
      <header className="flex items-start justify-between px-8 pt-7">
        <Link href="/" className="font-serif text-[30px] leading-none">
          boxtalgic
        </Link>
        {!placed && (
          <Link href="/box" className="label pt-2 text-muted hover:text-ink">
            ← Back to your box
          </Link>
        )}
      </header>

      <AnimatePresence mode="wait">
        {placed ? (
          <motion.section
            key="done"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.9, ease } }}
            className="mx-auto flex min-h-[calc(100vh-120px)] max-w-[960px] flex-col justify-center px-8 pb-24"
          >
            <p className="label text-muted">Order {placed.order} · confirmed</p>
            <h1 className="mt-6 font-serif text-[64px] leading-[0.95] md:text-[120px]">
              Your box is <em>on its way.</em>
            </h1>
            <p className="mt-8 max-w-[520px] font-serif text-[24px] italic leading-snug text-ink/80">
              Thank you, {placed.name}. A little piece of {box.place} is being packed by hand. We&apos;ll email your recipe&apos;s shopping list
              a few days before it arrives.
            </p>
            <div className="mt-12 flex flex-wrap gap-4">
              <Link href="/" className="btn">
                Back to home
              </Link>
              <Link href="/box" className="btn border-rule text-muted hover:border-ink">
                See your box again
              </Link>
            </div>
          </motion.section>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.7, ease } }}
            exit={{ opacity: 0, y: -12, transition: { duration: 0.35 } }}
            className="mx-auto grid max-w-[1280px] gap-16 px-8 pb-24 pt-16 md:pt-24 lg:grid-cols-[1fr_1.1fr] lg:gap-24"
          >
            {/* summary */}
            <section className="lg:sticky lg:top-16 lg:self-start">
              <p className="label text-muted">Checkout</p>
              <h1 className="mt-5 font-serif text-[56px] leading-[0.98] md:text-[76px]">
                A box from <em>{box.place}</em>
              </h1>
              <p className="mt-6 max-w-[460px] font-serif text-[22px] italic leading-snug text-ink/75">{box.summary}</p>

              <h2 className="label mt-14 text-muted">In the box</h2>
              <ul className="mt-3 border-t border-rule">
                {contents(box).map(([k, v]) => (
                  <li key={k} className="grid grid-cols-[120px_1fr] items-baseline gap-4 border-b border-rule py-4">
                    <span className="label text-muted">{k}</span>
                    <span className="text-[15px] leading-snug">{v}</span>
                  </li>
                ))}
              </ul>

              <dl className="mt-10 space-y-3 text-[15px]">
                <div className="flex justify-between">
                  <dt>Box</dt>
                  <dd>{money(PRICE)}</dd>
                </div>
                <div className="flex justify-between text-muted">
                  <dt>Shipping</dt>
                  <dd>{money(SHIPPING)}</dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-ink pt-4">
                  <dt className="label">Total</dt>
                  <dd className="font-serif text-[36px] leading-none">
                    {money(PRICE + SHIPPING)} <span className="label text-muted">CAD</span>
                  </dd>
                </div>
              </dl>
            </section>

            {/* form */}
            <form onSubmit={submit} className="space-y-14">
              <Group n="01" title="Shipping">
                <Field label="Full name" name="name" autoComplete="name" className="col-span-2" />
                <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" className="col-span-2" />
                <Field label="Address" name="address" autoComplete="street-address" className="col-span-2" />
                <Field label="City" name="city" autoComplete="address-level2" />
                <Field label="Postal code" name="postal" autoComplete="postal-code" />
              </Group>
              <Group n="02" title="Payment">
                <Field label="Card number" name="card" placeholder="4242 4242 4242 4242" autoComplete="cc-number" inputMode="numeric" className="col-span-2" />
                <Field label="Expiry" name="exp" placeholder="MM / YY" autoComplete="cc-exp" />
                <Field label="CVC" name="cvc" placeholder="123" autoComplete="cc-csc" inputMode="numeric" />
              </Group>
              <div>
                <button type="submit" className="btn w-full bg-ink text-paper hover:bg-paper hover:text-ink">
                  Place order · {money(PRICE + SHIPPING)}
                </button>
                <p className="label mt-4 text-center text-muted">Demo checkout · no card is charged</p>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
