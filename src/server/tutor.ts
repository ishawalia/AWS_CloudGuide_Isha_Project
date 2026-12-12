import { z } from "zod";
import { AWS_QUIZ_BANK } from "../shared/aws-quiz-bank.js";
import {
  AWS_SERVICE_KNOWLEDGE,
  TOPICS,
} from "../shared/curriculum.js";
import type {
  AnswerEvaluation,
  TutorRequest,
  TutorReply,
  TutorResponse,
} from "../shared/types.js";

const evaluationSchema = z.object({
  status: z.enum(["none", "correct", "partial", "incorrect"]),
  correct: z.boolean(),
  topic: z.string().min(1),
  revealAnswer: z.boolean(),
});

const replySchema = z.object({
  message: z.string().min(1),
  evaluation: evaluationSchema,
});

const conceptGuide: Record<string, { anchor: string; analogy: string }> = {
  "Cloud Concepts & Global Infrastructure": {
    anchor: "AWS Regions and Availability Zones",
    analogy: "a set of campuses, each with several independent buildings",
  },
  "AWS Foundations & Shared Responsibility": {
    anchor: "the AWS shared responsibility model",
    analogy: "a building owner securing the structure while tenants secure what they place inside",
  },
  "Security, Identity & Compliance": {
    anchor: "IAM roles and least-privilege security",
    analogy: "an identity badge that grants only the access needed for a person's job",
  },
  "Compute & Serverless": {
    anchor: "Amazon EC2 and AWS Lambda",
    analogy: "renting a workshop versus calling a specialist only when needed",
  },
  "Containers & Serverless": {
    anchor: "AWS Lambda, Amazon ECS, and Amazon EKS",
    analogy: "choosing a managed task, a controlled container fleet, or a managed Kubernetes platform",
  },
  "Storage": {
    anchor: "Amazon S3, Amazon EBS, and Amazon EFS",
    analogy: "a shared object library, an attached disk, and a shared file cabinet",
  },
  "Databases": {
    anchor: "Amazon RDS, DynamoDB, and ElastiCache",
    analogy: "a managed records desk, a flexible key-value filing system, and a fast in-memory shelf",
  },
  "Storage & Databases": {
    anchor: "Amazon S3, Amazon EBS, and Amazon RDS",
    analogy: "a durable object library, an attached disk, and a managed records desk",
  },
  "Networking & Security": {
    anchor: "Amazon VPC, security groups, and IAM",
    analogy: "a private campus, its building access rules, and staff identity badges",
  },
  "Networking & Content Delivery": {
    anchor: "Amazon VPC, Route 53, and CloudFront",
    analogy: "a private campus, a directory that finds the entrance, and nearby delivery offices",
  },
  "Cost Optimization & Well-Architected": {
    anchor: "AWS cost optimization and the Well-Architected Framework",
    analogy: "matching the size of a utility plan to actual usage",
  },
  "Management, Monitoring & Governance": {
    anchor: "Amazon CloudWatch, AWS CloudTrail, and AWS Config",
    analogy: "live instrument panels, an activity log, and a compliance checklist",
  },
  "Observability, Monitoring & Governance": {
    anchor: "Amazon CloudWatch, AWS X-Ray, and AWS Config",
    analogy: "live instrument panels, a transaction trace, and a compliance checklist",
  },
  "Application Integration & Messaging": {
    anchor: "Amazon SQS, Amazon SNS, Amazon EventBridge, and AWS Step Functions",
    analogy: "mailboxes, announcements, event routing, and a workflow coordinator",
  },
  "Analytics & Data Processing": {
    anchor: "Amazon Athena, AWS Glue, and Amazon Redshift",
    analogy: "a catalog, an on-demand query desk, and a data warehouse",
  },
  "Disaster Recovery & High Availability": {
    anchor: "multi-AZ architectures and recovery objectives",
    analogy: "backup facilities, tested evacuation routes, and a measured return-to-service time",
  },
};

const topicKeywords: Record<string, string[]> = {
  "Cloud Concepts & Global Infrastructure": [
    "region",
    "availability zone",
    "az",
    "fault tolerant",
  ],
  "AWS Foundations & Shared Responsibility": [
    "shared responsibility",
    "region",
    "availability zone",
    "support",
  ],
  "Security, Identity & Compliance": [
    "iam",
    "least privilege",
    "mfa",
    "kms",
    "compliance",
  ],
  "Compute & Serverless": ["ec2", "lambda", "auto scaling", "load balancer"],
  "Containers & Serverless": ["lambda", "ecs", "eks", "container", "serverless"],
  "Storage": ["s3", "ebs", "efs", "glacier", "object", "block"],
  "Databases": ["rds", "aurora", "dynamodb", "elasticache", "database"],
  "Storage & Databases": ["s3", "ebs", "efs", "rds", "dynamodb", "object"],
  "Networking & Security": [
    "vpc",
    "subnet",
    "security group",
    "iam",
    "kms",
  ],
  "Networking & Content Delivery": [
    "vpc",
    "subnet",
    "route 53",
    "cloudfront",
    "security group",
  ],
  "Cost Optimization & Well-Architected": [
    "right-size",
    "rightsizing",
    "cost",
    "well-architected",
    "spot",
    "reserved",
  ],
  "Management, Monitoring & Governance": [
    "cloudwatch",
    "cloudtrail",
    "config",
    "systems manager",
    "monitor",
    "audit",
  ],
  "Observability, Monitoring & Governance": [
    "cloudwatch",
    "x-ray",
    "cloudtrail",
    "config",
    "alarm",
    "governance",
  ],
  "Application Integration & Messaging": [
    "sqs",
    "sns",
    "eventbridge",
    "step functions",
    "message",
    "queue",
  ],
  "Analytics & Data Processing": [
    "athena",
    "glue",
    "redshift",
    "analytics",
    "data warehouse",
  ],
  "Disaster Recovery & High Availability": [
    "multi-az",
    "backup",
    "disaster",
    "recovery",
    "rto",
    "rpo",
  ],
};

function getQuizQuestion(request: TutorRequest) {
  const question = AWS_QUIZ_BANK[request.questionNumber - 1];
  if (!question) {
    throw new RangeError(`Quiz question ${request.questionNumber} is not available.`);
  }
  return question;
}

function getDemoQuizQuestion(request: TutorRequest): string {
  const question = getQuizQuestion(request);
  const options = question.choices
    .map((choice, index) => `${String.fromCharCode(65 + index)}) ${choice}`)
    .join("\n");

  return `### Question ${request.questionNumber} of ${request.quizQuestionCount}\n\n**Topic: ${question.topic}**\n\n${question.question}\n\n${options}\n\nReply with A, B, C, or D.`;
}

function getDemoQuizAnswerIndex(
  input: string | undefined,
  choices: readonly string[],
) {
  const answer = input?.trim() ?? "";
  const letterMatch = answer.match(/^([A-D])(?:$|[\s).,:-])/i);
  if (letterMatch) return letterMatch[1].toUpperCase().charCodeAt(0) - 65;
  return choices.findIndex(
    (choice) => choice.toLowerCase() === answer.toLowerCase(),
  );
}

export class GeminiError extends Error {
  constructor(
    message: string,
    readonly statusCode = 502,
  ) {
    super(message);
    this.name = "GeminiError";
  }
}

export function buildSystemPrompt(request: TutorRequest): string {
  const serviceReferences = AWS_SERVICE_KNOWLEDGE.filter(
    (service) => service.topic === request.profile.topic,
  )
    .map(
      (service) =>
        `- ${service.name}: ${service.purpose} Example: ${service.example}`,
    )
    .join("\n");
  const quizQuestion =
    request.mode === "quiz"
      ? AWS_QUIZ_BANK[request.questionNumber - 1]
      : undefined;

  return [
    "You are AWS CloudGuide, a patient, encouraging AWS cloud tutor.",
    "Stay focused on AWS cloud learning. For unrelated requests, politely redirect to AWS.",
    "Start explanations with a plain-language analogy, then give accurate AWS details.",
    `Goal: ${request.profile.goal}. Topic: ${request.profile.topic}.`,
    `Difficulty: ${request.profile.difficulty}.`,
    `Mode: ${request.mode}. Action: ${request.action}.`,
    `Quiz question number: ${request.questionNumber} of ${request.quizQuestionCount}.`,
    `Attempt number for the current question: ${request.attempt}.`,
    `AWS service reference for the selected topic:\n${serviceReferences}`,
    "In Learn mode, explain the topic with key features and use cases, then ask one quick check-in question.",
    "In Practice mode, ask one fresh, realistic AWS scenario at a time.",
    "In Quiz mode, use the supplied AWS question-bank item verbatim with four choices labelled A, B, C, and D; do not reveal the correct choice in the question.",
    "In Architecture mode, state a real business requirement and ask the learner to choose a suitable service design.",
    "On a hint request, give one progressive clue without revealing the answer.",
    "When evaluating a Practice or Architecture answer, do not reveal the solution on the first incorrect attempt; provide a useful hint instead. On a later attempt, explain the solution.",
    "For Quiz answers, accept a choice letter (A, B, C, or D, case-insensitive) or the full text of a choice as the selected answer to the most recent quiz question. Evaluate it and explain the correct choice.",
    "For Quiz evaluations, set evaluation.topic to the topic attached to the supplied question-bank item.",
    "Adapt wording and complexity to the selected difficulty. Never claim a learner is correct without evidence.",
    "When the learner is consistently correct, make the next question slightly more challenging while respecting their selected difficulty; scaffold after mistakes.",
    "For ordinary Learn-mode questions or off-topic redirections, use evaluation status 'none'.",
    "Return only a JSON object matching the requested schema. The evaluation status must be none, correct, partial, or incorrect.",
    "For no evaluation use correct=false and revealAnswer=false. Set evaluation.topic to the selected topic, except in Quiz mode where it must be the bank question topic.",
    "Keep responses scannable with concise Markdown, bullets, and fenced code only when useful.",
    ...(quizQuestion
      ? [
          `Use this question-bank item for the current quiz question. On start or next, present the question and four choices exactly; on answer, evaluate against the key and explain the result.`,
          `Question: ${quizQuestion.question}`,
          `Topic: ${quizQuestion.topic}`,
          `Choices: ${quizQuestion.choices.map((choice, index) => `${String.fromCharCode(65 + index)}) ${choice}`).join(" | ")}`,
          `Correct choice: ${String.fromCharCode(65 + quizQuestion.correctIndex)}) ${quizQuestion.choices[quizQuestion.correctIndex]}. Explanation: ${quizQuestion.explanation}`,
        ]
      : []),
  ].join("\n");
}

export function makeDemoReply(request: TutorRequest): TutorResponse {
  const topic = TOPICS.includes(request.profile.topic as (typeof TOPICS)[number])
    ? request.profile.topic
    : TOPICS[0];
  const guide = conceptGuide[topic];
  const evaluation: AnswerEvaluation = {
    status: "none",
    correct: false,
    topic,
    revealAnswer: false,
  };
  const displayName = request.profile.name.trim() || "Learner";

  if (request.action === "hint") {
    return {
      provider: "demo",
      evaluation,
      message: `**Hint:** Think about the job each AWS service is designed to do in **${topic}**. What needs to be stored, connected, secured, or scaled?`,
    };
  }

  if (request.action === "answer" && request.mode !== "learn") {
    if (request.mode === "quiz") {
      const question = getQuizQuestion(request);
      const selectedIndex = getDemoQuizAnswerIndex(
        request.input,
        question.choices,
      );
      const correct = selectedIndex === question.correctIndex;
      const correctLabel = String.fromCharCode(65 + question.correctIndex);

      return {
        provider: "demo",
        evaluation: {
          status: correct ? "correct" : "incorrect",
          correct,
          topic: question.topic,
          revealAnswer: true,
        },
        message: correct
          ? `**Correct, ${displayName}!** ${correctLabel}) ${question.choices[question.correctIndex]} is right. ${question.explanation}`
          : `**Not quite.** The correct choice is **${correctLabel}) ${question.choices[question.correctIndex]}**. ${question.explanation}`,
      };
    }

    const answer = (request.input ?? "").toLowerCase();
    const containsExpectedTerm = (topicKeywords[topic] ?? []).some((keyword) =>
      answer.includes(keyword),
    );
    const correct = answer.trim().length > 0 && containsExpectedTerm;
    const status = correct ? "correct" : answer.trim() ? "incorrect" : "none";
    const revealAnswer = correct || request.attempt > 1;

    return {
      provider: "demo",
      evaluation: {
        status,
        correct,
        topic,
        revealAnswer,
      },
      message: correct
        ? `**Correct direction, ${displayName}.** Your answer connects the requirement to ${guide.anchor}. In a live Gemini session, the tutor can evaluate the architectural trade-offs in more depth.`
        : status === "none"
          ? "Share your reasoning in a sentence and I’ll help you work through it."
          : revealAnswer
            ? `**Not quite yet.** A strong starting point for this topic is **${guide.anchor}**. Think about the requirement first, then choose the AWS service whose main job matches it. This demo uses simple keyword checks; add a Gemini API key for contextual evaluation.`
            : `**Good attempt.** Here’s a hint: the key idea in this scenario is ${guide.analogy}. Which AWS service best matches that job? Try again before checking the solution.`
    };
  }

  if (request.action === "start" && request.mode === "learn") {
    const serviceNotes = AWS_SERVICE_KNOWLEDGE.filter(
      (service) => service.topic === topic,
    )
      .map(
        (service) =>
          `- **${service.name}:** ${service.purpose} Example: ${service.example}`,
      )
      .join("\n");
    return {
      provider: "demo",
      evaluation,
      message: `## ${topic}\n\nHi ${displayName}! Imagine ${guide.analogy}. That’s a useful first way to think about **${guide.anchor}**.\n\n### AWS services in this area\n${serviceNotes}\n\n- **What to remember:** Match each service to the job it is designed to do.\n- **Why it matters:** Good AWS designs balance reliability, security, and cost.\n- **At your ${request.profile.difficulty.toLowerCase()} level:** Start with the requirement, then compare the relevant AWS services.\n\n**Quick check-in:** What is one requirement you would clarify before choosing an AWS service?`,
    };
  }

  if (
    (request.action === "start" || request.action === "next") &&
    request.mode === "quiz"
  ) {
    return {
      provider: "demo",
      evaluation,
      message: `${getDemoQuizQuestion(request)}\n\n*This quiz uses the CloudGuide AWS service question bank.*`,
    };
  }

  if (request.action === "start" && request.mode === "challenge") {
    return {
      provider: "demo",
      evaluation,
      message: `## Architecture challenge\n\nA growing team needs a reliable solution involving **${topic}**. Describe the AWS service or combination you would choose, and explain one trade-off you would consider.\n\n*Tip: Start with availability, security, and expected traffic.*`,
    };
  }

  if (request.action === "start" || request.action === "next") {
    return {
      provider: "demo",
      evaluation,
      message: `## Your scenario\n\nA team needs to solve a problem involving **${topic}**. Which AWS service or design would you choose, and what requirement led you to that choice?\n\n*For more specific, dynamically generated scenarios, add a Gemini API key.*`,
    };
  }

  if (request.mode === "learn") {
    return {
      provider: "demo",
      evaluation,
      message: `A good starting point is **${guide.anchor}**. Think of it as ${guide.analogy}. Which part would you like to explore next: its purpose, a real-world use case, or how it compares with another AWS service?\n\n*Add a Gemini API key for free-form, personalized AI explanations.*`,
    };
  }

  return {
    provider: "demo",
    evaluation,
    message: `Consider how **${guide.anchor}** maps to the requirement. What would you choose, and why?`,
  };
}

async function requestGemini(request: TutorRequest): Promise<TutorReply> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return makeDemoReply(request);

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  if (!/^gemini-[a-zA-Z0-9._-]+$/.test(model)) {
    throw new GeminiError("GEMINI_MODEL contains an invalid model name.", 500);
  }

  let response: Response;
  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        signal: AbortSignal.timeout(30_000),
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: buildSystemPrompt(request) }],
          },
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: JSON.stringify({
                    action: request.action,
                    learnerInput: request.input ?? "",
                    recentConversation: request.history.slice(-8),
                  }),
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              properties: {
                message: { type: "STRING" },
                evaluation: {
                  type: "OBJECT",
                  properties: {
                    status: {
                      type: "STRING",
                      enum: ["none", "correct", "partial", "incorrect"],
                    },
                    correct: { type: "BOOLEAN" },
                    topic: { type: "STRING" },
                    revealAnswer: { type: "BOOLEAN" },
                  },
                  required: ["status", "correct", "topic", "revealAnswer"],
                },
              },
              required: ["message", "evaluation"],
            },
          },
        }),
      },
    );
  } catch (error) {
    if (error instanceof TypeError) {
      throw new GeminiError(
        "Could not reach Gemini. Check the server's network connection and try again.",
      );
    }
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new GeminiError("Gemini did not respond within 30 seconds. Try again.");
    }
    throw error;
  }

  if (!response.ok) {
    const statusCode = response.status === 429 ? 503 : 502;
    const detail =
      response.status === 401 || response.status === 403
        ? "Gemini rejected the API key. Check GEMINI_API_KEY."
        : response.status === 429
          ? "Gemini rate limit reached. Wait briefly, then try again."
          : `Gemini returned HTTP ${response.status}. Check the model and API configuration.`;
    throw new GeminiError(detail, statusCode);
  }

  let result: unknown;
  try {
    result = await response.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new GeminiError("Gemini returned an unreadable response.");
    }
    throw error;
  }

  const generatedText = extractGeneratedText(result);
  if (!generatedText) {
    throw new GeminiError("Gemini returned no generated text.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(generatedText);
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new GeminiError("Gemini response was not valid JSON.");
    }
    throw error;
  }

  const reply = replySchema.safeParse(parsed);
  if (!reply.success) {
    throw new GeminiError("Gemini response did not match the tutor response format.");
  }

  return reply.data;
}

function extractGeneratedText(result: unknown): string | undefined {
  if (typeof result !== "object" || result === null || !("candidates" in result)) {
    return undefined;
  }
  const candidates = result.candidates;
  if (!Array.isArray(candidates) || candidates.length === 0) return undefined;
  const first = candidates[0];
  if (typeof first !== "object" || first === null || !("content" in first)) {
    return undefined;
  }
  const content = first.content;
  if (typeof content !== "object" || content === null || !("parts" in content)) {
    return undefined;
  }
  const parts = content.parts;
  if (!Array.isArray(parts)) return undefined;
  const textPart = parts.find(
    (part): part is { text: string } =>
      typeof part === "object" &&
      part !== null &&
      "text" in part &&
      typeof part.text === "string",
  );
  return textPart?.text;
}

export async function generateTutorReply(
  request: TutorRequest,
): Promise<TutorResponse> {
  if (!process.env.GEMINI_API_KEY?.trim()) {
    return { ...makeDemoReply(request), provider: "demo" };
  }

  return {
    ...(await requestGemini(request)),
    provider: "gemini",
  };
}
