<img src="public/icon.svg" width="64" height="64" alt="">

# boxtalgic

One-day designathon prototype: a survey about your hometown → an LLM researches the place → a 3D box opens to reveal a recipe, spices, stamps, and a candle → mock checkout.

## Run

```bash
npm install
cp .env.example .env.local   # optional: add GEMINI_API_KEY (the API returns a mock box without it)
npm run dev                  # http://localhost:3000
```

## Stack

Next.js 15 (App Router, TS) · Tailwind 4 · framer-motion · three / @react-three/fiber / drei · @google/genai (Gemini, server-side only).

## Who owns what (avoid merge conflicts)

| Path | What | Owner |
|---|---|---|
| `src/app/page.tsx` + `src/components/home/` | Homepage | Homepage team |
| `src/app/survey/` + `src/components/survey/` | Survey + "Designing your box" loader | May |
| `src/app/box/` + `src/components/box/` | 3D box reveal | May |
| `src/app/checkout/` | Mock checkout | May |
| `src/app/api/design-box/` + `src/lib/` | LLM research pipeline | May |
| `src/lib/types.ts` | Shared `Box` contract — announce changes | everyone |

Work on a branch, open a PR to `main`, keep PRs small.

## Flow

`/` → `/survey` → POST `/api/design-box` (`SurveyAnswers` → `Box`) → `/box` → `/checkout`
