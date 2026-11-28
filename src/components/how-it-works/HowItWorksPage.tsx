"use client";

import { useT } from "@/components/i18n/I18nProvider";
import { Button, PageIntro, PageShell, Reveal, SectionLabel } from "@/components/ui";
import { StepList } from "./StepList";

/** Figma "How It Works" (31:4): intro, four steps, why it works, a note on care, call to action. */
export function HowItWorksPage() {
  const t = useT();

  return (
    <PageShell>
      <PageIntro
        eyebrow={t("how-it-works.intro.eyebrow")}
        title={
          <>
            {t("how-it-works.intro.titleLead")}
            <br />
            <em>{t("how-it-works.intro.titleTail")}</em>
          </>
        }
      >
        <p className="body-copy">{t("how-it-works.intro.body")}</p>
      </PageIntro>

      <StepList />

      {/* Figma 31:80 — the page's one linen section. */}
      <Reveal className="bg-linen px-4 py-20 md:px-8 md:py-[120px]" ariaLabelledby="how-why-label">
        <div className="mx-auto flex max-w-[900px] flex-col items-center gap-16 text-center">
          <figure className="flex flex-col items-center gap-6">
            <SectionLabel as="h2" tone="ink" id="how-why-label">
              {t("how-it-works.why.eyebrow")}
            </SectionLabel>
            <blockquote className="text-h2 leading-[1.1]">
              <p>{t("how-it-works.why.claim")}</p>
            </blockquote>
            <figcaption className="label text-muted">{t("how-it-works.why.claimSource")}</figcaption>
          </figure>
          <div className="flex max-w-[600px] flex-col items-center gap-3">
            <p className="text-[18px] leading-[1.6]">{t("how-it-works.why.stat")}</p>
            <p className="label text-muted">{t("how-it-works.why.statSource")}</p>
          </div>
        </div>
      </Reveal>

      {/* Figma 31:88 */}
      <Reveal
        className="grid grid-cols-1 gap-6 px-4 md:grid-cols-12 md:gap-x-8 md:px-8"
        ariaLabelledby="how-care-label"
      >
        <SectionLabel as="h2" tone="ink" id="how-care-label" className="md:col-span-3">
          {t("how-it-works.care.label")}
        </SectionLabel>
        <p className="body-copy md:col-span-5">{t("how-it-works.care.body")}</p>
      </Reveal>

      {/* Figma 31:91 */}
      <Reveal
        className="flex flex-col items-center gap-12 px-4 text-center md:px-8"
        ariaLabelledby="how-cta-title"
      >
        <h2 id="how-cta-title" className="font-serif text-[clamp(40px,4.444vw,64px)] leading-[1.1]">
          {t("how-it-works.cta.title")}
        </h2>
        <div className="flex flex-col items-center gap-4">
          <Button href="/survey">
            <span>{t("how-it-works.cta.button")}</span>
            <span aria-hidden className="inline-block rtl:-scale-x-100">
              ▸
            </span>
          </Button>
        </div>
      </Reveal>
    </PageShell>
  );
}
