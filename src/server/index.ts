import "dotenv/config";
import express from "express";
import { rateLimit } from "express-rate-limit";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { GOALS, TOPICS } from "../shared/curriculum.js";
import {
  DEFAULT_QUIZ_QUESTION_COUNT,
  DIFFICULTIES,
  MAX_QUIZ_QUESTION_COUNT,
  MIN_QUIZ_QUESTION_COUNT,
  MODES,
} from "../shared/types.js";
import { GeminiError, generateTutorReply } from "./tutor.js";

const tutorRequestSchema = z.object({
  profile: z.object({
    name: z.string().max(80),
    goal: z.enum(GOALS),
    topic: z.enum(TOPICS),
    difficulty: z.enum(DIFFICULTIES),
  }),
  mode: z.enum(MODES),
  action: z.enum(["start", "answer", "hint", "next"]),
  input: z.string().max(2_000).optional(),
  attempt: z.number().int().min(1).max(10),
  questionNumber: z.number().int().min(1).max(MAX_QUIZ_QUESTION_COUNT),
  quizQuestionCount: z
    .number()
    .int()
    .min(MIN_QUIZ_QUESTION_COUNT)
    .max(MAX_QUIZ_QUESTION_COUNT)
    .default(DEFAULT_QUIZ_QUESTION_COUNT),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(2_000),
      }),
    )
    .max(8),
}).superRefine((request, context) => {
  if (
    request.mode === "quiz" &&
    request.questionNumber > request.quizQuestionCount
  ) {
    context.addIssue({
      code: "custom",
      path: ["questionNumber"],
      message: "Question number cannot exceed the selected quiz length.",
    });
  }
});

const app = express();
const port = Number(process.env.PORT ?? 3001);
const projectRoot = fileURLToPath(new URL("../../", import.meta.url));
const tutorLimiter = rateLimit({
  windowMs: 60_000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many tutor requests. Wait a minute before trying again.",
  },
});

app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);

app.get("/api/health", (_request, response) => {
  response.json({
    status: "ok",
    provider: process.env.GEMINI_API_KEY?.trim() ? "gemini" : "demo",
  });
});

app.post("/api/tutor", tutorLimiter, async (request, response, next) => {
  const parsed = tutorRequestSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({
      error: "Tutor request is invalid.",
      details: parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  try {
    const reply = await generateTutorReply(parsed.data);
    response.json(reply);
  } catch (error) {
    if (error instanceof GeminiError) {
      console.error(`Tutor provider error (${error.statusCode}): ${error.message}`);
      response.status(error.statusCode).json({ error: error.message });
      return;
    }
    next(error);
  }
});

if (process.env.NODE_ENV === "production") {
  const clientDist = resolve(projectRoot, "dist");
  app.use(express.static(clientDist));
  app.get(/.*/, (_request, response) => {
    response.sendFile(resolve(clientDist, "index.html"));
  });
}

app.listen(port, "0.0.0.0", () => {
  console.log(`AWS CloudGuide server listening on port ${port}`);
});
