"use client";

import { useT } from "@/components/i18n/I18nProvider";
import { ImageFrame, Reveal, SectionLabel } from "@/components/ui";

// Figma 31:24 / 31:38 / 31:52 / 31:66: four steps, image (4:5) opposite the text, alternating sides.
const STEPS = [
  { n: "01", key: "step1", src: "/how-it-works/step-01.jpg" },
  { n: "02", key: "step2", src: "/how-it-works/step-02.jpg" },
  { n: "03", key: "step3", src: "/how-it-works/step-03.jpg" },
  { n: "04", key: "step4", src: "/how-it-works/step-04.jpg" },
] as const;

const IMAGE_SIZES = "(max-width: 767px) calc(100vw - 32px), 47vw";

export function StepList() {
  const t = useT();

  return (
    <section className="px-4 md:px-8" aria-labelledby="how-steps-label">
      <h2 id="how-steps-label" className="sr-only">
        {t("how-it-works.steps.label")}
      </h2>
      <ol className="flex flex-col">
        {STEPS.map((step, i) => {
          const imageFirst = i % 2 === 1; // steps 02 and 04: image on the start side
          const isLast = i === STEPS.length - 1;
          return (
            <li
              key={step.key}
              className={`${isLast ? "" : "border-b border-rule pb-24 md:pb-40"} ${i === 0 ? "" : "pt-24 md:pt-40"}`}
            >
              <Reveal
                as="div"
                className="grid grid-cols-1 items-center gap-y-10 md:grid-cols-12 md:gap-x-8"
              >
                <div
                  className={`flex flex-col gap-6 md:row-start-1 ${
                    imageFirst
                      ? "md:col-span-5 md:col-start-8"
                      : "md:col-span-5 md:col-start-1"
                  }`}
                >
                  <p
                    aria-hidden
                    className="font-serif text-[clamp(96px,11.111vw,160px)] leading-[0.9] text-muted"
                  >
                    {step.n}
                  </p>
                  <SectionLabel tone="ink">
                    {t(`how-it-works.${step.key}.label`)}
                  </SectionLabel>
                  <h3 className="text-h2">
                    {t(`how-it-works.${step.key}.title`)}
                  </h3>
                  <p className="body-copy">
                    {t(`how-it-works.${step.key}.body`)}
                  </p>
                </div>
                <div
                  className={`md:row-start-1 ${
                    imageFirst
                      ? "md:col-span-6 md:col-start-1"
                      : "md:col-span-6 md:col-start-7"
                  }`}
                >
                  <ImageFrame
                    src={step.src}
                    alt={t(`how-it-works.${step.key}.alt`)}
                    ratio="4/5"
                    sizes={IMAGE_SIZES}
                    priority={i === 0}
                  />
                </div>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
