import source from "./aws-question-bank.json" with { type: "json" };
import { z } from "zod";
import { TOPICS } from "../../src/shared/curriculum.js";
import { DIFFICULTIES } from "../../src/shared/types.js";

const questionSchema = z.object({
  id: z.string().min(1),
  suite: z.enum(["unit", "development", "regression", "local"]),
  topic: z.enum(TOPICS),
  difficulty: z.enum(DIFFICULTIES),
  question: z.string().min(10),
  expectedAnswer: z.string().min(10),
  evaluationKeywords: z.array(z.string().min(1)).min(1),
  expectedCriteria: z.array(z.string().min(1)).min(1),
});

export const questionBank = z.array(questionSchema).parse(source);
