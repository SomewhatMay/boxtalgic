import type { DictKey } from "@/lib/i18n/translate";
import type { SurveyAnswers } from "@/lib/types";

type QKey = keyof SurveyAnswers;

export type Question = {
  key: QKey;
  // Dictionary keys. Rendered as `${lead}<em>${em}</em>${tail}`: one italic Instrument Serif word for character.
  lead: DictKey;
  em: DictKey;
  tail: DictKey;
  placeholder: DictKey;
  long?: boolean;
};

const q = (key: QKey, long?: boolean): Question => ({
  key,
  lead: `survey.q.${key}.lead`,
  em: `survey.q.${key}.em`,
  tail: `survey.q.${key}.tail`,
  placeholder: `survey.q.${key}.placeholder`,
  long,
});

export const QUESTIONS: Question[] = [q("hometown"), q("feeling"), q("foods"), q("restaurants"), q("memory", true)];

export const EMPTY_ANSWERS: SurveyAnswers = { hometown: "", feeling: "", foods: "", restaurants: "", memory: "" };

export const pad = (n: number) => String(n).padStart(2, "0");
