export const scale = [
  { value: 1, label: "Not in place" },
  { value: 2, label: "Ad hoc" },
  { value: 3, label: "Developing" },
  { value: 4, label: "Established" },
  { value: 5, label: "Optimized" },
];

export const categories = [
  {
    id: "culture",
    name: "Customer-Centric Culture",
    shortName: "Culture",
    description: "How consistently leaders and teams put customer needs at the center of decisions.",
    questions: [
      "Senior leaders consistently communicate CX as a strategic priority.",
      "Teams use customer insights when making policy, product, operational, or service decisions.",
      "Employees understand how their role affects customer trust, ease, and outcomes.",
      "CX behaviors are reflected in hiring, onboarding, training, and performance expectations.",
      "The organization celebrates improvements that reduce customer effort and improve outcomes.",
    ],
  },
  {
    id: "journey",
    name: "Journey Mapping",
    shortName: "Journey",
    description: "How well the organization understands and improves end-to-end customer journeys.",
    questions: [
      "Priority journeys are documented from the customer's perspective, not only internal process steps.",
      "Journey maps include customer emotions, pain points, channel transitions, and moments that matter.",
      "Research, analytics, and frontline feedback are used to validate journey maps.",
      "Journey maps directly inform product roadmaps, service design, and operational improvement work.",
      "Journey owners routinely update maps as services, policies, channels, and customer needs change.",
    ],
  },
  {
    id: "voc",
    name: "Voice of Customer",
    shortName: "VoC",
    description: "How effectively the organization listens to, analyzes, and acts on customer feedback.",
    questions: [
      "The organization collects feedback across key customer touchpoints and channels.",
      "Feedback methods include a mix of surveys, interviews, usability testing, complaints, and frontline signals.",
      "Customer feedback is segmented by audience, journey, service line, and equity or access considerations.",
      "Insights are shared with the teams that can act on them in a timely and usable format.",
      "There is a closed-loop process for responding to feedback and communicating what changed.",
    ],
  },
  {
    id: "metrics",
    name: "CX Metrics & Measurement",
    shortName: "Metrics",
    description: "How clearly the organization measures customer experience performance and impact.",
    questions: [
      "The organization has a defined CX measurement framework tied to strategic goals.",
      "Metrics include customer satisfaction, trust, effort, accessibility, timeliness, and outcome measures.",
      "CX metrics are reviewed alongside operational, financial, compliance, and quality measures.",
      "Dashboards make performance visible to leaders, product teams, operations, and service owners.",
      "Measurement is used to prioritize investments and verify whether improvements produced results.",
    ],
  },
  {
    id: "governance",
    name: "Governance & Ownership",
    shortName: "Governance",
    description: "How clearly CX work is owned, prioritized, funded, and governed across the enterprise.",
    questions: [
      "There is a clear CX owner or accountable body with authority to guide enterprise priorities.",
      "Roles and decision rights are defined for journey owners, product teams, operations, and executives.",
      "CX priorities are funded and sequenced through a transparent portfolio or planning process.",
      "Cross-functional teams coordinate to resolve root causes that span departments or channels.",
      "Leadership routines review CX risks, improvement progress, and customer outcome commitments.",
    ],
  },
  {
    id: "digital",
    name: "Digital Experience",
    shortName: "Digital",
    description: "How effective, usable, and connected digital services are across customer journeys.",
    questions: [
      "Digital services are designed around customer tasks, not only organizational structure.",
      "Web, mobile, portal, and contact center experiences are consistent and connected.",
      "Teams conduct usability testing before and after major digital service changes.",
      "Digital analytics are used to identify friction, abandonment, search failures, and self-service barriers.",
      "Digital experiences provide clear content, status visibility, and next steps for customers.",
    ],
  },
  {
    id: "accessibility",
    name: "Accessibility & Inclusion",
    shortName: "Accessibility",
    description: "How well services are designed for people with varied needs, abilities, languages, and contexts.",
    questions: [
      "Accessibility standards are embedded in design, content, procurement, development, and QA practices.",
      "The organization tests experiences with people who have diverse abilities, languages, and access needs.",
      "Content is written in plain language and available in formats appropriate for priority audiences.",
      "Equity and inclusion risks are considered when designing policies, services, channels, and communications.",
      "Teams monitor whether specific customer groups experience disproportionate barriers or outcomes.",
    ],
  },
  {
    id: "recovery",
    name: "Service Recovery",
    shortName: "Recovery",
    description: "How the organization identifies, resolves, and learns from poor experiences.",
    questions: [
      "Customers can easily get help when something goes wrong or a process stalls.",
      "Complaints, appeals, escalations, and service failures are tracked in a structured way.",
      "Frontline teams have guidance and authority to resolve common customer issues quickly.",
      "Root-cause analysis is used to prevent recurring failures across channels or departments.",
      "Customers receive timely updates, explanations, and follow-up when recovery takes time.",
    ],
  },
];

export const industries = [
  { id: "healthcare", name: "Healthcare", benchmark: 68 },
  { id: "government", name: "Government agency", benchmark: 61 },
  { id: "service", name: "Service-based organization", benchmark: 66 },
];

export const roles = [
  { id: "cx", name: "CX leader" },
  { id: "product", name: "Product leader" },
  { id: "healthcare", name: "Healthcare experience team" },
  { id: "government", name: "Government digital service team" },
  { id: "operations", name: "Operations leader" },
  { id: "executive", name: "Executive stakeholder" },
];

export const industryModules = {
  healthcare: {
    name: "Healthcare CX Module",
    description: "Optional questions for patient, member, caregiver, and care-access journeys.",
    questions: [
      "Patient or member access journeys are monitored for delays, confusion, and avoidable administrative burden.",
      "Experience data is connected to quality, safety, equity, and care outcome improvement work.",
      "Caregivers and family members are considered in communications, navigation, and service recovery.",
      "Teams coordinate experience improvements across clinical, administrative, digital, and contact center touchpoints.",
      "Privacy, consent, and trust considerations are built into CX research and feedback workflows.",
    ],
  },
  government: {
    name: "Government CX Module",
    description: "Optional questions for public trust, benefits, compliance, and digital service delivery.",
    questions: [
      "High-volume public services are designed around resident or constituent tasks and life events.",
      "Policy, compliance, and legal requirements are translated into plain-language service experiences.",
      "Teams measure public trust, transparency, burden, timeliness, and successful service completion.",
      "Digital and assisted-service channels are coordinated for people who cannot complete tasks online.",
      "CX priorities are connected to agency performance goals, executive commitments, and public accountability.",
    ],
  },
  service: {
    name: "Service Organization CX Module",
    description: "Optional questions for account, support, renewal, and operational service journeys.",
    questions: [
      "Customer onboarding, support, renewal, and escalation journeys have clear owners and success measures.",
      "Account, service, product, and operations teams share customer health and friction signals.",
      "Service standards define response expectations, ownership, escalation, and proactive communication.",
      "Customer feedback is connected to retention, growth, referral, and operational efficiency measures.",
      "Teams use service recovery insights to reduce churn risk and improve customer lifetime value.",
    ],
  },
};

export const questions = categories.flatMap((category) =>
  category.questions.map((text, index) => ({
    id: `${category.id}-${index + 1}`,
    categoryId: category.id,
    categoryName: category.name,
    text,
  }))
);

export const demoAnswers = Object.fromEntries(
  questions.map((question, index) => {
    const pattern = [4, 3, 3, 2, 4, 3, 2, 3, 5, 3];
    return [question.id, pattern[index % pattern.length]];
  })
);

export const demoModuleAnswers = Object.fromEntries(
  Object.entries(industryModules).flatMap(([industryId, module]) =>
    module.questions.map((_, index) => [`${industryId}-${index + 1}`, [4, 3, 3, 2, 4][index]])
  )
);
