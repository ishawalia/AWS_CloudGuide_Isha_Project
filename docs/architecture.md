# AWS CloudGuide — Architecture

## Overview

AWS CloudGuide is a single-origin web application. The React client is served by Vite during development and by the Express process in production. The browser never calls Gemini directly: it posts validated tutor requests to the same-origin API, and the server keeps the Gemini API key in its environment.

```mermaid
flowchart LR
    Learner[Learner] -->|Profile, mode, answers| React[React + Vite client]
    React -->|HTTPS /api/tutor| Express[Express API]
    Express --> Validate[Zod request validation]
    Validate --> Tutor[AWS tutor prompt + response validation]
    Tutor -->|GEMINI_API_KEY configured| Gemini[Gemini API]
    Tutor -->|No key configured| Demo[Clearly labeled demo tutor]
    Gemini --> Express
    Demo --> Express
    Express -->|Tutor response| React
    React -->|Profile and progress| Storage[Browser localStorage]
    React -->|Production static files| Render[Render web service]
    Express -->|Health + API| Render
```

## Runtime boundaries

- **Client:** React, TypeScript, Vite, accessible HTML controls, and Markdown rendering. It stores the learner profile and progress locally; it does not store a Gemini key.
- **API:** Express exposes `GET /api/health` and `POST /api/tutor`. The tutor route validates request sizes, modes, difficulty, history length, and answer input before calling the provider.
- **AI provider:** The server calls Gemini using the `x-goog-api-key` header. The selected goal/topic/difficulty and recent conversation are sent to Gemini; the learner name and saved progress are not. The model and key are environment-configurable. Provider errors are returned explicitly rather than disguised as a demo response.
- **Demo provider:** When the key is absent, a clearly identified local demo supports the complete UI flow. Its topic-aware examples and keyword evaluation are illustrative, not model-generated.
- **Persistence:** `localStorage` stores profile, per-topic outcomes, and session totals on the learner’s device. No account or remote learner database is implemented.
- **Hosting:** Render runs the Node service, serves the Vite build, and can inject the Gemini key as a secret environment variable.

## Request flow

1. The learner selects a goal, AWS topic, difficulty, and learning mode.
2. The client sends an action (`start`, `answer`, `hint`, or `next`) plus recent conversation context.
3. The server validates the payload and builds an AWS-only system prompt tailored to that profile.
4. Gemini returns structured JSON when configured; otherwise the explicit demo provider responds.
5. The client renders the response, updates local progress, and derives strengths, needs-practice topics, accuracy, and the next-lesson suggestion.

## Trust and failure handling

- Secrets are server-side only and excluded from Git.
- API payloads are size-limited and validated; model output is schema-checked before returning it.
- The tutor endpoint is rate-limited to 20 requests per minute per client IP to reduce accidental or automated API spend.
- Gemini connection, quota, key, and formatting errors are surfaced to the learner.
- The client uses `react-markdown` without raw HTML rendering.
- Local progress remains in the browser; this prototype does not transmit learner data to a database.

## Future production considerations

Add authentication and cross-device progress only with a documented privacy policy and explicit consent. Consider server-side request throttling, provider spend limits, and observability before opening the service to broad public traffic. Validate AI-generated explanations against current AWS documentation before treating them as authoritative.
