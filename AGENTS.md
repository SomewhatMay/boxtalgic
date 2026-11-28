# Agent notes

One-day designathon prototype. Favour fast, working, good-looking over clean architecture. See README for the flow and file ownership.

- Shared data contract: `src/lib/types.ts`. Mock data: `src/lib/mockBox.ts`.
- Gemini is server-only (`src/lib/gemini.ts`); never expose `GEMINI_API_KEY` to the client.
- Stay inside your owned paths (README table) to avoid conflicts with teammates.
- E2E harnesses, if any, are registered in `docs/e2e.md`.
