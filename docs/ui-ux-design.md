# AWS CloudGuide — UI/UX Design Report

## Product intent

AWS CloudGuide turns a broad cloud curriculum into short, guided study sessions. The interface should feel like a calm learning workspace rather than a generic chatbot: the learner sees their goal, current topic, selected mode, and progress together.

## Audience and needs

The primary audience is college learners, new cloud engineers, DevOps beginners, and IT professionals preparing for CLF-C02 or SAA-C03. They need plain-language introductions, practice applying services to requirements, non-judgmental feedback, and a clear next step when they do not know what to study.

## Information hierarchy

1. **Personalization bar:** learner name, certification goal, AWS domain, and difficulty. These controls remain visible while the learner studies.
2. **Learning workspace:** mode tabs, selected topic and level, a scrollable tutor conversation, contextual hint/next-question actions, and a keyboard-friendly answer composer.
3. **Progress sidebar:** session accuracy, evaluated answers, strong domains, weak domains, and the recommended next lesson.
4. **Session summary:** an end-of-session dialog with answers evaluated, accuracy, mastered concepts, areas to practice, and a next lesson.

## Interaction model

- Learn explains the topic with an analogy and follows with a quick check-in.
- Practice and Architecture present one scenario at a time; the tutor can offer a progressive hint before revealing a solution.
- Quiz offers a 1–20 question selector (default 20), uses the curated AWS service question bank, accepts A–D answers, disables duplicate answers while each question is being evaluated, and shows a completion summary with the score and key takeaways from every question.
- After three evaluated Practice answers, a contextual recommendation links learners to AWS Educate's free, self-paced learning and hands-on labs.
- Profile choices update the tutor context. Profile and progress are saved on the current device using localStorage.
- A provider badge distinguishes configured Gemini AI from the limited local demo. Provider failures are visible and do not silently become demo answers.
- When Gemini is enabled, the UI explains that topic and recent answer context are sent to Gemini; the learner name remains local.

## Visual system

The visual language uses a restrained slate/navy foundation for trust and readability, muted blue for primary actions, and a small warm accent for discovery. White cards and soft borders separate the work areas without adding unnecessary visual weight. Status color is paired with text so feedback is not color-only.

The layout is desktop-first to keep the conversation and progress visible at once, then collapses to a single-column mobile view. Form labels, focus rings, button states, status announcements, and dialog semantics support keyboard and assistive-technology use.

## Content and feedback principles

- Explain the everyday analogy before introducing service names and trade-offs.
- Keep each AI turn focused on one concept or question.
- Encourage an attempt before giving away a Practice or Architecture solution.
- Adapt depth to Beginner, Intermediate, and Advanced selections.
- Redirect unrelated prompts back to AWS topics without shaming the learner.
- Label demo evaluation as approximate and advise learners to verify critical details in AWS documentation.

## Known limitations and next validation

The prototype has no accounts, cross-device sync, or formal learning analytics. Demo answers use simple keyword checks; meaningful contextual assessment requires a configured Gemini API key. Conduct usability sessions with beginners and certification candidates, verify contrast and screen-reader behavior, and test the Gemini prompts for accuracy and spoiler resistance before production use.
