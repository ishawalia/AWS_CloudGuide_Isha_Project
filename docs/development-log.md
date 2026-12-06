# Development Log

## 2026-11-29 — Initial application build

- Started from an empty project directory and created the React/Vite TypeScript client, Express API, shared curriculum/progress logic, and Render Blueprint configuration.
- Added learner personalization, four learning modes, Markdown responses, five-question quiz flow, local progress tracking, and session summary.
- Added server-only Gemini API integration with structured output validation and a clearly labeled local demo provider for keyless development.
- Kept learner names in browser storage, disclosed Gemini context sharing in the UI, and rate-limited the public tutor endpoint.
- Added focused unit tests, Playwright regression scenarios, architecture documentation/diagram, and a reproducible UI/UX Word-report generator.
- Added a test-only bank of 15 AWS prompts with expected answers/criteria, split across unit, development, regression, and local testing; unit and browser tests consume the same fixture.
- Updated the build/test toolchain to patched releases and verified zero known dependency advisories.
- Validation: production build passed; 25 unit tests and 3 Chromium regression tests passed; production API/static smoke test passed; DOCX report generated.
- Added the existing GitHub repository as `origin` and aligned local `main` with its existing README commit. Changes remain local and unpushed.
- Render deployment configuration is ready; a public deployment still requires the source to be pushed and a Render account.
