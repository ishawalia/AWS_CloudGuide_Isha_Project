# AWS CloudGuide — Test Report

## Scope

- Unit tests cover progress updates, tutor behavior, and all 15 expected answers in the shared test question bank.
- Playwright regression tests use bank entries for a hinted practice retry and five-question quiz, plus session-summary and narrow-screen checks.
- Production build/type-check verifies the browser bundle and shared/server TypeScript.

## Results

Final verification:

- `npm run build` — passed TypeScript checks and created the production Vite build.
- `npm run test:bank` — 16 tests passed: bank shape/suite distribution plus all 15 expected-answer checks.
- `npm run test` — 25 unit tests passed.
- `npm run test:e2e` — 3 Chromium tests passed, including a narrow-screen layout, progressive practice hint, five-question quiz, and quiz restart.
- `npm run test:local` — full build, unit, and regression workflow passed.
- `npm audit` — zero vulnerabilities.
- Production smoke test — `/api/health` returned `ok` in demo mode and the built app shell returned HTTP 200.
- UI/UX Word report — generated and verified as a valid DOCX archive.

The end-to-end suite uses the explicit keyless demo provider and does not send requests to Gemini.

## Known test limitations

- Live Gemini response quality, quota handling, and model availability require a configured API key and a separate integration test.
- A live Render deployment and public URL have not been created; the checked-in Blueprint is ready to deploy after the source is pushed and a Render account is authorized.
- Cross-browser testing beyond Chromium is not included.
