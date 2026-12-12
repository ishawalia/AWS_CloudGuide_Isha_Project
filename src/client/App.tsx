import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Award,
  BookOpen,
  Check,
  CircleHelp,
  Clock3,
  Cloud,
  Compass,
  Lightbulb,
  LoaderCircle,
  MessageCircle,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  X,
} from "lucide-react";
import {
  GOALS,
  MODE_DETAILS,
  TOPIC_BEST_PRACTICES,
  TOPICS,
} from "../shared/curriculum.js";
import { AWS_QUIZ_BANK } from "../shared/aws-quiz-bank.js";
import { summarizeProgress, updateProgress } from "../shared/progress.js";
import {
  DEFAULT_QUIZ_QUESTION_COUNT,
  DIFFICULTIES,
  MAX_QUIZ_QUESTION_COUNT,
  MIN_QUIZ_QUESTION_COUNT,
} from "../shared/types.js";
import type {
  AnswerEvaluation,
  ConversationEntry,
  Difficulty,
  LearningMode,
  LearnerProfile,
  PersistedState,
  TutorAction,
  TutorRequest,
  TutorResponse,
} from "../shared/types.js";
import MarkdownMessage from "./components/MarkdownMessage.js";

const STORAGE_KEY = "aws-cloudguide-state-v1";

const initialProfile: LearnerProfile = {
  name: "Alex",
  goal: GOALS[0],
  topic: TOPICS[0],
  difficulty: "Beginner",
};

interface ChatMessage extends ConversationEntry {
  id: string;
  evaluation?: AnswerEvaluation;
}

interface HealthResponse {
  status: "ok";
  provider: "gemini" | "demo";
}

function readSavedState(): PersistedState {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return {
      profile: initialProfile,
      progress: {},
      totalQuestions: 0,
      correctAnswers: 0,
    };
  }

  try {
    const saved: unknown = JSON.parse(raw);
    if (typeof saved !== "object" || saved === null) {
      throw new SyntaxError("Saved learner state is not an object.");
    }

    const candidate = saved as Partial<PersistedState>;
    const totalQuestions = candidate.totalQuestions;
    const correctAnswers = candidate.correctAnswers;
    const validDifficulty = DIFFICULTIES.some(
      (difficulty) => difficulty === candidate.profile?.difficulty,
    );
    if (
      typeof candidate.profile?.name !== "string" ||
      !GOALS.some((goal) => goal === candidate.profile?.goal) ||
      !TOPICS.some((topic) => topic === candidate.profile?.topic) ||
      !validDifficulty ||
      !isProgressByTopic(candidate.progress) ||
      typeof totalQuestions !== "number" ||
      !Number.isSafeInteger(totalQuestions) ||
      totalQuestions < 0 ||
      typeof correctAnswers !== "number" ||
      !Number.isSafeInteger(correctAnswers) ||
      correctAnswers < 0 ||
      correctAnswers > totalQuestions
    ) {
      throw new SyntaxError("Saved learner state has an invalid shape.");
    }

    return candidate as PersistedState;
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    console.warn("Saved learner state could not be loaded; starting a fresh session.", error);
    return {
      profile: initialProfile,
      progress: {},
      totalQuestions: 0,
      correctAnswers: 0,
    };
  }
}

function isProgressByTopic(
  value: unknown,
): value is PersistedState["progress"] {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  return Object.values(value).every((item) => {
    if (typeof item !== "object" || item === null || Array.isArray(item)) {
      return false;
    }
    const result = item as Record<string, unknown>;
    const attempts = result.attempts;
    const correct = result.correct;
    return (
      typeof attempts === "number" &&
      Number.isSafeInteger(attempts) &&
      typeof correct === "number" &&
      Number.isSafeInteger(correct) &&
      attempts >= 0 &&
      correct >= 0 &&
      correct <= attempts
    );
  });
}

function newMessage(
  role: ChatMessage["role"],
  content: string,
  evaluation?: AnswerEvaluation,
): ChatMessage {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    ...(evaluation ? { evaluation } : {}),
  };
}

function App() {
  const [savedState] = useState(readSavedState);
  const [profile, setProfile] = useState(savedState.profile);
  const [progress, setProgress] = useState(savedState.progress);
  const [totalQuestions, setTotalQuestions] = useState(savedState.totalQuestions);
  const [correctAnswers, setCorrectAnswers] = useState(savedState.correctAnswers);
  const [mode, setMode] = useState<LearningMode>("learn");
  const [provider, setProvider] = useState<"gemini" | "demo">("demo");
  const [messages, setMessages] = useState<ChatMessage[]>([
    newMessage(
      "assistant",
      "Welcome to **AWS CloudGuide**. Choose a learning mode, set your topic and level, and we’ll work through AWS one idea at a time.",
    ),
  ]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [serverAvailable, setServerAvailable] = useState(true);
  const [showSummary, setShowSummary] = useState(false);
  const [quizAnswered, setQuizAnswered] = useState(0);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [quizQuestionAnswered, setQuizQuestionAnswered] = useState(false);
  const [quizQuestionCount, setQuizQuestionCount] = useState(
    DEFAULT_QUIZ_QUESTION_COUNT,
  );
  const [quizStarted, setQuizStarted] = useState(false);
  const [practiceAnswersEvaluated, setPracticeAnswersEvaluated] = useState(0);
  const [questionAttempt, setQuestionAttempt] = useState(0);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const requestLock = useRef(false);

  const summary = useMemo(
    () => summarizeProgress(progress, totalQuestions, correctAnswers),
    [progress, totalQuestions, correctAnswers],
  );

  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        profile,
        progress,
        totalQuestions,
        correctAnswers,
      } satisfies PersistedState),
    );
  }, [profile, progress, totalQuestions, correctAnswers]);

  useEffect(() => {
    let active = true;
    fetch("/api/health")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Tutor server responded with HTTP ${response.status}.`);
        }
        return (await response.json()) as HealthResponse;
      })
      .then((health) => {
        if (!active) return;
        setProvider(health.provider);
        setServerAvailable(true);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setServerAvailable(false);
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Could not connect to the tutor server.",
        );
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  async function requestTutor(
    requestedMode: LearningMode,
    action: TutorAction,
    input?: string,
    learnerProfile: LearnerProfile = profile,
    requestedQuestionNumber?: number,
  ): Promise<void> {
    if (requestLock.current) return;
    requestLock.current = true;
    setBusy(true);
    setErrorMessage("");

    const history: ConversationEntry[] = messages.slice(-8).map(({ role, content }) => ({
      role,
      content,
    }));
    const questionNumber =
      requestedQuestionNumber ??
      (requestedMode === "quiz"
        ? Math.min(quizAnswered + 1, quizQuestionCount)
        : 1);
    const request: TutorRequest = {
      profile: learnerProfile,
      mode: requestedMode,
      action,
      ...(input ? { input } : {}),
      attempt: action === "answer" ? questionAttempt + 1 : 1,
      questionNumber,
      quizQuestionCount,
      history,
    };

    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });
      const result = (await response.json()) as
        | TutorResponse
        | { error?: string };
      if (!response.ok) {
        throw new Error(
          "error" in result && result.error
            ? result.error
            : `Tutor request failed with HTTP ${response.status}.`,
        );
      }

      const reply = result as TutorResponse;
      setProvider(reply.provider);
      setServerAvailable(true);
      setMessages((current) => [
        ...current,
        newMessage("assistant", reply.message, reply.evaluation),
      ]);

      if (action === "answer" && reply.evaluation.status !== "none") {
        setProgress((current) => updateProgress(current, reply.evaluation));
        setTotalQuestions((current) => current + 1);
        if (requestedMode === "practice") {
          setPracticeAnswersEvaluated((current) => current + 1);
        }
        if (reply.evaluation.correct) {
          setCorrectAnswers((current) => current + 1);
          if (requestedMode === "quiz") {
            setQuizCorrect((current) =>
              Math.min(current + 1, quizQuestionCount),
            );
          }
        }
        setQuestionAttempt((current) => current + 1);
        if (requestedMode === "quiz") {
          setQuizAnswered((current) =>
            Math.min(current + 1, quizQuestionCount),
          );
          setQuizQuestionAnswered(true);
        }
      } else if (action === "start" || action === "next") {
        setQuestionAttempt(0);
        if (requestedMode === "quiz") setQuizQuestionAnswered(false);
      }
    } catch (error) {
      if (requestedMode === "quiz" && action === "start") {
        setQuizStarted(false);
      }
      setErrorMessage(
        error instanceof Error ? error.message : "The tutor request failed.",
      );
    } finally {
      setBusy(false);
      requestLock.current = false;
    }
  }

  function updateProfile<K extends keyof LearnerProfile>(
    key: K,
    value: LearnerProfile[K],
  ) {
    setProfile((current) => ({ ...current, [key]: value }));
  }

  function chooseMode(nextMode: LearningMode) {
    if (busy) return;
    setMode(nextMode);
    setQuestionAttempt(0);
    if (nextMode === "quiz") {
      setMessages([
        newMessage(
          "assistant",
          "## Quiz mode\n\nChoose 1–20 questions, then start a fresh AWS knowledge check.",
        ),
      ]);
      setDraft("");
      setQuizAnswered(0);
      setQuizCorrect(0);
      setQuizQuestionAnswered(false);
      setQuizStarted(false);
      return;
    }
    setMessages([
      newMessage(
        "assistant",
        nextMode === "practice"
          ? "## Practice mode\n\nA fresh AWS scenario is starting."
          : nextMode === "challenge"
            ? "## Architecture challenge\n\nA fresh AWS design scenario is starting."
            : "## Learn mode\n\nChoose a concept and I’ll explain it.",
      ),
    ]);
    setDraft("");
    void requestTutor(nextMode, "start");
  }

  function startQuiz() {
    if (busy || !serverAvailable) return;
    setQuizAnswered(0);
    setQuizCorrect(0);
    setQuizQuestionAnswered(false);
    setQuizStarted(true);
    setQuestionAttempt(0);
    void requestTutor("quiz", "start", undefined, profile, 1);
  }

  function submitAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const answer = draft.trim();
    if (
      !answer ||
      !canAnswer ||
      (mode === "quiz" &&
        (quizQuestionAnswered || quizAnswered >= quizQuestionCount))
    ) return;

    setDraft("");
    setMessages((current) => [...current, newMessage("user", answer)]);
    void requestTutor(mode, "answer", answer);
  }

  function resetSession() {
    setMessages([
      newMessage(
        "assistant",
        "Session reset. Your learner profile and progress summary are still saved. Pick a mode when you’re ready to continue.",
      ),
    ]);
    setQuestionAttempt(0);
    setQuizAnswered(0);
    setQuizCorrect(0);
    setQuizQuestionAnswered(false);
    setQuizStarted(false);
    setPracticeAnswersEvaluated(0);
    setShowSummary(false);
    setErrorMessage("");
  }

  const canRequest = serverAvailable && !busy;
  const canAnswer = canRequest && (mode !== "quiz" || quizStarted);
  return (
    <div className="app-shell">
      <header className="topbar">
        <a
          className="brand-lockup"
          href="#main"
          aria-label="AWS CloudGuide home"
          onClick={(event) => event.preventDefault()}
        >
          <span className="brand-mark" aria-hidden="true">
            <Cloud size={21} strokeWidth={2.2} />
          </span>
          <span className="brand-wordmark">cloudguide</span>
          <span className="brand-divider" />
          <span className="brand-product">AWS learning studio</span>
        </a>
        <div className="topbar-right">
          <div
            className={`connection-pill ${provider === "gemini" ? "connection-live" : ""}`}
            aria-live="polite"
          >
            <span className="connection-dot" />
            {provider === "gemini" ? "Gemini AI connected" : "Demo tutor"}
          </div>
          <button
            className="avatar-button"
            type="button"
            aria-label={`Learner profile for ${profile.name || "Alex"}`}
            title={profile.name || "Learner"}
          >
            {(profile.name.trim()[0] || "A").toUpperCase()}
          </button>
        </div>
      </header>

      <main id="main" className="dashboard">
        <section className="welcome-row">
          <div>
            <div className="eyebrow"><Sparkles size={14} /> YOUR PERSONAL AWS STUDY SPACE</div>
            <h1>Learn cloud, <span>one concept at a time.</span></h1>
            <p className="welcome-copy">
              A focused tutor for your AWS journey — built around your goals, not a one-size-fits-all course.
            </p>
          </div>
          <div className="welcome-badges">
            <span className="soft-badge"><ShieldCheck size={14} /> AWS focused</span>
            <span className="soft-badge"><Clock3 size={14} /> Progress saved</span>
          </div>
        </section>

        <section className="profile-card" aria-label="Learner personalization">
          <div className="profile-heading">
            <div className="section-icon profile-icon"><Compass size={18} /></div>
            <div>
              <h2>Make it yours</h2>
              <p>Your tutor adapts to your target and current level.</p>
            </div>
            <span className="saved-indicator"><span /> Saved on this device</span>
          </div>
          <div className="profile-fields">
            <label className="field-control">
              <span>Learner name</span>
              <input
                aria-label="Learner name"
                maxLength={80}
                onChange={(event) => updateProfile("name", event.target.value)}
                placeholder="What should we call you?"
                value={profile.name}
              />
            </label>
            <label className="field-control">
              <span>Your learning goal</span>
              <select
                aria-label="Your learning goal"
                onChange={(event) => updateProfile("goal", event.target.value)}
                value={profile.goal}
              >
                {GOALS.map((goal) => <option key={goal}>{goal}</option>)}
              </select>
            </label>
            <label className="field-control field-topic">
              <span>Study topic</span>
              <select
                aria-label="Study topic"
                onChange={(event) => updateProfile("topic", event.target.value)}
                value={profile.topic}
              >
                {TOPICS.map((topic) => <option key={topic}>{topic}</option>)}
              </select>
            </label>
            <label className="field-control">
              <span>Difficulty</span>
              <select
                aria-label="Difficulty"
                onChange={(event) =>
                  updateProfile("difficulty", event.target.value as Difficulty)
                }
                value={profile.difficulty}
              >
                {DIFFICULTIES.map((difficulty) => (
                  <option key={difficulty}>{difficulty}</option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <div className="workspace-grid">
          <section className="tutor-panel" aria-label="AWS tutor">
            <div className="tutor-panel-top">
              <div className="mode-intro">
                <div className="mode-heading">
                  <span className="section-icon chat-icon"><MessageCircle size={18} /></span>
                  <div>
                    <h2>Your learning session</h2>
                    <p>Pick a mode and start exploring.</p>
                  </div>
                </div>
              </div>
              <div className="active-topic">
                <span>NOW LEARNING</span>
                <strong title={profile.topic}>{profile.topic}</strong>
                <span className="difficulty-tag">{profile.difficulty}</span>
              </div>
            </div>

            <div className="mode-tabs" role="tablist" aria-label="Learning modes">
              {MODE_DETAILS.map((item, index) => {
                const Icon = [BookOpen, Target, CircleHelp, Cloud][index];
                return (
                  <button
                    aria-label={`${item.label} Mode`}
                    aria-selected={mode === item.id}
                    className={`mode-tab ${mode === item.id ? "mode-tab-active" : ""}`}
                    disabled={busy}
                    key={item.id}
                    onClick={() => chooseMode(item.id)}
                    role="tab"
                    type="button"
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mode-caption">
              <span>{MODE_DETAILS.find((item) => item.id === mode)?.description}</span>
              {mode === "quiz" && quizStarted && (
                <span className="quiz-progress">
                  <span>{quizAnswered}</span> / {quizQuestionCount} answered
                </span>
              )}
            </div>

            {mode === "quiz" && !quizStarted && (
              <div className="quiz-setup">
                <label htmlFor="quiz-question-count">Number of questions</label>
                <select
                  id="quiz-question-count"
                  disabled={!canRequest}
                  onChange={(event) =>
                    setQuizQuestionCount(Number(event.currentTarget.value))
                  }
                  value={quizQuestionCount}
                >
                  {Array.from(
                    {
                      length:
                        MAX_QUIZ_QUESTION_COUNT -
                        MIN_QUIZ_QUESTION_COUNT +
                        1,
                    },
                    (_, index) => MIN_QUIZ_QUESTION_COUNT + index,
                  ).map((count) => (
                    <option key={count} value={count}>{count}</option>
                  ))}
                </select>
                <span className="quiz-coverage">
                  Questions span core AWS services and concepts.
                </span>
                <button
                  className="quiz-start-button"
                  disabled={!canRequest}
                  onClick={startQuiz}
                  type="button"
                >
                  Start quiz
                </button>
              </div>
            )}

            {provider === "demo" && (
              <div className="demo-notice" role="status">
                <Lightbulb size={15} />
                <span>
                  <strong>Demo tutor.</strong> Add a Gemini API key to enable fresh AI-generated lessons and contextual feedback.
                </span>
              </div>
            )}

            {errorMessage && (
              <div className="error-banner" role="alert">
                <span>{errorMessage}</span>
                <button
                  aria-label="Dismiss error"
                  onClick={() => setErrorMessage("")}
                  type="button"
                >
                  <X size={15} />
                </button>
                {!serverAvailable && (
                  <button
                    className="retry-button"
                    onClick={() => window.location.reload()}
                    type="button"
                  >
                    Retry
                  </button>
                )}
              </div>
            )}

            <div className="conversation" aria-live="polite" aria-label="Tutor conversation">
              {messages.map((message) => (
                <article
                  className={`message-row ${message.role === "user" ? "message-user" : ""}`}
                  key={message.id}
                >
                  {message.role === "assistant" ? (
                    <div className="tutor-avatar" aria-hidden="true"><Cloud size={17} /></div>
                  ) : (
                    <div className="user-avatar" aria-hidden="true">
                      {(profile.name.trim()[0] || "A").toUpperCase()}
                    </div>
                  )}
                  <div className="message-content-wrap">
                    <div className="message-meta">
                      <strong>{message.role === "assistant" ? "CloudGuide" : profile.name || "You"}</strong>
                      {message.evaluation && message.evaluation.status !== "none" && (
                        <span className={`evaluation-tag evaluation-${message.evaluation.status}`}>
                          {message.evaluation.status === "correct" && <Check size={12} />}
                          {message.evaluation.status === "partial" ? "Partially correct" : message.evaluation.status}
                        </span>
                      )}
                    </div>
                    <div className={`message-bubble ${message.role === "user" ? "user-bubble" : ""}`}>
                      <MarkdownMessage content={message.content} />
                    </div>
                  </div>
                </article>
              ))}
              {practiceAnswersEvaluated >= 3 && (
                <aside
                  aria-label="Free AWS learning recommendation"
                  className="practice-resource"
                  role="note"
                >
                  <Sparkles aria-hidden="true" size={17} />
                  <div>
                    <strong>Ready to learn more?</strong>
                    <p>
                      After these practice questions, explore AWS Educate for free,
                      self-paced learning and hands-on labs.
                    </p>
                    <a
                      href="https://aws.amazon.com/education/awseducate/"
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      Visit the free AWS Educate portal <ArrowRight size={13} />
                    </a>
                  </div>
                </aside>
              )}
              {busy && (
                <div className="message-row" role="status">
                  <div className="tutor-avatar"><Cloud size={17} /></div>
                  <div className="loading-bubble">
                    <LoaderCircle size={16} className="spin" />
                    <span>Thinking through your AWS question…</span>
                  </div>
                </div>
              )}
              {mode === "quiz" &&
                quizStarted &&
                quizAnswered >= quizQuestionCount && (
                  <div className="quiz-complete" role="status">
                    <Trophy size={20} />
                    <div>
                      <strong>Quiz learning summary</strong>
                      <span>
                        You got {quizCorrect} of {quizQuestionCount} questions right ({Math.round((quizCorrect / quizQuestionCount) * 100)}%).
                      </span>
                      <h3>Key takeaways</h3>
                      <ul aria-label="Key takeaways" className="quiz-takeaways">
                        {AWS_QUIZ_BANK.slice(0, quizQuestionCount).map((question) => (
                          <li key={question.id}>
                            <strong>{question.topic}:</strong> {question.explanation}
                          </li>
                        ))}
                      </ul>
                      <h3>Tips &amp; AWS best practices</h3>
                      <ul aria-label="Tips and AWS best practices" className="quiz-takeaways">
                        {[...new Set(
                          AWS_QUIZ_BANK.slice(0, quizQuestionCount).map(
                            (question) => question.topic,
                          ),
                        )].map((topic) => (
                          <li key={topic}>
                            <strong>{topic}:</strong>{" "}
                            {TOPIC_BEST_PRACTICES[topic] ??
                              "Apply least privilege, use managed AWS services, monitor the workload, and document trade-offs."}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              <div ref={chatEndRef} />
            </div>

            <div className="quick-actions">
              <button
                className="secondary-button"
                disabled={
                  !canAnswer ||
                  mode === "learn" ||
                  mode === "quiz" ||
                  quizAnswered >= quizQuestionCount
                }
                onClick={() => void requestTutor(mode, "hint")}
                type="button"
              >
                <Lightbulb size={15} /> Give me a hint
              </button>
              <button
                className="secondary-button"
                disabled={
                  !canAnswer ||
                  mode === "learn" ||
                  (mode === "quiz" &&
                    (!quizQuestionAnswered ||
                      quizAnswered >= quizQuestionCount))
                }
                onClick={() => void requestTutor(mode, "next")}
                type="button"
              >
                <RotateCcw size={14} /> {mode === "quiz" ? "Next quiz question" : "Next question"}
              </button>
            </div>

            <form className="composer" onSubmit={submitAnswer}>
              <label className="sr-only" htmlFor="answer-input">Your AWS question or answer</label>
              <textarea
                id="answer-input"
                maxLength={2_000}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    event.currentTarget.form?.requestSubmit();
                  }
                }}
                placeholder={
                  mode === "quiz"
                    ? "Choose A, B, C, or D…"
                    : mode === "learn"
                      ? "Ask about an AWS concept…"
                      : "Type your answer or reasoning…"
                }
                rows={1}
                value={draft}
              />
              <span className="composer-hint">Enter to send · Shift + Enter for a new line</span>
              <button
                aria-label="Send message"
                className="send-button"
                disabled={
                  !draft.trim() ||
                  !canAnswer ||
                  (mode === "quiz" &&
                    (quizQuestionAnswered ||
                      quizAnswered >= quizQuestionCount))
                }
                type="submit"
              >
                {busy ? <LoaderCircle size={17} className="spin" /> : <Send size={17} />}
                <span>Send</span>
              </button>
            </form>

            <div className="tutor-footer">
              <span><ShieldCheck size={13} /> AWS learning only</span>
              <span>
                {provider === "gemini"
                  ? "Your topic and recent answers are sent to Gemini; your name stays on this device."
                  : "Responses can be imperfect — verify critical details in AWS documentation."}
              </span>
            </div>
          </section>

          <aside className="insights-column" aria-label="Learner progress">
            <section className="insight-card score-card">
              <div className="insight-heading">
                <span className="section-icon score-icon"><Award size={17} /></span>
                <div><h2>Session progress</h2><p>Your learning at a glance</p></div>
              </div>
              <div className="score-number-row">
                <div>
                  <strong>{summary.accuracy}<span>%</span></strong>
                  <span className="score-caption">session accuracy</span>
                </div>
                <div className="score-ring" aria-label={`${summary.accuracy}% accuracy`}>
                  <svg viewBox="0 0 64 64" aria-hidden="true">
                    <circle className="ring-track" cx="32" cy="32" r="26" />
                    <circle
                      className="ring-value"
                      cx="32"
                      cy="32"
                      r="26"
                      style={{ strokeDashoffset: `${163.36 * (1 - summary.accuracy / 100)}` }}
                    />
                  </svg>
                  <Target size={17} />
                </div>
              </div>
              <div className="score-divider" />
              <div className="score-stats">
                <div><span>Questions answered</span><strong>{totalQuestions}</strong></div>
                <div><span>Correct answers</span><strong>{correctAnswers}</strong></div>
              </div>
            </section>

            <section className="insight-card">
              <div className="insight-heading">
                <span className="section-icon strong-icon"><Trophy size={17} /></span>
                <div><h2>Strong areas</h2><p>Topics you’re getting right</p></div>
              </div>
              {summary.strongAreas.length ? (
                <ul className="topic-list strong-list">
                  {summary.strongAreas.map((topic) => (
                    <li key={topic}><Check size={14} /><span>{topic}</span></li>
                  ))}
                </ul>
              ) : (
                <p className="empty-insight">Keep practicing — your strengths will show up here.</p>
              )}
            </section>

            <section className="insight-card">
              <div className="insight-heading">
                <span className="section-icon practice-icon"><Lightbulb size={17} /></span>
                <div><h2>Needs practice</h2><p>Good topics for another pass</p></div>
              </div>
              {summary.needsPractice.length ? (
                <ul className="topic-list practice-list">
                  {summary.needsPractice.map((topic) => (
                    <li key={topic}><ArrowDown size={14} /><span>{topic}</span></li>
                  ))}
                </ul>
              ) : (
                <p className="empty-insight">No weak spots yet. Answer questions to build your study map.</p>
              )}
            </section>

            <section className="next-lesson-card">
              <div className="next-lesson-label"><Sparkles size={14} /> YOUR NEXT STEP</div>
              <h2>Keep your momentum</h2>
              <p>{summary.nextLesson}</p>
              <button
                className="text-button"
                onClick={() => {
                  setProfile((current) => ({
                    ...current,
                    topic:
                      summary.needsPractice[0] ??
                      summary.strongAreas[0] ??
                      current.topic,
                  }));
                  setMode("learn");
                  const nextTopic =
                    summary.needsPractice[0] ??
                    summary.strongAreas[0] ??
                    profile.topic;
                  void requestTutor("learn", "start", undefined, {
                    ...profile,
                    topic: nextTopic,
                  });
                }}
                type="button"
              >
                Explore this topic <ArrowRight size={14} />
              </button>
            </section>

            <button
              className="summary-button"
              onClick={() => setShowSummary(true)}
              type="button"
            >
              <Trophy size={16} /> End session &amp; view summary
            </button>
          </aside>
        </div>

        <footer className="page-footer">
          <span><span className="footer-dot" /> Built for curious cloud learners</span>
          <span>Learn the why. Practice the how. Design for what’s next.</span>
        </footer>
      </main>

      {showSummary && (
        <div
          className="modal-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) setShowSummary(false);
          }}
        >
          <section
            aria-labelledby="summary-title"
            aria-modal="true"
            className="summary-modal"
            role="dialog"
          >
            <button
              aria-label="Close session summary"
              className="modal-close"
              onClick={() => setShowSummary(false)}
              type="button"
            >
              <X size={18} />
            </button>
            <div className="summary-modal-icon"><Trophy size={22} /></div>
            <div className="eyebrow">YOUR AWS STUDY SUMMARY</div>
            <h2 id="summary-title">Nice work, {profile.name || "Learner"}.</h2>
            <p className="summary-subtitle">A snapshot of what you covered in this study session.</p>
            <div className="summary-metrics">
              <div><strong>{totalQuestions}</strong><span>Answers evaluated</span></div>
              <div><strong>{summary.accuracy}%</strong><span>Session accuracy</span></div>
              <div><strong>{summary.strongAreas.length}</strong><span>Strong areas</span></div>
            </div>
            <div className="summary-section">
              <h3><Trophy size={15} /> Mastered concepts</h3>
              <p>{summary.strongAreas.join(", ") || "Your progress will become clearer as you answer more questions."}</p>
            </div>
            <div className="summary-section">
              <h3><Lightbulb size={15} /> Areas to practice</h3>
              <p>{summary.needsPractice.join(", ") || "No specific weak spots yet. Keep practicing to build a clearer picture."}</p>
            </div>
            <div className="summary-section summary-next">
              <h3><ArrowUp size={15} /> Recommended next lesson</h3>
              <p>{summary.nextLesson}</p>
            </div>
            <button
              className="primary-button summary-done"
              onClick={resetSession}
              type="button"
            >
              <Check size={16} /> Done for now
            </button>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
