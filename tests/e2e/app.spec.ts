import { expect, test } from "@playwright/test";
import { questionBank } from "../fixtures/question-bank.js";

function getBankQuestion(id: string) {
  const question = questionBank.find((item) => item.id === id);
  if (!question) throw new Error(`Question bank entry "${id}" is missing.`);
  return question;
}

test("personalizes the tutor and gives a progressive practice hint", async ({ page }) => {
  const question = getBankQuestion("regression-02");
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /learn cloud/i })).toBeVisible();
  await expect(page.getByText("Demo tutor.", { exact: false })).toBeVisible();

  await page.getByLabel("Learner name").fill("Sam");
  await page.getByLabel("Study topic").selectOption(question.topic);
  await page.getByRole("tab", { name: "Practice Mode" }).click();
  await expect(page.getByText("Your scenario", { exact: false })).toBeVisible();

  await page.getByLabel("Your AWS question or answer").fill("I would use IAM.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Good attempt.", { exact: false })).toBeVisible();
  await expect(page.getByText("incorrect", { exact: false })).toBeVisible();

  await page.getByLabel("Your AWS question or answer").fill(question.expectedAnswer);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Correct direction, Sam.", { exact: false })).toBeVisible();
  await expect(page.getByText("Questions answered")).toHaveCount(1);

  await page.getByRole("button", { name: /end session/i }).click();
  await expect(page.getByRole("dialog")).toContainText("YOUR AWS STUDY SUMMARY");
  await expect(page.getByRole("dialog")).toContainText("Recommended next lesson");
});

test("runs a five-question quiz and calculates its independent score", async ({ page }) => {
  const quizCase = getBankQuestion("unit-03");
  await page.goto("/");
  await page.getByLabel("Study topic").selectOption(quizCase.topic);
  await page.getByRole("tab", { name: "Quiz Mode" }).click();
  await expect(page.getByText("Question 1 of 5", { exact: false })).toBeVisible();

  for (let questionNumber = 1; questionNumber <= 5; questionNumber += 1) {
    await page.getByLabel("Your AWS question or answer").fill(quizCase.expectedAnswer);
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(
      page.getByText(`${questionNumber} / 5 answered`, { exact: false }),
    ).toBeVisible();

    if (questionNumber < 5) {
      await page.getByRole("button", { name: "Next quiz question" }).click();
      await expect(
        page.getByText(`Question ${questionNumber + 1} of 5`, { exact: false }),
      ).toBeVisible();
    }
  }

  await expect(page.getByText("Quiz score: 5 of 5 correct (100%).")).toBeVisible();
  await page.getByRole("tab", { name: "Quiz Mode" }).click();
  await expect(page.getByRole("heading", { name: "Question 1 of 5" }).last()).toBeVisible();
});

test("keeps the study workspace usable on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /learn cloud/i })).toBeVisible();
  await expect(page.getByLabel("Your AWS question or answer")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).toBe(true);
});
