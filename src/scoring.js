import { categories, industries, industryModules, questions, roles } from "./questions.js";

export const maturityLevels = [
  { min: 0, max: 39, name: "Fragmented", summary: "CX activity is inconsistent, reactive, and heavily dependent on individual teams." },
  { min: 40, max: 59, name: "Emerging", summary: "Foundational CX practices exist, but they are not yet scaled or reliably governed." },
  { min: 60, max: 74, name: "Developing", summary: "The organization has repeatable practices and can accelerate by tightening ownership and measurement." },
  { min: 75, max: 89, name: "Mature", summary: "CX is established and increasingly integrated into strategy, delivery, and operations." },
  { min: 90, max: 100, name: "Customer-Centered Organization", summary: "CX is a strategic management discipline embedded in culture, decisions, and continuous improvement." },
];

const recommendationBank = {
  culture: "Create an executive CX narrative, define expected customer-centered behaviors, and integrate those behaviors into leadership routines and team goals.",
  journey: "Prioritize two to three high-impact journeys and convert maps into funded improvement backlogs with named owners.",
  voc: "Build a closed-loop Voice of Customer program that combines surveys, interviews, complaints, analytics, and frontline signals.",
  metrics: "Define a CX scorecard that balances satisfaction, effort, trust, accessibility, timeliness, and operational outcomes.",
  governance: "Establish CX governance with clear decision rights, journey ownership, escalation paths, and quarterly executive reviews.",
  digital: "Run a digital experience review focused on top tasks, plain language, usability, channel transitions, and abandonment points.",
  accessibility: "Embed accessibility and inclusion checks into design, content, procurement, delivery, and measurement practices.",
  recovery: "Design a service recovery model with issue tracking, empowerment guidelines, root-cause analysis, and customer follow-up standards.",
};

const categoryPriorityDefaults = {
  culture: { impact: 5, risk: 4, effort: 3, urgency: 4 },
  journey: { impact: 5, risk: 4, effort: 3, urgency: 5 },
  voc: { impact: 5, risk: 4, effort: 3, urgency: 4 },
  metrics: { impact: 4, risk: 4, effort: 2, urgency: 4 },
  governance: { impact: 5, risk: 5, effort: 4, urgency: 5 },
  digital: { impact: 5, risk: 4, effort: 4, urgency: 4 },
  accessibility: { impact: 5, risk: 5, effort: 3, urgency: 5 },
  recovery: { impact: 4, risk: 5, effort: 3, urgency: 4 },
};

const packageMap = [
  { categoryId: "culture", packageName: "CX Maturity Audit" },
  { categoryId: "journey", packageName: "Journey Mapping Sprint" },
  { categoryId: "voc", packageName: "Voice of Customer Program Setup" },
  { categoryId: "metrics", packageName: "CX Metrics Workshop" },
  { categoryId: "governance", packageName: "Government or Healthcare CX Strategy Engagement" },
  { categoryId: "digital", packageName: "Digital Experience Review" },
  { categoryId: "accessibility", packageName: "Digital Experience Review" },
  { categoryId: "recovery", packageName: "CX Maturity Audit" },
];

const maturityPackageMap = {
  Fragmented: "CX Maturity Audit",
  Emerging: "CX Maturity Audit",
  Developing: "Journey Mapping Sprint",
  Mature: "CX Metrics Workshop",
  "Customer-Centered Organization": "Government or Healthcare CX Strategy Engagement",
};

const roleGuidance = {
  cx: "Focus the executive conversation on operating model, journey ownership, and a practical CX improvement portfolio.",
  product: "Connect CX findings to product roadmaps, digital service performance, usability, and measurable customer outcomes.",
  healthcare: "Emphasize access, care navigation, trust, equity, privacy, and coordination across clinical and administrative journeys.",
  government: "Frame the roadmap around public trust, burden reduction, accessibility, plain language, and accountable service delivery.",
  operations: "Translate gaps into service standards, escalation routines, root-cause reduction, and operational performance metrics.",
  executive: "Lead with strategic risk, customer trust, governance, investment sequencing, and enterprise accountability.",
};

export function calculateResults(answers, profile = {}) {
  const answeredQuestions = questions.filter((question) => Number(answers[question.id]) > 0);
  const rawTotal = answeredQuestions.reduce((sum, question) => sum + Number(answers[question.id]), 0);
  const maxTotal = questions.length * 5;
  const overallScore = Math.round((rawTotal / maxTotal) * 100);
  const industry = industries.find((item) => item.id === profile.industry) || industries[0];
  const role = roles.find((item) => item.id === profile.role) || roles[0];

  const categoryScores = categories.map((category) => {
    const categoryQuestions = questions.filter((question) => question.categoryId === category.id);
    const raw = categoryQuestions.reduce((sum, question) => sum + Number(answers[question.id] || 0), 0);
    const score = Math.round((raw / (categoryQuestions.length * 5)) * 100);
    const average = raw / categoryQuestions.length;
    return {
      ...category,
      raw,
      average,
      score,
      benchmark: Math.max(35, Math.min(92, industry.benchmark + benchmarkAdjustment(category.id, industry.id))),
      priorityInputs: profile.priorityInputs?.[category.id] || categoryPriorityDefaults[category.id],
      recommendation: recommendationBank[category.id],
    };
  });

  const maturity = maturityLevels.find((level) => overallScore >= level.min && overallScore <= level.max) || maturityLevels[0];
  const ranked = [...categoryScores].sort((a, b) => b.score - a.score);
  const gaps = [...categoryScores].sort((a, b) => a.score - b.score);
  const priorityCandidates = categoryScores
    .map((category) => ({
      ...category,
      priorityScore: calculatePriorityScore(category.score, category.priorityInputs),
    }))
    .sort((a, b) => b.priorityScore - a.priorityScore);
  const priorities = priorityCandidates.slice(0, 3).map((category, index) => ({
    rank: index + 1,
    category: category.name,
    score: category.score,
    priorityScore: category.priorityScore,
    factors: category.priorityInputs,
    action: category.recommendation,
  }));

  const suggestedPackage = choosePackage(gaps[0]?.id, overallScore, maturity.name, industry.id);
  const benchmark = {
    industry: industry.name,
    score: industry.benchmark,
    delta: overallScore - industry.benchmark,
    message: buildBenchmarkMessage(overallScore, industry),
  };
  const moduleResults = buildModuleResults(profile.industry, profile.moduleAnswers || {});

  return {
    completion: Math.round((answeredQuestions.length / questions.length) * 100),
    answeredCount: answeredQuestions.length,
    totalQuestions: questions.length,
    overallScore,
    maturity,
    benchmark,
    role,
    roleGuidance: roleGuidance[role.id],
    categoryScores,
    strengths: ranked.slice(0, 3),
    gaps: gaps.slice(0, 3),
    priorities,
    roadmap: buildRoadmap(priorities, maturity.name, industry.name),
    executiveBrief: buildExecutiveBrief(overallScore, maturity.name, priorities, suggestedPackage, industry.name),
    moduleResults,
    suggestedPackage,
  };
}

function benchmarkAdjustment(categoryId, industryId) {
  const adjustments = {
    healthcare: { accessibility: 4, recovery: 3, digital: -2, governance: 2 },
    government: { accessibility: 5, digital: -3, governance: 3, recovery: 2 },
    service: { digital: 3, recovery: 3, voc: 2, governance: -2 },
  };
  return adjustments[industryId]?.[categoryId] || 0;
}

function calculatePriorityScore(score, factors) {
  const gap = 100 - score;
  const impact = Number(factors.impact || 3);
  const risk = Number(factors.risk || 3);
  const effort = Number(factors.effort || 3);
  const urgency = Number(factors.urgency || 3);
  return Math.round(gap * 0.42 + impact * 8 + risk * 7 + urgency * 7 - effort * 4);
}

function choosePackage(categoryId, score, maturityName, industryId) {
  if (industryId === "government" && ["governance", "accessibility"].includes(categoryId)) return "Government or Healthcare CX Strategy Engagement";
  if (industryId === "healthcare" && score < 75) return "Government or Healthcare CX Strategy Engagement";
  if (score < 60) return "CX Maturity Audit";
  const match = packageMap.find((item) => item.categoryId === categoryId);
  return match?.packageName || maturityPackageMap[maturityName] || "Government or Healthcare CX Strategy Engagement";
}

function buildBenchmarkMessage(score, industry) {
  const delta = score - industry.benchmark;
  if (delta >= 10) return `Your score is ${delta} points above the modeled ${industry.name.toLowerCase()} benchmark. Protect that advantage by scaling governance and measurement.`;
  if (delta >= 0) return `Your score is ${delta} points above the modeled ${industry.name.toLowerCase()} benchmark. The opportunity is to turn good practices into repeatable enterprise routines.`;
  return `Your score is ${Math.abs(delta)} points below the modeled ${industry.name.toLowerCase()} benchmark. Focus on the highest-risk gaps before expanding the CX portfolio.`;
}

function buildModuleResults(industryId, moduleAnswers) {
  const module = industryModules[industryId];
  if (!module) return null;
  const ids = module.questions.map((_, index) => `${industryId}-${index + 1}`);
  const answered = ids.filter((id) => Number(moduleAnswers[id]) > 0);
  const raw = answered.reduce((sum, id) => sum + Number(moduleAnswers[id] || 0), 0);
  const score = Math.round((raw / (ids.length * 5)) * 100);
  return {
    ...module,
    score,
    answeredCount: answered.length,
    totalQuestions: ids.length,
  };
}

function buildRoadmap(priorities, maturityName, industryName) {
  const primary = priorities[0]?.category || "CX governance";
  const secondary = priorities[1]?.category || "Voice of Customer";
  const tertiary = priorities[2]?.category || "CX Metrics & Measurement";

  return [
    {
      window: "30 days",
      title: "Align and diagnose",
      actions: [
        `Confirm executive goals, customer segments, and the business case for improving ${primary}.`,
        `Review ${industryName.toLowerCase()} peer benchmark gaps and align on the score movement target.`,
        "Review existing data, journey artifacts, dashboards, complaints, and service standards.",
      ],
    },
    {
      window: "60 days",
      title: "Design and mobilize",
      actions: [
        `Run focused working sessions to redesign practices in ${primary} and ${secondary}.`,
        "Define success measures, customer listening loops, and operating routines.",
        "Build a sequenced improvement backlog using impact, risk, effort, and urgency fields.",
      ],
    },
    {
      window: "90 days",
      title: "Pilot and scale",
      actions: [
        `Pilot improvements in a priority journey or service line and measure customer impact.`,
        `Prepare an executive readout showing maturity movement from ${maturityName} toward the next level.`,
        `Scale what works across ${tertiary}, governance routines, and delivery teams.`,
      ],
    },
  ];
}

function buildExecutiveBrief(score, maturityName, priorities, suggestedPackage, industryName) {
  const priorityText = priorities.map((item) => item.category).join(", ");
  return `${industryName} assessment score is ${score}/100, placing the organization at the ${maturityName} level. The highest-value priorities are ${priorityText}. The recommended next consulting step is ${suggestedPackage}, with an initial 30/60/90-day plan focused on executive alignment, redesigned operating routines, and measurable customer impact.`;
}
