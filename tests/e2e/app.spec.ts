import { expect, test } from "@playwright/test";
import { AWS_QUIZ_BANK } from "../../src/shared/aws-quiz-bank.js";
import { questionBank } from "../fixtures/question-bank.js";

function getBankQuestion(id: string) {
  const question = questionBank.find((item) => item.id === id);
  if (!question) throw new Error(`Question bank entry "${id}" is missing.`);
  return question;
}

test("personalizes the tutor, gives practice hints, and recommends AWS Educate", async ({ page }) => {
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

  const educateLink = page.getByRole("link", {
    name: "Visit the free AWS Educate portal",
  });
  await expect(educateLink).toHaveCount(0);
  await page.getByRole("button", { name: "Next question" }).click();
  await page.getByLabel("Your AWS question or answer").fill(question.expectedAnswer);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(educateLink).toHaveAttribute(
    "href",
    "https://aws.amazon.com/education/awseducate/",
  );
  await expect(educateLink).toHaveAttribute("target", "_blank");

  await page.getByRole("button", { name: /end session/i }).click();
  await expect(page.getByRole("dialog")).toContainText("YOUR AWS STUDY SUMMARY");
  await expect(page.getByRole("dialog")).toContainText("Recommended next lesson");
});

test("runs a configured multiple-choice quiz and calculates its score", async ({ page }) => {
  const quizCase = getBankQuestion("unit-03");
  await page.goto("/");
  await page.getByLabel("Study topic").selectOption(quizCase.topic);

  await page.getByRole("tab", { name: "Practice Mode" }).click();
  await expect(page.getByText("Your scenario", { exact: false })).toBeVisible();

  await page.getByRole("tab", { name: "Quiz Mode" }).click();
  await expect(page.getByText("Your scenario", { exact: false })).toHaveCount(0);
  await expect(page.getByText("Quiz mode", { exact: true })).toBeVisible();

  const questionCount = page.getByLabel("Number of questions");
  await expect(questionCount.locator("option")).toHaveCount(20);
  await expect(questionCount).toHaveValue("20");
  await questionCount.selectOption("1");
  await expect(questionCount).toHaveValue("1");
  await questionCount.selectOption("20");
  await expect(questionCount).toHaveValue("20");
  await questionCount.selectOption("3");
  await page.getByRole("button", { name: "Start quiz" }).click();
  await expect(page.getByText("Question 1 of 3", { exact: false })).toBeVisible();

  for (let questionNumber = 1; questionNumber <= 3; questionNumber += 1) {
    const correctChoice = String.fromCharCode(
      97 + AWS_QUIZ_BANK[questionNumber - 1].correctIndex,
    );
    await page.getByLabel("Your AWS question or answer").fill(correctChoice);
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(
      page.getByText(`${questionNumber} / 3 answered`, { exact: false }),
    ).toBeVisible();

    if (questionNumber < 3) {
      await page.getByRole("button", { name: "Next quiz question" }).click();
      await expect(
        page.getByText(`Question ${questionNumber + 1} of 3`, { exact: false }),
      ).toBeVisible();
    }
  }

  const quizSummary = page.locator(".quiz-complete");
  await expect(quizSummary).toContainText("You got 3 of 3 questions right (100%).");
  await expect(quizSummary.getByLabel("Key takeaways")).toContainText(
    AWS_QUIZ_BANK[0].explanation,
  );
  await expect(quizSummary.getByLabel("Key takeaways")).toContainText(
    AWS_QUIZ_BANK[1].explanation,
  );
  await expect(quizSummary.getByLabel("Key takeaways")).toContainText(
    AWS_QUIZ_BANK[2].explanation,
  );
  await expect(quizSummary.getByLabel("Tips and AWS best practices")).toBeVisible();
  await expect(quizSummary.getByLabel("Tips and AWS best practices")).toContainText(
    "least privilege",
  );
  await page.getByRole("tab", { name: "Quiz Mode" }).click();
  await expect(page.getByLabel("Number of questions")).toHaveValue("3");
  await page.getByRole("button", { name: "Start quiz" }).click();
  await expect(page.getByRole("heading", { name: "Question 1 of 3" }).last()).toBeVisible();
});

test("teaches concrete AWS services in Learn mode", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Study topic").selectOption("Storage & Databases");
  await page.getByRole("tab", { name: "Learn Mode" }).click();

  await expect(page.getByText("Amazon S3:", { exact: true })).toBeVisible();
  await expect(page.getByText("Amazon EBS:", { exact: true })).toBeVisible();
  await expect(page.getByText("Amazon RDS and Aurora:", { exact: true })).toBeVisible();
  await expect(page.getByText("Amazon DynamoDB:", { exact: true })).toBeVisible();
});

test("uses lavender accents on white surfaces", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "Quiz Mode" }).click();

  const brandColor = await page
    .locator(".brand-mark")
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  const selectedTabColor = await page
    .locator(".mode-tab-active")
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  const cardColor = await page
    .locator(".profile-card")
    .evaluate((element) => getComputedStyle(element).backgroundColor);

  expect(brandColor).toBe("rgb(112, 85, 159)");
  expect(selectedTabColor).toBe("rgb(247, 244, 251)");
  expect(cardColor).toBe("rgb(255, 255, 255)");
});

test("keeps the study workspace usable on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /learn cloud/i })).toBeVisible();
  await expect(page.getByLabel("Your AWS question or answer")).toBeVisible();
  await page.getByRole("tab", { name: "Quiz Mode" }).click();
  await expect(page.getByLabel("Number of questions")).toHaveValue("20");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).toBe(true);
});
