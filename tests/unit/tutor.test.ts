import { afterEach, describe, expect, it, vi } from "vitest";
import { buildSystemPrompt, generateTutorReply, makeDemoReply } from "../../src/server/tutor.js";
import type { TutorRequest } from "../../src/shared/types.js";

const baseRequest: TutorRequest = {
  profile: {
    name: "Alex",
    goal: "Cloud Practitioner (CLF-C02)",
    topic: "Storage & Databases",
    difficulty: "Beginner",
  },
  mode: "practice",
  action: "start",
  attempt: 1,
  questionNumber: 1,
  history: [],
};

afterEach(() => {
  delete process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_MODEL;
  vi.restoreAllMocks();
});

describe("AWS tutor prompts and demo provider", () => {
  it("tailors its instructions to the selected learner and prevents first-try spoilers", () => {
    const prompt = buildSystemPrompt({
      ...baseRequest,
      action: "answer",
      attempt: 1,
    });

    expect(prompt).not.toContain("Alex");
    expect(prompt).toContain("Topic: Storage & Databases");
    expect(prompt).toContain("Difficulty: Beginner");
    expect(prompt).toContain("do not reveal the solution on the first incorrect attempt");
  });

  it("generates a topic-focused practice prompt in demo mode", () => {
    const reply = makeDemoReply(baseRequest);

    expect(reply.provider).toBe("demo");
    expect(reply.message).toContain("Storage & Databases");
    expect(reply.evaluation.status).toBe("none");
  });

  it("gives a progressive hint before revealing a missed practice answer", () => {
    const firstAttempt = makeDemoReply({
      ...baseRequest,
      action: "answer",
      input: "I would use IAM.",
      attempt: 1,
    });
    const secondAttempt = makeDemoReply({
      ...baseRequest,
      action: "answer",
      input: "I would use IAM.",
      attempt: 2,
    });

    expect(firstAttempt.evaluation).toMatchObject({
      status: "incorrect",
      revealAnswer: false,
    });
    expect(firstAttempt.message).toContain("hint");
    expect(firstAttempt.message).not.toContain("Amazon S3, Amazon EBS");
    expect(secondAttempt.evaluation.revealAnswer).toBe(true);
    expect(secondAttempt.message).toContain("Amazon S3, Amazon EBS");
  });

  it("grades a valid topic answer and provides five-question quiz framing", () => {
    const answer = makeDemoReply({
      ...baseRequest,
      action: "answer",
      input: "S3 stores objects in buckets.",
      attempt: 1,
    });
    const quiz = makeDemoReply({
      ...baseRequest,
      action: "start",
      mode: "quiz",
      questionNumber: 3,
    });

    expect(answer.evaluation).toMatchObject({
      status: "correct",
      correct: true,
    });
    expect(quiz.message).toContain("Question 3 of 5");
  });

  it("uses the demo explicitly when no Gemini key is configured", async () => {
    const reply = await generateTutorReply(baseRequest);
    expect(reply.provider).toBe("demo");
  });

  it("uses the current Gemini Flash-Lite model by default", async () => {
    process.env.GEMINI_API_KEY = "test-api-key";
    delete process.env.GEMINI_MODEL;
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      message: "Amazon S3 stores objects in buckets.",
                      evaluation: {
                        status: "none",
                        correct: false,
                        topic: "Storage & Databases",
                        revealAnswer: false,
                      },
                    }),
                  },
                ],
              },
            },
          ],
        }),
        { headers: { "Content-Type": "application/json" } },
      ),
    );

    await generateTutorReply(baseRequest);

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining(
        "/models/gemini-3.5-flash-lite:generateContent",
      ),
      expect.any(Object),
    );
  });
});
