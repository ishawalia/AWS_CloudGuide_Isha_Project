export const MODES = ["learn", "practice", "quiz", "challenge"] as const;
export type LearningMode = (typeof MODES)[number];

export const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const MIN_QUIZ_QUESTION_COUNT = 1;
export const MAX_QUIZ_QUESTION_COUNT = 20;
export const DEFAULT_QUIZ_QUESTION_COUNT = 20;

export interface LearnerProfile {
  name: string;
  goal: string;
  topic: string;
  difficulty: Difficulty;
}

export interface ConversationEntry {
  role: "user" | "assistant";
  content: string;
}

export type EvaluationStatus = "none" | "correct" | "partial" | "incorrect";

export interface AnswerEvaluation {
  status: EvaluationStatus;
  correct: boolean;
  topic: string;
  revealAnswer: boolean;
}

export interface TutorReply {
  message: string;
  evaluation: AnswerEvaluation;
}

export type TutorAction = "start" | "answer" | "hint" | "next";

export interface TutorRequest {
  profile: LearnerProfile;
  mode: LearningMode;
  action: TutorAction;
  input?: string;
  attempt: number;
  questionNumber: number;
  quizQuestionCount: number;
  history: ConversationEntry[];
}

export interface TutorResponse extends TutorReply {
  provider: "gemini" | "demo";
}

export interface TopicProgress {
  attempts: number;
  correct: number;
}

export type ProgressByTopic = Record<string, TopicProgress>;

export interface PersistedState {
  profile: LearnerProfile;
  progress: ProgressByTopic;
  totalQuestions: number;
  correctAnswers: number;
}
