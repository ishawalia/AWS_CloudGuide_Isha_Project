export const TOPICS = [
  "Cloud Concepts & Global Infrastructure",
  "AWS Foundations & Shared Responsibility",
  "Security, Identity & Compliance",
  "Compute & Serverless",
  "Containers & Serverless",
  "Storage",
  "Storage & Databases",
  "Databases",
  "Networking & Content Delivery",
  "Networking & Security",
  "Cost Optimization & Well-Architected",
  "Observability, Monitoring & Governance",
  "Management, Monitoring & Governance",
  "Application Integration & Messaging",
  "Analytics & Data Processing",
  "Disaster Recovery & High Availability",
] as const;

export type LearningTopic = (typeof TOPICS)[number];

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
    description: "Choose 1–20 AWS service questions",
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
  "AWS Foundations & Shared Responsibility":
    "AWS foundations: Regions, support plans, pricing, and the shared responsibility model",
  "Security, Identity & Compliance":
    "Secure AWS access with IAM, least privilege, KMS, and security controls",
  "Compute & Serverless":
    "Choosing between Amazon EC2, AWS Lambda, and containers",
  "Containers & Serverless":
    "Choosing between AWS Lambda, Amazon ECS, and Amazon EKS",
  "Storage":
    "AWS storage choices: S3 object, EBS block, EFS file, and archive storage",
  "Storage & Databases":
    "AWS storage choices: object, block, file, and managed databases",
  "Databases":
    "Choose managed databases for relational, NoSQL, and in-memory workloads",
  "Networking & Content Delivery":
    "VPC routing, DNS, firewalls, load balancing, and CloudFront delivery",
  "Networking & Security":
    "VPC routing, network controls, and least-privilege IAM",
  "Cost Optimization & Well-Architected":
    "AWS Well-Architected cost optimization and pricing models",
  "Observability, Monitoring & Governance":
    "Monitor workloads and audit changes with CloudWatch, CloudTrail, and AWS Config",
  "Application Integration & Messaging":
    "Build loosely coupled applications with SQS, SNS, EventBridge, and Step Functions",
  "Analytics & Data Processing":
    "Choose AWS analytics services such as Athena, Glue, and Redshift",
  "Disaster Recovery & High Availability":
    "Design for multi-AZ availability, backups, recovery objectives, and resilience",
};

export const TOPIC_BEST_PRACTICES: Record<string, string> = {
  "Cloud Concepts & Global Infrastructure":
    "Start with the workload requirement, then choose Regions and Availability Zones for resilience and proximity.",
  "AWS Foundations & Shared Responsibility":
    "Remember that AWS secures the cloud while the customer secures resources and data configured in the cloud.",
  "Security, Identity & Compliance":
    "Use IAM roles and least-privilege policies; enable MFA and encryption, and avoid long-lived credentials.",
  "Compute & Serverless":
    "Match the compute service to workload control and operations; use Elastic Load Balancing and Auto Scaling for resilient capacity.",
  "Containers & Serverless":
    "Use managed orchestration, immutable images, least-privilege task roles, and observability for container and serverless workloads.",
  "Storage":
    "Choose the storage model from access pattern, durability, latency, sharing, and cost requirements.",
  "Databases":
    "Select the database engine from the access pattern, consistency needs, scaling requirements, and operational model.",
  "Networking & Security":
    "Layer network controls: isolate resources in VPC subnets, restrict traffic, and use private endpoints where appropriate.",
  "Networking & Content Delivery":
    "Minimize public exposure, use managed DNS and load balancing, and cache repeatable content close to users.",
  "Cost Optimization & Well-Architected":
    "Use tagging and budgets, right-size resources, review reserved usage, and apply the Well-Architected Framework.",
  "Observability, Monitoring & Governance":
    "Collect metrics, logs, and audit events centrally; create actionable alarms and investigate with traceable data.",
  "Management, Monitoring & Governance":
    "Collect metrics, logs, and audit events centrally; create actionable alarms and investigate with traceable data.",
  "Application Integration & Messaging":
    "Decouple components with queues or events, handle retries and failures, and use dead-letter queues for troubleshooting.",
  "Analytics & Data Processing":
    "Catalog data, control access, use partitioning and compression, and separate analytics capacity from operational workloads.",
  "Disaster Recovery & High Availability":
    "Design for failure, define RTO and RPO targets, test backups, and automate recovery procedures.",
};

export interface AWSServiceReference {
  name: string;
  topic: LearningTopic;
  purpose: string;
  example: string;
}

export const AWS_SERVICE_KNOWLEDGE: AWSServiceReference[] = [
  {
    name: "AWS Regions and Availability Zones",
    topic: "Cloud Concepts & Global Infrastructure",
    purpose: "Regions are separate geographic areas; each contains multiple isolated Availability Zones.",
    example: "Place workloads across Availability Zones in one Region to improve availability.",
  },
  {
    name: "AWS edge locations",
    topic: "Cloud Concepts & Global Infrastructure",
    purpose: "Edge locations serve content and network services closer to users.",
    example: "CloudFront caches frequently requested content near viewers.",
  },
  {
    name: "Amazon EC2",
    topic: "Compute & Serverless",
    purpose: "Provides resizable virtual servers with control over the operating system and instance configuration.",
    example: "Run a web server on an instance and choose its instance family and size.",
  },
  {
    name: "AWS Lambda",
    topic: "Compute & Serverless",
    purpose: "Runs code in response to events without managing servers.",
    example: "Process an S3 upload with a function that runs when an object is added.",
  },
  {
    name: "Amazon ECS and Amazon EKS",
    topic: "Compute & Serverless",
    purpose: "Orchestrate containerized applications; ECS is AWS-native, while EKS provides managed Kubernetes.",
    example: "Deploy container services and scale their tasks or pods as demand changes.",
  },
  {
    name: "EC2 Auto Scaling",
    topic: "Compute & Serverless",
    purpose: "Adds or removes EC2 instances to maintain desired capacity or respond to demand.",
    example: "Scale out a web tier during a traffic peak and scale in afterward.",
  },
  {
    name: "Amazon S3",
    topic: "Storage & Databases",
    purpose: "Stores objects in buckets and scales for durable, highly available object storage.",
    example: "Keep backups, images, data-lake files, and static website assets as objects.",
  },
  {
    name: "Amazon EBS",
    topic: "Storage & Databases",
    purpose: "Provides persistent block storage volumes for EC2 instances.",
    example: "Attach a block volume to an EC2 instance for an operating-system disk.",
  },
  {
    name: "Amazon EFS",
    topic: "Storage & Databases",
    purpose: "Provides managed, elastic NFS file storage that can be shared by multiple Linux instances.",
    example: "Let several EC2 instances read and write shared application files.",
  },
  {
    name: "Amazon S3 Glacier storage classes",
    topic: "Storage & Databases",
    purpose: "Offer lower-cost S3 storage for long-lived data that is accessed infrequently.",
    example: "Archive compliance records with a retrieval time appropriate to the use case.",
  },
  {
    name: "Amazon RDS and Aurora",
    topic: "Storage & Databases",
    purpose: "Provide managed relational databases, handling common tasks such as backups and patching.",
    example: "Run a relational application database without managing its database host.",
  },
  {
    name: "Amazon DynamoDB",
    topic: "Storage & Databases",
    purpose: "Provides a managed serverless NoSQL key-value and document database.",
    example: "Store user sessions using a predictable partition-key access pattern.",
  },
  {
    name: "Amazon VPC",
    topic: "Networking & Security",
    purpose: "Creates a logically isolated network with subnets, route tables, and network connections.",
    example: "Place internet-facing resources in public subnets and application databases in private subnets.",
  },
  {
    name: "AWS Identity and Access Management (IAM)",
    topic: "Networking & Security",
    purpose: "Controls who can access AWS and which actions they may perform through policies and roles.",
    example: "Give an EC2 instance a role that permits reading one S3 bucket instead of storing access keys.",
  },
  {
    name: "Security groups and network ACLs",
    topic: "Networking & Security",
    purpose: "Security groups are stateful controls for network interfaces; network ACLs are stateless subnet controls.",
    example: "Allow HTTPS to a web tier with a security group and add subnet-level rules with a network ACL.",
  },
  {
    name: "Amazon Route 53",
    topic: "Networking & Security",
    purpose: "Provides DNS domain registration, DNS routing, and health-check capabilities.",
    example: "Route a domain name to a load balancer using a DNS record.",
  },
  {
    name: "Amazon CloudFront",
    topic: "Networking & Security",
    purpose: "Distributes content through a global content delivery network with edge caching.",
    example: "Cache static site assets near users to reduce latency and origin requests.",
  },
  {
    name: "AWS Key Management Service (KMS)",
    topic: "Networking & Security",
    purpose: "Creates and manages cryptographic keys used by AWS services and applications.",
    example: "Control key permissions for encrypting objects stored in S3.",
  },
  {
    name: "AWS Cost Explorer and AWS Budgets",
    topic: "Cost Optimization & Well-Architected",
    purpose: "Cost Explorer analyzes spending patterns; Budgets tracks cost or usage against configured thresholds.",
    example: "Review monthly service costs and receive an alert when forecast spend approaches a budget.",
  },
  {
    name: "Savings Plans",
    topic: "Cost Optimization & Well-Architected",
    purpose: "Can reduce eligible compute costs in exchange for a consistent hourly spend commitment.",
    example: "Compare flexible Savings Plans with on-demand pricing before committing.",
  },
  {
    name: "AWS Well-Architected Framework",
    topic: "Cost Optimization & Well-Architected",
    purpose: "Provides design guidance across operational excellence, security, reliability, performance, cost, and sustainability.",
    example: "Review a design against the Cost Optimization and Reliability pillars.",
  },
  {
    name: "Amazon CloudWatch",
    topic: "Management, Monitoring & Governance",
    purpose: "Collects metrics and logs and supports alarms and operational dashboards.",
    example: "Create an alarm when an EC2 metric crosses a defined threshold.",
  },
  {
    name: "AWS CloudTrail",
    topic: "Management, Monitoring & Governance",
    purpose: "Records account activity and AWS API events for auditing and investigation.",
    example: "Find which identity made a change to an AWS resource.",
  },
  {
    name: "AWS Config",
    topic: "Management, Monitoring & Governance",
    purpose: "Tracks resource configurations and evaluates them against rules.",
    example: "Identify resources that do not meet a required configuration rule.",
  },
  {
    name: "AWS Systems Manager",
    topic: "Management, Monitoring & Governance",
    purpose: "Provides tools to manage and operate nodes and AWS resources at scale.",
    example: "Use Session Manager to access a managed instance without opening inbound SSH.",
  },
  {
    name: "Amazon SQS",
    topic: "Application Integration & Messaging",
    purpose: "Buffers messages in a queue so application components can process work independently.",
    example: "Queue orders for workers to process at their own pace.",
  },
  {
    name: "Amazon SNS",
    topic: "Application Integration & Messaging",
    purpose: "Publishes messages to subscribed endpoints for fan-out notifications.",
    example: "Notify several subscribers when a new event is published.",
  },
  {
    name: "Amazon EventBridge",
    topic: "Application Integration & Messaging",
    purpose: "Routes events from AWS services and applications to configured targets.",
    example: "Start a workflow when an AWS service emits a matching event.",
  },
  {
    name: "AWS Step Functions",
    topic: "Application Integration & Messaging",
    purpose: "Coordinates multi-step workflows using state machines.",
    example: "Orchestrate validation, payment, and notification steps in an order workflow.",
  },
  {
    name: "Amazon Athena and AWS Glue",
    topic: "Analytics & Data Processing",
    purpose: "Athena queries data in S3 with SQL; Glue discovers, catalogs, and transforms data.",
    example: "Catalog S3 data with Glue and query it with Athena without provisioning servers.",
  },
  {
    name: "Amazon Redshift",
    topic: "Analytics & Data Processing",
    purpose: "Provides a managed data warehouse for analytical queries across large datasets.",
    example: "Run business intelligence queries over curated reporting data.",
  },
];
