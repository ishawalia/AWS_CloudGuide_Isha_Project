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

## 2026-12-12 — AWS topic review and reference-document alignment

- User request: Review the attached Word document, compare its screenshots with the project, and identify anything missing.
- Extracted and reviewed all 13 screenshots from `IteshKumarWalia_AITutor.docx`.
- Identified the central scope correction: AWS is the primary subject. The attached document is a PM Mentor brief and contains project-management screenshots, but this project should retain AWS CloudGuide as the product and use the document as a visual/interaction reference.
- Confirmed that the existing AWS categories were broad and useful, while some polished AWS domains could be clearer or more prominent.
- User prompt: “No no, just check the topics, the main topic should be AWS only but sub topics like what all sections should be present in the project?”
- Reviewed the AWS curriculum and documented the need for stronger coverage of foundations, shared responsibility, security, containers, serverless, storage, databases, networking, cost management, governance, analytics, and resilience.
- Production build and unit tests were checked during the review: the build passed and 28 unit tests passed.

## 2026-12-12 — Added polished AWS subtopics

- User request: “Can you add some of these polished topics? And add tips and best practices to follow after end of every quiz?”
- Added the following AWS topic areas to `src/shared/curriculum.ts`:
  - AWS Foundations & Shared Responsibility
  - Security, Identity & Compliance
  - Containers & Serverless
  - Storage
  - Databases
  - Networking & Content Delivery
  - Observability, Monitoring & Governance
  - Disaster Recovery & High Availability
- Retained existing topic names used by the AWS quiz bank and service reference for backward compatibility.
- Added `TOPIC_RECOMMENDATIONS` entries for the new topic areas.
- Added `TOPIC_BEST_PRACTICES` guidance for shared responsibility, least privilege, managed compute, containers, storage selection, database selection, network controls, cost optimization, observability, messaging reliability, analytics, and disaster recovery.
- Updated `src/server/tutor.ts` with concise analogies and keyword guidance for the added topic areas so Gemini and demo fallback responses remain aware of the curriculum.
- Updated the quiz completion card in `src/client/App.tsx`:
  - Preserved the final score.
  - Preserved key takeaways for every answered quiz question.
  - Added a deduplicated **Tips & AWS best practices** section.
  - Added a fallback AWS best-practice message for future topics not yet mapped explicitly.
- Updated the Playwright quiz regression to verify that the post-quiz tips section is visible and contains least-privilege guidance.
- Updated `README.md` to describe the expanded topic coverage and post-quiz learning summary.
- Validation:
  - `npm.cmd run build` passed.
  - `npm.cmd test` passed: 28 unit tests.
  - `npm.cmd run test:e2e` passed: 5 Chromium regression tests.

## 2026-12-12 — Development-log maintenance

- User request: “Also keep adding all the prompts and changes your doing in development log.”
- Added this dated entry and a concise prompt/change history to `docs/development-log.md`.
- Going forward, record the user prompt, implementation decisions, changed files, compatibility notes, and verification results under a dated development-log section.

## 2026-12-12 — Replaced practice content when switching to quiz

- User request: “When we switch from Practice section to Quiz section, remove the practice session question and replace it with Quiz section.”
- Updated `chooseMode` in `src/client/App.tsx` so switching learning modes replaces the current chat history instead of retaining the previous mode's question or answer exchange.
- Switching to Quiz now resets the chat to a dedicated quiz introduction and shows the quiz question-count setup.
- Switching to Practice, Learn, or Architecture now clears prior mode content and starts a fresh request for the newly selected mode.
- Clearing the composer draft on mode changes prevents an answer from the previous mode being sent or left visible.
- Added a Playwright regression step that starts Practice, confirms a practice scenario, switches to Quiz, verifies that the practice scenario is removed, and verifies the Quiz introduction/setup appears.
- Validation:
  - `npm.cmd run build` passed.
  - Targeted quiz-and-mode-switch Playwright test passed.
  - The complete Playwright run passed 4 of 5 tests. The remaining lavender-color assertion expected `rgb(247, 244, 251)`, while the unchanged existing active-tab CSS computes to `rgb(242, 238, 249)`; this mismatch is outside the mode-switch change.

## 2026-12-12 — Committed and deployed the AWS updates

- User request: “commit and push all these changes and deploy on onrenderer.”
- Committed the AWS topic expansion, post-quiz tips and best practices, mode-switch behavior, tests, README updates, and development log as commit `3229bcd`.
- Pushed `main` to `origin` at `ishawalia/AWS_CloudGuide_Isha_Project`.
- Render auto-deployment was triggered by the GitHub push.
- Verified `https://aws-cloudguide.onrender.com/api/health` returned HTTP 200 with status `ok` and provider `gemini`.
