export const TOPICS = [
  "Cloud Concepts & Global Infrastructure",
  "Compute & Serverless",
  "Storage & Databases",
  "Networking & Security",
  "Cost Optimization & Well-Architected",
] as const;

export const GOALS = [
  "Cloud Basics",
  "Cloud Practitioner (CLF-C02)",
  "Solutions Architect (SAA-C03)",
] as const;

export const MODE_DETAILS = [
  {
    id: "learn",
    label: "Learn",
    description: "Build a clear mental model",
  },
  {
    id: "practice",
    label: "Practice",
    description: "Work through one scenario",
  },
  {
    id: "quiz",
    label: "Quiz",
    description: "Five certification-style questions",
  },
  {
    id: "challenge",
    label: "Architecture",
    description: "Design a solution",
  },
] as const;

export const TOPIC_RECOMMENDATIONS: Record<string, string> = {
  "Cloud Concepts & Global Infrastructure":
    "AWS global infrastructure: Regions, Availability Zones, and resilience",
  "Compute & Serverless":
    "Choosing between Amazon EC2, AWS Lambda, and containers",
  "Storage & Databases":
    "AWS storage choices: object, block, file, and managed databases",
  "Networking & Security":
    "VPC routing, network controls, and least-privilege IAM",
  "Cost Optimization & Well-Architected":
    "AWS Well-Architected cost optimization and pricing models",
};
