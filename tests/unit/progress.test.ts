import { describe, expect, it } from "vitest";
import { summarizeProgress, updateProgress } from "../../src/shared/progress.js";
import type { AnswerEvaluation } from "../../src/shared/types.js";

const storageTopic = "Storage & Databases";

function evaluation(
  status: AnswerEvaluation["status"],
  correct: boolean,
  topic = storageTopic,
): AnswerEvaluation {
  return { status, correct, topic, revealAnswer: status !== "none" };
}

describe("learner progress", () => {
  it("does not count non-evaluated messages", () => {
    const previous = { [storageTopic]: { attempts: 1, correct: 1 } };

    expect(updateProgress(previous, evaluation("none", false))).toBe(previous);
  });

  it("tracks evaluated attempts without mutating prior state", () => {
    const previous = { [storageTopic]: { attempts: 1, correct: 1 } };
    const updated = updateProgress(previous, evaluation("incorrect", false));

    expect(updated[storageTopic]).toEqual({ attempts: 2, correct: 1 });
    expect(previous[storageTopic]).toEqual({ attempts: 1, correct: 1 });
  });

  it("identifies strengths, weak areas, accuracy, and the next lesson", () => {
    const progress = {
      [storageTopic]: { attempts: 3, correct: 2 },
      "Compute & Serverless": { attempts: 2, correct: 2 },
    };

    expect(summarizeProgress(progress, 5, 4)).toEqual({
      accuracy: 80,
      strongAreas: ["Compute & Serverless"],
      needsPractice: [storageTopic],
      nextLesson:
        "AWS storage choices: object, block, file, and managed databases",
    });
  });

  it("starts with a helpful recommendation and zero accuracy", () => {
    expect(summarizeProgress({}, 0, 0)).toEqual({
      accuracy: 0,
      strongAreas: [],
      needsPractice: [],
      nextLesson: "Start with Cloud Concepts & Global Infrastructure",
    });
  });
});
