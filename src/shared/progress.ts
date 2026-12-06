import { TOPIC_RECOMMENDATIONS } from "./curriculum.js";
import type { AnswerEvaluation, ProgressByTopic } from "./types.js";

const STRENGTH_THRESHOLD = 0.7;
const MIN_ATTEMPTS_FOR_STRENGTH = 2;

export interface ProgressSummary {
  accuracy: number;
  strongAreas: string[];
  needsPractice: string[];
  nextLesson: string;
}

export function updateProgress(
  progress: ProgressByTopic,
  evaluation: AnswerEvaluation,
): ProgressByTopic {
  if (evaluation.status === "none") return progress;

  const current = progress[evaluation.topic] ?? { attempts: 0, correct: 0 };
  return {
    ...progress,
    [evaluation.topic]: {
      attempts: current.attempts + 1,
      correct: current.correct + (evaluation.correct ? 1 : 0),
    },
  };
}

export function summarizeProgress(
  progress: ProgressByTopic,
  totalQuestions: number,
  correctAnswers: number,
): ProgressSummary {
  const entries = Object.entries(progress)
    .filter(([, result]) => result.attempts > 0)
    .sort(([topicA], [topicB]) => topicA.localeCompare(topicB));

  const strongAreas = entries
    .filter(
      ([, result]) =>
        result.attempts >= MIN_ATTEMPTS_FOR_STRENGTH &&
        result.correct / result.attempts >= STRENGTH_THRESHOLD,
    )
    .map(([topic]) => topic);

  const needsPractice = entries
    .filter(
      ([, result]) =>
        result.attempts > 0 &&
        result.correct / result.attempts < STRENGTH_THRESHOLD,
    )
    .map(([topic]) => topic);

  const weakest = entries
    .filter(([, result]) => result.correct < result.attempts)
    .sort(
      ([, left], [, right]) =>
        left.correct / left.attempts - right.correct / right.attempts,
    )[0]?.[0];

  const nextLessonTopic = weakest ?? entries[0]?.[0];
  const nextLesson = nextLessonTopic
    ? (TOPIC_RECOMMENDATIONS[nextLessonTopic] ?? `Review ${nextLessonTopic}`)
    : "Start with Cloud Concepts & Global Infrastructure";

  return {
    accuracy:
      totalQuestions === 0
        ? 0
        : Math.round((correctAnswers / totalQuestions) * 100),
    strongAreas,
    needsPractice,
    nextLesson,
  };
}
