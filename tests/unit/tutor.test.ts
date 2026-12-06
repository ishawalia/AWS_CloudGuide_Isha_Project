import { afterEach, describe, expect, it, vi } from "vitest";
import { AWS_QUIZ_BANK } from "../../src/shared/aws-quiz-bank.js";
import { AWS_SERVICE_KNOWLEDGE } from "../../src/shared/curriculum.js";
import { MAX_QUIZ_QUESTION_COUNT } from "../../src/shared/types.js";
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
  quizQuestionCount: 5,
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

  it("frames configurable multiple-choice quizzes and grades letter answers", () => {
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
      quizQuestionCount: 20,
    });
    const correctChoice = makeDemoReply({
      ...baseRequest,
      action: "answer",
      mode: "quiz",
      input: "c",
      questionNumber: 3,
      quizQuestionCount: 20,
    });
    const incorrectChoice = makeDemoReply({
      ...baseRequest,
      action: "answer",
      mode: "quiz",
      input: "a",
      questionNumber: 3,
      quizQuestionCount: 20,
    });

    expect(answer.evaluation).toMatchObject({
      status: "correct",
      correct: true,
    });
    expect(quiz.message).toContain("Question 3 of 20");
    expect(quiz.message).toContain("IAM");
    expect(quiz.message).toContain("A)");
    expect(quiz.message).toContain("D)");
    expect(correctChoice.evaluation).toMatchObject({
      status: "correct",
      correct: true,
    });
    expect(incorrectChoice.evaluation).toMatchObject({
      status: "incorrect",
      correct: false,
    });
    const quizPrompt = buildSystemPrompt({
      ...baseRequest,
      mode: "quiz",
      questionNumber: 3,
      quizQuestionCount: 20,
    });
    expect(quizPrompt).toContain("four choices labelled A, B, C, and D");
    expect(quizPrompt).toContain(AWS_QUIZ_BANK[2].question);
    expect(quizPrompt).toContain(
      `Correct choice: C) ${AWS_QUIZ_BANK[2].choices[2]}`,
    );
  });

  it("provides 20 unique bank questions and grades each correct letter", () => {
    expect(AWS_QUIZ_BANK).toHaveLength(MAX_QUIZ_QUESTION_COUNT);
    expect(new Set(AWS_QUIZ_BANK.map((question) => question.id)).size).toBe(
      AWS_QUIZ_BANK.length,
    );

    AWS_QUIZ_BANK.forEach((question, index) => {
      expect(question.choices).toHaveLength(4);
      const correctLetter = String.fromCharCode(97 + question.correctIndex);
      const reply = makeDemoReply({
        ...baseRequest,
        mode: "quiz",
        action: "answer",
        input: correctLetter,
        questionNumber: index + 1,
        quizQuestionCount: MAX_QUIZ_QUESTION_COUNT,
      });

      expect(reply.evaluation).toMatchObject({
        status: "correct",
        correct: true,
        topic: question.topic,
      });
    });
  });

  it("includes service-specific knowledge in the tutor context", () => {
    const storageNotes = AWS_SERVICE_KNOWLEDGE.filter(
      (service) => service.topic === "Storage & Databases",
    );
    const prompt = buildSystemPrompt(baseRequest);

    expect(storageNotes.map((service) => service.name)).toContain("Amazon S3");
    expect(prompt).toContain("Amazon S3");
    expect(prompt).toContain("Amazon RDS");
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
