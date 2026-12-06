import { describe, expect, it } from "vitest";
import { questionBank } from "../fixtures/question-bank.js";
import { makeDemoReply } from "../../src/server/tutor.js";
import type { TutorRequest } from "../../src/shared/types.js";

const suiteCounts = {
  unit: 4,
  development: 4,
  regression: 4,
  local: 3,
} as const;

describe("AWS tutor question bank", () => {
  it("contains at least 15 uniquely identified prompts with the agreed test split", () => {
    expect(questionBank.length).toBeGreaterThanOrEqual(15);
    expect(
      new Set(questionBank.map((question) => question.id)).size,
    ).toBe(
      questionBank.length,
    );

    for (const [suite, expectedCount] of Object.entries(suiteCounts)) {
      expect(
        questionBank.filter((question) => question.suite === suite),
      ).toHaveLength(expectedCount);
    }
  });

  it.each(questionBank)(
    "$id ($suite) accepts its expected answer in the local demo evaluator",
    (question) => {
      expect(
        question.evaluationKeywords.some((keyword) =>
          question.expectedAnswer.toLowerCase().includes(keyword.toLowerCase()),
        ),
      ).toBe(true);

      const request: TutorRequest = {
        profile: {
          name: "Test Learner",
          goal: "Cloud Practitioner (CLF-C02)",
          topic: question.topic,
          difficulty: question.difficulty,
        },
        mode: "practice",
        action: "answer",
        input: question.expectedAnswer,
        attempt: 1,
        questionNumber: 1,
        quizQuestionCount: 5,
        history: [],
      };

      const reply = makeDemoReply(request);

      expect(reply.evaluation).toMatchObject({
        status: "correct",
        correct: true,
        topic: question.topic,
      });
    },
  );
});
