# AWS CloudGuide — Test Question Bank

This 15-question bank is a **test fixture**, separate from the application's curated production quiz. It exercises answer grading across the test suites. The app has its own 20-question AWS services bank in `src/shared/aws-quiz-bank.ts`; Gemini uses those questions for Quiz mode and can generate explanations.

The source of truth is [`tests/fixtures/aws-question-bank.json`](../tests/fixtures/aws-question-bank.json). Each item has a prompt, topic, difficulty, expected answer, evaluation keywords, and acceptance criteria.

## Coverage

| Test group | Count | Questions |
|---|---:|---|
| Unit | 4 | Region/AZ resilience, Lambda, S3 objects, IAM roles |
| Development | 4 | Auto Scaling/load balancing, EBS, security groups vs. ACLs, reserved pricing |
| Regression | 4 | DynamoDB fit, multi-AZ resilience, private subnet egress, static website delivery |
| Local | 3 | KMS encryption, shared EFS, interruptible Spot workloads |
| **Total** | **15** | Core AWS domains and certification-relevant decisions |

## Run automated checks locally

Install dependencies and the Playwright browser once:

```powershell
npm install
npx playwright install chromium
```

Run the bank assertions:

```powershell
npm run test:bank
```

Run the full local validation (type-check/build, unit tests, and browser regression tests):

```powershell
npm run test:local
```

For iterative development, use `npm run test:watch`. For a manual end-to-end pass, start `npm run dev`, choose the topic and difficulty from a bank row, submit its question in Practice mode, and compare the tutor response with the listed expected answer and criteria. The keyless local demo checks topic keywords; use a configured Gemini key to assess natural-language explanations and prompt behavior. Do not put that key in the fixture or commit it.

## Regression mapping

- `regression-02` is used by the progressive-hint browser flow: a wrong first attempt should offer a clue; the expected answer should then be accepted.
- `unit-03` supplies the selected profile topic in the configurable multiple-choice quiz browser test, which accepts A–D answers.
- All 15 expected answers are exercised by `tests/unit/question-bank.test.ts` against the local demo grader.
