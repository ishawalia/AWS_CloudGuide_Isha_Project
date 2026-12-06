# AWS CloudGuide — Test Report

## Scope

- Unit tests cover progress updates, tutor behavior, and all 15 expected answers in the shared test question bank.
- Playwright regression tests use bank entries for a hinted practice retry, the AWS Educate recommendation after three evaluated Practice answers, and the configurable AWS services quiz with completion score and takeaways, plus service-lesson, session-summary, and narrow-screen checks.
- Production build/type-check verifies the browser bundle and shared/server TypeScript.

## Results

Latest verification:

- `npm run build` — passed TypeScript checks and created the production Vite build.
- `npm run test:bank` — validates the 15 test-fixture questions.
- `npm run test` — includes the 20-question AWS service bank and tutor behavior tests.
- `npm run test:e2e` — Chromium tests cover a narrow-screen layout, progressive practice hints and the AWS Educate recommendation, AWS service lessons, configurable quiz with completion summary, and quiz restart.
- `npm audit` — zero vulnerabilities.
- Production smoke test — `/api/health` returned `ok` in demo mode and the built app shell returned HTTP 200.
- UI/UX Word report — generated and verified as a valid DOCX archive.

The end-to-end suite uses the explicit keyless demo provider and does not send requests to Gemini.

## Known test limitations

- Live Gemini response quality, quota handling, and model availability require a configured API key and a separate integration test.
- A live Render deployment and public URL have not been created; the checked-in Blueprint is ready to deploy after the source is pushed and a Render account is authorized.
- Cross-browser testing beyond Chromium is not included.
