# Development Log

## 2026-11-29 — Initial application build

- Started from an empty project directory and created the React/Vite TypeScript client, Express API, shared curriculum/progress logic, and Render Blueprint configuration.
- Added learner personalization, four learning modes, configurable 1–20 question quizzes, local progress tracking, and session summary.
- Added server-only Gemini API integration with structured output validation and a clearly labeled local demo provider for keyless development.
- Kept learner names in browser storage, disclosed Gemini context sharing in the UI, and rate-limited the public tutor endpoint.
- Added focused unit tests, Playwright regression scenarios, architecture documentation/diagram, and a reproducible UI/UX Word-report generator.
- Added a test-only bank of 15 AWS prompts with expected answers/criteria, split across unit, development, regression, and local testing; unit and browser tests consume the same fixture.
- Updated the build/test toolchain to patched releases and verified zero known dependency advisories.
- Validation: production build passed; 25 unit tests and 3 Chromium regression tests passed; production API/static smoke test passed; DOCX report generated.
- Added the existing GitHub repository as `origin` and aligned local `main` with its existing README commit. Changes remain local and unpushed.
- Render deployment configuration is ready; a public deployment still requires the source to be pushed and a Render account.

## 2026-12-06 — Expanded AWS service learning and quiz bank

- Added a curated AWS service reference for EC2, Lambda, ECS/EKS, S3, EBS, EFS, RDS, DynamoDB, VPC, IAM, KMS, Route 53, CloudFront, CloudWatch, CloudTrail, SQS, SNS, analytics, and cost tools.
- Added a distinct 20-question multiple-choice bank and made 20 the default quiz length; each question has four choices, a keyed answer, and an explanation.
- Included relevant service references in Learn-mode content and Gemini tutor context; updated unit and browser coverage.
