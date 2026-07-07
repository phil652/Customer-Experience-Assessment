import { categories, demoAnswers, demoModuleAnswers, industries, industryModules, questions, roles, scale } from "./questions.js";
import { calculateResults } from "./scoring.js";
import { downloadPdfReport } from "./reportPdf.js";

const storageKey = "bss-cx-assessment";

const defaultPriorityInputs = Object.fromEntries(
  categories.map((category) => [category.id, { impact: 4, risk: 4, effort: 3, urgency: 4 }])
);

const state = {
  page: "landing",
  organization: "Demo Healthcare Agency",
  contactName: "",
  email: "",
  role: "cx",
  industry: "healthcare",
  orgSize: "1,000-5,000 employees",
  timeline: "Next 90 days",
  budget: "Exploring options",
  challenge: "Aligning leadership around practical CX improvements",
  answers: { ...demoAnswers },
  moduleAnswers: { ...demoModuleAnswers },
  priorityInputs: defaultPriorityInputs,
  reportUnlocked: false,
  consentAccepted: false,
  teamMode: true,
  lastSavedAt: "",
  savedAssessments: [],
  stakeholderScores: [
    { name: "Executive sponsor", score: 70 },
    { name: "CX lead", score: 64 },
    { name: "Operations lead", score: 58 },
    { name: "Digital product lead", score: 67 },
  ],
};

const app = document.querySelector("#app");

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function saveState() {
  state.lastSavedAt = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function loadState() {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return;
  try {
    const parsed = JSON.parse(saved);
    Object.assign(state, parsed);
    state.priorityInputs = { ...defaultPriorityInputs, ...(parsed.priorityInputs || {}) };
    state.savedAssessments = parsed.savedAssessments || [];
    if (!state.consentAccepted) state.reportUnlocked = false;
  } catch {
    localStorage.removeItem(storageKey);
  }
}

function setPage(page) {
  state.page = page;
  saveState();
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function results() {
  return calculateResults(state.answers, state);
}

function button(label, page, variant = "secondary") {
  return `<button class="btn ${variant}" data-page="${page}">${label}</button>`;
}

function optionList(items, selectedId) {
  return items.map((item) => `<option value="${item.id}" ${item.id === selectedId ? "selected" : ""}>${escapeHtml(item.name)}</option>`).join("");
}

function layout(content) {
  const navItems = [
    ["landing", "Home"],
    ["assessment", "Assessment"],
    ["results", "Results"],
    ["report", "Report"],
    ["methodology", "Method"],
    ["consulting", "Consulting"],
    ["privacy", "Privacy"],
    ["admin", "Admin"],
  ];

  return `
    <header class="site-header">
      <div class="brand" data-page="landing" role="button" tabindex="0" aria-label="Go to landing page">
        <span class="brand-mark">BSS</span>
        <span>
          <strong>Burgess Strategic Solutions</strong>
          <small>CX Maturity Assessment</small>
        </span>
      </div>
      <nav aria-label="Primary navigation">
        ${navItems.map(([page, label]) => `<button class="nav-link ${state.page === page ? "active" : ""}" data-page="${page}">${label}</button>`).join("")}
      </nav>
    </header>
    ${state.lastSavedAt ? `<div class="save-status" role="status">Saved locally at ${state.lastSavedAt}</div>` : ""}
    <main id="main">${content}</main>
  `;
}

function landingPage() {
  return layout(`
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">Enterprise CX strategy for healthcare, government, and service organizations</p>
        <h1>Customer Experience Maturity Assessment</h1>
        <p class="lead">Evaluate CX maturity, compare against modeled peer benchmarks, identify priority gaps, and generate an executive-ready consulting roadmap.</p>
        <div class="hero-actions">
          ${button("Start assessment", "assessment", "primary")}
          ${button("View demo results", "results")}
          <button class="btn secondary" id="sample-report">Download sample report</button>
        </div>
      </div>
      <div class="score-panel" aria-label="Assessment preview">
        <div class="score-ring"><span>40</span><small>core questions</small></div>
        <div>
          <h2>What leaders receive</h2>
          <ul class="check-list">
            <li>Overall maturity score, level, and peer benchmark comparison</li>
            <li>Category breakdown, optional industry module, and tailored role guidance</li>
            <li>Strengths, high-risk gaps, priority scoring, and 30/60/90 roadmap</li>
            <li>Email-gated PDF report, executive brief, and consulting CTA</li>
          </ul>
        </div>
      </div>
    </section>
    <section class="section">
      <div class="section-heading">
        <p class="eyebrow">Designed for decision makers</p>
        <h2>Built for organizations where customer trust, service quality, and accountability matter.</h2>
      </div>
      <div class="audience-grid">
        ${roles.map((item) => `<article>${escapeHtml(item.name)}</article>`).join("")}
      </div>
    </section>
    <section class="section credibility">
      <div class="section-heading">
        <p class="eyebrow">Credible methodology</p>
        <h2>Designed for regulated and service-intensive environments.</h2>
      </div>
      <div class="proof-grid">
        <article><strong>40 core indicators</strong><span>Balanced across culture, journeys, listening, measurement, governance, digital, accessibility, and recovery.</span></article>
        <article><strong>Executive-ready scoring</strong><span>Outputs connect maturity gaps to risk, impact, effort, urgency, and consulting priorities.</span></article>
        <article><strong>Modeled benchmarks</strong><span>Healthcare, government, and service benchmarks are clearly labeled until replaced with validated client data.</span></article>
      </div>
    </section>
    <section class="section band">
      <div class="section-heading">
        <p class="eyebrow">Assessment model</p>
        <h2>Eight practical maturity categories plus optional industry modules</h2>
      </div>
      <div class="category-grid">
        ${categories.map((category) => `<article class="category-card"><h3>${category.name}</h3><p>${category.description}</p></article>`).join("")}
      </div>
    </section>
    <section class="section">
      <div class="section-heading">
        <p class="eyebrow">Enterprise-ready foundations</p>
        <h2>Built to support trust, transparency, and future paid assessment workflows.</h2>
      </div>
      <div class="proof-grid">
        <article><strong>Consent and privacy</strong><span>Report unlock includes consent language and a privacy placeholder for production readiness.</span></article>
        <article><strong>Team assessment mode</strong><span>Compare stakeholder perspectives to spot alignment gaps before executive planning.</span></article>
        <article><strong>CRM-ready exports</strong><span>Admin can export lead and assessment data for future HubSpot, Salesforce, or analytics integrations.</span></article>
      </div>
    </section>
  `);
}

function assessmentPage() {
  const currentResults = results();
  const module = industryModules[state.industry];
  return layout(`
    <section class="page-head">
      <div>
        <p class="eyebrow">Structured assessment</p>
        <h1>Evaluate CX maturity across 40 core indicators.</h1>
      </div>
      <div class="completion">
        <strong>${currentResults.completion}%</strong>
        <span>${currentResults.answeredCount} of ${currentResults.totalQuestions} core answered</span>
      </div>
    </section>
    <section class="form-shell">
      ${profileFields()}
      ${assessmentProgress(currentResults)}
      ${teamModePanel()}
      <div class="assessment-layout">
        <aside class="category-nav" aria-label="Assessment category progress">
          ${categories.map((category) => categoryProgressButton(category)).join("")}
          <button class="category-jump" data-scroll-category="industry-module">Industry module</button>
        </aside>
        <div>
          ${categories.map((category) => questionGroup(category)).join("")}
      <fieldset class="question-group module-group" id="category-industry-module">
        <legend>
          <span>${module.name}</span>
          <small>${module.description}</small>
        </legend>
        ${module.questions.map((text, index) => moduleQuestionRow(state.industry, text, index)).join("")}
      </fieldset>
        </div>
      </div>
      ${priorityControls()}
      <div class="sticky-actions">
        <button class="btn secondary" id="load-demo">Load demo data</button>
        <button class="btn secondary" id="clear-answers">Clear answers</button>
        <button class="btn primary" data-page="results">Calculate results</button>
      </div>
    </section>
  `);
}

function assessmentProgress(currentResults) {
  return `
    <section class="progress-strip" aria-label="Assessment progress">
      <div>
        <strong>${currentResults.completion}% complete</strong>
        <span>Draft responses are saved locally in this browser.</span>
      </div>
      <div class="progress-track"><span style="width:${currentResults.completion}%"></span></div>
    </section>
  `;
}

function categoryProgressButton(category) {
  const categoryQuestions = questions.filter((question) => question.categoryId === category.id);
  const answered = categoryQuestions.filter((question) => Number(state.answers[question.id]) > 0).length;
  return `<button class="category-jump" data-scroll-category="${category.id}"><strong>${category.shortName}</strong><span>${answered}/${categoryQuestions.length}</span></button>`;
}

function teamModePanel() {
  const current = results();
  return `
    <section class="team-panel">
      <div>
        <p class="eyebrow">Team assessment mode</p>
        <h2>Compare stakeholder perspectives before aligning on a roadmap.</h2>
      </div>
      <label class="toggle-row">
        <input type="checkbox" id="team-mode-toggle" ${state.teamMode ? "checked" : ""} />
        Enable team comparison demo
      </label>
      ${state.teamMode ? `<div class="stakeholder-list">
        ${state.stakeholderScores.map((item, index) => `
          <label>${escapeHtml(item.name)}
            <input type="number" min="0" max="100" value="${item.score}" data-stakeholder-index="${index}" />
          </label>
        `).join("")}
        <article><strong>Current assessment</strong><span>${current.overallScore}/100</span></article>
      </div>` : ""}
    </section>
  `;
}

function profileFields() {
  return `
    <div class="profile-row expanded">
      <label>Organization
        <input value="${escapeHtml(state.organization)}" data-field="organization" placeholder="Organization name" />
      </label>
      <label>Contact name
        <input value="${escapeHtml(state.contactName)}" data-field="contactName" placeholder="Optional" />
      </label>
      <label>Email
        <input value="${escapeHtml(state.email)}" data-field="email" type="email" placeholder="Optional" />
      </label>
      <label>Industry
        <select data-field="industry">${optionList(industries, state.industry)}</select>
      </label>
      <label>Primary role
        <select data-field="role">${optionList(roles, state.role)}</select>
      </label>
      <label>Organization size
        <select data-field="orgSize">
          ${["Under 500 employees", "500-1,000 employees", "1,000-5,000 employees", "5,000+ employees"].map((item) => `<option ${item === state.orgSize ? "selected" : ""}>${item}</option>`).join("")}
        </select>
      </label>
    </div>
  `;
}

function questionGroup(category) {
  return `
    <fieldset class="question-group" id="category-${category.id}">
      <legend>
        <span>${category.name}</span>
        <small>${category.description}</small>
      </legend>
      ${questions.filter((question) => question.categoryId === category.id).map((question) => `
        <div class="question-row">
          <p>${question.text}</p>
          ${scaleControls(question.id, state.answers[question.id], question.text, "answer")}
        </div>
      `).join("")}
    </fieldset>
  `;
}

function moduleQuestionRow(industryId, text, index) {
  const id = `${industryId}-${index + 1}`;
  return `
    <div class="question-row">
      <p>${text}</p>
      ${scaleControls(id, state.moduleAnswers[id], text, "module-answer")}
    </div>
  `;
}

function scaleControls(id, selectedValue, label, dataKind) {
  return `
    <div class="scale" role="radiogroup" aria-label="${escapeHtml(label)}">
      ${scale.map((option) => `
        <label class="${Number(selectedValue) === option.value ? "selected" : ""}">
          <input type="radio" name="${id}" value="${option.value}" data-kind="${dataKind}" ${Number(selectedValue) === option.value ? "checked" : ""} />
          <span>${option.value}</span>
          <small>${option.label}</small>
        </label>
      `).join("")}
    </div>
  `;
}

function priorityControls() {
  return `
    <section class="section-inline">
      <div class="section-heading compact">
        <p class="eyebrow">Priority scoring</p>
        <h2>Weight recommendations by impact, risk, effort, and urgency.</h2>
      </div>
      <div class="priority-controls">
        ${categories.map((category) => {
          const inputs = state.priorityInputs[category.id] || defaultPriorityInputs[category.id];
          return `
            <article>
              <h3>${category.shortName}</h3>
              ${["impact", "risk", "effort", "urgency"].map((factor) => `
                <label>${factor}
                  <input type="range" min="1" max="5" value="${inputs[factor]}" data-priority-category="${category.id}" data-priority-factor="${factor}" />
                </label>
              `).join("")}
            </article>
          `;
        }).join("")}
      </div>
    </section>
  `;
}

function resultsPage() {
  const current = results();
  return layout(`
    <section class="page-head">
      <div>
        <p class="eyebrow">Results dashboard</p>
        <h1>${escapeHtml(state.organization) || "Organization"} is at the ${current.maturity.name} level.</h1>
        <p>${current.maturity.summary}</p>
      </div>
      <div class="overall-card">
        <span>Overall score</span>
        <strong>${current.overallScore}</strong>
        <small>out of 100</small>
      </div>
    </section>
    <section class="dashboard-grid">
      <article class="panel wide">
        <h2>Category breakdown vs. benchmark</h2>
        <div class="bars">
          ${current.categoryScores.map((category) => `
            <div class="bar-row">
              <div><strong>${category.name}</strong><span>${category.score}/100 | benchmark ${category.benchmark}</span></div>
              <div class="bar benchmark"><span style="width:${category.score}%"></span><i style="left:${category.benchmark}%"></i></div>
            </div>
          `).join("")}
        </div>
      </article>
      <article class="panel benchmark-card">
        <h2>Peer benchmark</h2>
        <p class="package-name">${current.benchmark.delta >= 0 ? "+" : ""}${current.benchmark.delta} pts</p>
        <p>${current.benchmark.message}</p>
        <small class="disclaimer">Benchmarks are modeled demo values for planning conversations until replaced with validated client or industry data.</small>
      </article>
      <article class="panel">
        <h2>Role-based lens</h2>
        <p><strong>${current.role.name}</strong></p>
        <p>${current.roleGuidance}</p>
      </article>
      <article class="panel">
        <h2>Top strengths</h2>
        ${current.strengths.map((item) => `<div class="mini-metric"><strong>${item.name}</strong><span>${item.score}/100</span></div>`).join("")}
      </article>
      <article class="panel risk">
        <h2>Highest-risk gaps</h2>
        ${current.gaps.map((item) => `<div class="mini-metric"><strong>${item.name}</strong><span>${item.score}/100</span></div>`).join("")}
      </article>
      <article class="panel wide">
        <h2>Recommended priorities</h2>
        <div class="priority-list">
          ${current.priorities.map((item) => `<article><span>${item.rank}</span><div><h3>${item.category}</h3><p>${item.action}</p><small>Priority score ${item.priorityScore} | impact ${item.factors.impact}, risk ${item.factors.risk}, effort ${item.factors.effort}, urgency ${item.factors.urgency}</small></div></article>`).join("")}
        </div>
      </article>
      <article class="panel">
        <h2>Suggested consulting package</h2>
        <p class="package-name">${current.suggestedPackage}</p>
        <p>${packageCopy(current.suggestedPackage)}</p>
        ${button("Schedule session", "consulting", "primary")}
      </article>
      ${current.moduleResults ? `<article class="panel"><h2>${current.moduleResults.name}</h2><p class="package-name">${current.moduleResults.score}/100</p><p>${current.moduleResults.answeredCount} of ${current.moduleResults.totalQuestions} optional questions answered.</p></article>` : ""}
      <article class="panel wide">
        <h2>Executive brief</h2>
        <p id="executive-brief">${current.executiveBrief}</p>
        <button class="btn secondary" id="copy-brief">Copy brief</button>
      </article>
      <article class="panel">
        <h2>Board brief</h2>
        <p id="board-brief">${boardBrief(current)}</p>
        <button class="btn secondary" id="copy-board-brief">Copy board brief</button>
      </article>
      ${state.teamMode ? teamConsensusPanel(current) : ""}
    </section>
    ${roadmapSection(current)}
    ${historySection(current)}
  `);
}

function boardBrief(current) {
  const topGap = current.gaps[0]?.name || "CX governance";
  return `${escapeHtml(state.organization) || "The organization"} scored ${current.overallScore}/100, indicating ${current.maturity.name} CX maturity. The board-level implication is concentrated customer trust and service performance risk in ${topGap}. Recommended action: sponsor ${current.suggestedPackage} and require a 90-day progress readout tied to customer outcomes, operational burden, and executive accountability.`;
}

function teamConsensusPanel(current) {
  const scores = [...state.stakeholderScores.map((item) => Number(item.score)), current.overallScore];
  const average = Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
  const spread = Math.max(...scores) - Math.min(...scores);
  return `
    <article class="panel wide">
      <h2>Team alignment</h2>
      <div class="team-summary">
        <div><span>Team average</span><strong>${average}/100</strong></div>
        <div><span>Consensus spread</span><strong>${spread} pts</strong></div>
      </div>
      <div class="stakeholder-bars">
        ${state.stakeholderScores.map((item) => `<div class="bar-row"><div><strong>${escapeHtml(item.name)}</strong><span>${item.score}/100</span></div><div class="bar"><span style="width:${item.score}%"></span></div></div>`).join("")}
        <div class="bar-row"><div><strong>Current assessment</strong><span>${current.overallScore}/100</span></div><div class="bar"><span style="width:${current.overallScore}%"></span></div></div>
      </div>
    </article>
  `;
}

function packageCopy(packageName) {
  const copy = {
    "CX Maturity Audit": "Best for establishing the baseline, aligning leaders, and defining the improvement portfolio.",
    "Journey Mapping Sprint": "Best for converting high-friction journeys into prioritized improvement backlogs.",
    "Voice of Customer Program Setup": "Best for building closed-loop listening, insight sharing, and action routines.",
    "CX Metrics Workshop": "Best for defining an executive scorecard and measurable customer outcomes.",
    "Digital Experience Review": "Best for finding usability, accessibility, content, and self-service friction.",
    "Government or Healthcare CX Strategy Engagement": "Best for complex regulated environments where trust, access, equity, and governance matter.",
  };
  return copy[packageName] || "Best next step based on the maturity profile.";
}

function roadmapSection(current) {
  return `
    <section class="section">
      <div class="section-heading">
        <p class="eyebrow">Execution plan</p>
        <h2>30/60/90-day roadmap</h2>
      </div>
      <div class="roadmap">
        ${current.roadmap.map((stage) => `
          <article>
            <span>${stage.window}</span>
            <h3>${stage.title}</h3>
            <ul>${stage.actions.map((action) => `<li>${action}</li>`).join("")}</ul>
          </article>
        `).join("")}
      </div>
    </section>
  `;
}

function historySection(current) {
  const latestSaved = state.savedAssessments.at(-1);
  return `
    <section class="section band">
      <div class="section-heading">
        <p class="eyebrow">Progress over time</p>
        <h2>Save this assessment and compare future maturity movement.</h2>
      </div>
      <div class="history-shell">
        <button class="btn primary" id="save-assessment">Save assessment snapshot</button>
        ${latestSaved ? `<p>Last saved score: <strong>${latestSaved.score}/100</strong> on ${latestSaved.date}. Current movement: <strong>${current.overallScore - latestSaved.score >= 0 ? "+" : ""}${current.overallScore - latestSaved.score}</strong> points.</p>` : "<p>No saved snapshots yet. Save this result to create a baseline.</p>"}
        <div class="history-list">
          ${state.savedAssessments.slice(-4).map((item) => `<article><strong>${item.score}/100</strong><span>${item.maturity}</span><small>${item.date}</small></article>`).join("")}
        </div>
      </div>
    </section>
  `;
}

function reportPage() {
  const current = results();
  const unlocked = state.reportUnlocked && state.email && state.consentAccepted;
  return layout(`
    <section class="page-head">
      <div>
        <p class="eyebrow">Downloadable report</p>
        <h1>Executive-ready CX maturity report</h1>
        <p>Generate a branded report with scores, benchmark comparison, tailored recommendations, priority scoring, roadmap, and consulting next step.</p>
      </div>
      <div class="report-actions">
        <button class="btn primary" id="download-pdf" ${unlocked ? "" : "disabled"}>${unlocked ? "Download PDF report" : "Unlock PDF report"}</button>
        <button class="btn secondary" id="sample-report">Download sample report</button>
        <button class="btn secondary" onclick="window.print()">Print page</button>
      </div>
    </section>
    <section class="report-preview">
      <div class="report-cover">
        <p>Burgess Strategic Solutions LLC</p>
        <h2>Customer Experience Maturity Assessment Report</h2>
        <strong>${escapeHtml(state.organization) || "Organization"}</strong>
      </div>
      ${unlocked ? "" : leadGate()}
      <div class="report-summary">
        <div><span>Overall score</span><strong>${current.overallScore}/100</strong></div>
        <div><span>Maturity level</span><strong>${current.maturity.name}</strong></div>
        <div><span>Benchmark</span><strong>${current.benchmark.delta >= 0 ? "+" : ""}${current.benchmark.delta} pts</strong></div>
        <div><span>Suggested package</span><strong>${current.suggestedPackage}</strong></div>
      </div>
      <article class="panel no-shadow">
        <h2>Executive summary</h2>
        <p>${current.executiveBrief}</p>
      </article>
      <article class="panel no-shadow">
        <h2>How scoring works</h2>
        <p>The core score converts 40 responses on a 1-5 maturity scale into a 0-100 index. Category scores use the same scale. Recommendations are prioritized by maturity gap, customer or business impact, service risk, implementation effort, and urgency.</p>
        <p><strong>Benchmark note:</strong> peer benchmarks shown in this demo are modeled planning values and should be replaced with validated benchmark data before production claims.</p>
      </article>
      <div class="priority-list">
        ${current.priorities.map((item) => `<article><span>${item.rank}</span><div><h3>${item.category}</h3><p>${item.action}</p></div></article>`).join("")}
      </div>
    </section>
  `);
}

function leadGate() {
  return `
    <form class="lead-gate">
      <h2>Unlock the full PDF report</h2>
      <p>Enter lead details to download the executive report and route the opportunity for follow-up.</p>
      <div class="profile-row">
        <label>Name<input value="${escapeHtml(state.contactName)}" data-field="contactName" required /></label>
        <label>Email<input value="${escapeHtml(state.email)}" data-field="email" type="email" required /></label>
        <label>Timeline<select data-field="timeline">${["Next 30 days", "Next 90 days", "This year", "Exploring options"].map((item) => `<option ${item === state.timeline ? "selected" : ""}>${item}</option>`).join("")}</select></label>
      </div>
      <label class="consent-row">
        <input type="checkbox" id="consent-checkbox" ${state.consentAccepted ? "checked" : ""} />
        I agree that Burgess Strategic Solutions may use the information entered here to generate the report and follow up about relevant CX consulting services.
      </label>
      <p class="fine-print">Demo privacy note: responses are stored locally in this browser. A production version should add a formal privacy policy, retention schedule, consent logs, and secure data storage.</p>
      <button class="btn primary" type="button" id="unlock-report">Unlock report</button>
    </form>
  `;
}

function consultingPage() {
  const current = results();
  const packages = [
    "CX Maturity Audit",
    "Journey Mapping Sprint",
    "Voice of Customer Program Setup",
    "CX Metrics Workshop",
    "Digital Experience Review",
    "Government or Healthcare CX Strategy Engagement",
  ];

  return layout(`
    <section class="cta-page">
      <div>
        <p class="eyebrow">Consulting next step</p>
        <h1>Turn the assessment into an actionable CX improvement plan.</h1>
        <p class="lead">Burgess Strategic Solutions can help translate the maturity findings into executive alignment, journey improvements, measurement routines, and a practical roadmap.</p>
        <div class="cta-actions">
          <a class="btn primary" href="mailto:hello@burgessstrategicsolutions.com?subject=CX%20Maturity%20Assessment%20Consulting%20Session">Request consulting session</a>
          <button class="btn secondary" id="stripe-placeholder">Placeholder payment setup</button>
        </div>
      </div>
      <form class="lead-form">
        <h2>Lead qualification</h2>
        <label>Organization<input value="${escapeHtml(state.organization)}" data-field="organization" /></label>
        <label>Name<input value="${escapeHtml(state.contactName)}" data-field="contactName" /></label>
        <label>Email<input value="${escapeHtml(state.email)}" data-field="email" type="email" /></label>
        <label>Recommended package<select id="package-select">${packages.map((item) => `<option ${item === current.suggestedPackage ? "selected" : ""}>${item}</option>`).join("")}</select></label>
        <label>Timeline<select data-field="timeline">${["Next 30 days", "Next 90 days", "This year", "Exploring options"].map((item) => `<option ${item === state.timeline ? "selected" : ""}>${item}</option>`).join("")}</select></label>
        <label>Budget readiness<select data-field="budget">${["Budget allocated", "Budget requested", "Exploring options", "No budget yet"].map((item) => `<option ${item === state.budget ? "selected" : ""}>${item}</option>`).join("")}</select></label>
        <label>Primary CX challenge<textarea data-field="challenge">${escapeHtml(state.challenge)}</textarea></label>
        <button class="btn primary" type="button" id="save-lead">Save lead details</button>
      </form>
    </section>
  `);
}

function methodologyPage() {
  return layout(`
    <section class="page-head">
      <div>
        <p class="eyebrow">Scoring transparency</p>
        <h1>How the CX maturity assessment works.</h1>
        <p>The method is designed to be understandable enough for executives and structured enough for consulting delivery.</p>
      </div>
    </section>
    <section class="section">
      <div class="method-grid">
        <article class="panel"><h2>1-5 maturity scale</h2><p>Each core question is scored from Not in place to Optimized. The 40 core questions produce a 0-100 maturity index.</p></article>
        <article class="panel"><h2>Category scoring</h2><p>Each of the eight categories has five questions, creating comparable category-level scores for strengths and gaps.</p></article>
        <article class="panel"><h2>Maturity levels</h2><p>Scores map to Fragmented, Emerging, Developing, Mature, and Customer-Centered Organization levels.</p></article>
        <article class="panel"><h2>Priority model</h2><p>Recommendations are ranked using maturity gap plus impact, risk, urgency, and effort weighting.</p></article>
        <article class="panel"><h2>Benchmarks</h2><p>Current peer benchmarks are modeled demo values for healthcare, government, and service organizations. Production use should replace these with validated data.</p></article>
        <article class="panel"><h2>Team mode</h2><p>Stakeholder scores expose perception gaps, helping leaders align on what to fund and fix first.</p></article>
      </div>
    </section>
  `);
}

function privacyPage() {
  return layout(`
    <section class="page-head">
      <div>
        <p class="eyebrow">Privacy and consent</p>
        <h1>Production privacy placeholder</h1>
        <p>This demo stores assessment data locally in the browser. A production version should use secure storage, consent logs, data retention rules, and clear user rights.</p>
      </div>
    </section>
    <section class="section">
      <div class="method-grid">
        <article class="panel"><h2>Data collected</h2><p>Organization profile, contact details, assessment responses, optional module responses, lead qualification fields, and generated score outputs.</p></article>
        <article class="panel"><h2>Purpose</h2><p>Generate the CX maturity report, tailor recommendations, support consulting follow-up, and improve future benchmark and maturity insights.</p></article>
        <article class="panel"><h2>Production controls</h2><p>Add consent capture, CRM routing controls, encryption, access controls, deletion/export requests, and a published privacy policy.</p></article>
      </div>
    </section>
  `);
}

function adminPage() {
  const current = results();
  return layout(`
    <section class="page-head">
      <div>
        <p class="eyebrow">Admin/settings placeholder</p>
        <h1>Future paid assessment operations</h1>
        <p>This placeholder is ready for authentication, Stripe, CRM, analytics, benchmark management, and admin reporting integrations.</p>
      </div>
    </section>
    <section class="settings-grid">
      ${[
        ["Authentication", "Add magic link, SSO, role-based admin permissions, and client team accounts."],
        ["Stripe payments", "Gate premium reports, consulting deposits, or team assessment seats."],
        ["Question bank", `${questions.length} core questions across ${categories.length} categories, plus optional industry modules.`],
        ["Benchmark manager", `Current selected benchmark is ${current.benchmark.score}/100 for ${current.benchmark.industry}.`],
        ["Lead routing", "Send gated report leads and qualification fields to CRM, email automation, or a secure database."],
        ["Saved assessments", `${state.savedAssessments.length} local snapshots saved for demo comparison over time.`],
        ["Analytics", `Current demo completion is ${current.completion}% with a score of ${current.overallScore}/100.`],
        ["Security", "Add consent language, retention rules, data export, and organization-level access controls."],
      ].map(([title, text]) => `<article class="panel"><h2>${title}</h2><p>${text}</p></article>`).join("")}
    </section>
    <section class="section">
      <div class="section-heading">
        <p class="eyebrow">CRM-ready export</p>
        <h2>Package lead and assessment data for future CRM integration.</h2>
      </div>
      <div class="export-actions">
        <button class="btn primary" id="export-json">Export CRM JSON</button>
        <button class="btn secondary" id="export-csv">Export lead CSV</button>
      </div>
    </section>
  `);
}

function render() {
  const pages = {
    landing: landingPage,
    assessment: assessmentPage,
    results: resultsPage,
    report: reportPage,
    methodology: methodologyPage,
    consulting: consultingPage,
    privacy: privacyPage,
    admin: adminPage,
  };
  app.innerHTML = pages[state.page]();
  bindEvents();
}

function sampleProfile() {
  return {
    ...state,
    organization: "Sample Regional Health Service",
    contactName: "Sample CX Leader",
    email: "sample@example.com",
    timeline: "Next 90 days",
    budget: "Exploring options",
    challenge: "Reducing customer effort across digital and assisted-service journeys",
  };
}

function downloadTextFile(filename, content, type = "text/plain") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function crmPayload() {
  const current = results();
  return {
    exportedAt: new Date().toISOString(),
    lead: {
      organization: state.organization,
      contactName: state.contactName,
      email: state.email,
      role: current.role.name,
      industry: current.benchmark.industry,
      orgSize: state.orgSize,
      timeline: state.timeline,
      budget: state.budget,
      challenge: state.challenge,
      consentAccepted: state.consentAccepted,
    },
    assessment: {
      overallScore: current.overallScore,
      maturity: current.maturity.name,
      benchmarkDelta: current.benchmark.delta,
      suggestedPackage: current.suggestedPackage,
      priorities: current.priorities,
      categoryScores: current.categoryScores.map((category) => ({
        name: category.name,
        score: category.score,
        benchmark: category.benchmark,
      })),
    },
  };
}

function bindEvents() {
  document.querySelectorAll("[data-page]").forEach((element) => {
    element.addEventListener("click", () => setPage(element.dataset.page));
    element.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") setPage(element.dataset.page);
    });
  });

  document.querySelectorAll("[data-field]").forEach((input) => {
    const syncField = () => {
      state[input.dataset.field] = input.value;
      if (["industry", "email"].includes(input.dataset.field)) state.reportUnlocked = false;
      saveState();
      if (input.tagName === "SELECT" && input.dataset.field === "industry") render();
    };
    input.addEventListener("input", syncField);
    input.addEventListener("change", syncField);
  });

  document.querySelectorAll('input[type="radio"]').forEach((input) => {
    input.addEventListener("change", () => {
      if (input.dataset.kind === "module-answer") {
        state.moduleAnswers[input.name] = Number(input.value);
      } else {
        state.answers[input.name] = Number(input.value);
      }
      saveState();
      render();
    });
  });

  document.querySelectorAll("[data-scroll-category]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelector(`#category-${button.dataset.scrollCategory}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  document.querySelector("#team-mode-toggle")?.addEventListener("change", (event) => {
    state.teamMode = event.target.checked;
    saveState();
    render();
  });

  document.querySelectorAll("[data-stakeholder-index]").forEach((input) => {
    input.addEventListener("input", () => {
      state.stakeholderScores[Number(input.dataset.stakeholderIndex)].score = Math.max(0, Math.min(100, Number(input.value || 0)));
      saveState();
    });
  });

  document.querySelectorAll("[data-priority-category]").forEach((input) => {
    input.addEventListener("input", () => {
      const categoryId = input.dataset.priorityCategory;
      const factor = input.dataset.priorityFactor;
      state.priorityInputs[categoryId] = {
        ...(state.priorityInputs[categoryId] || defaultPriorityInputs[categoryId]),
        [factor]: Number(input.value),
      };
      saveState();
    });
  });

  document.querySelector("#load-demo")?.addEventListener("click", () => {
    state.answers = { ...demoAnswers };
    state.moduleAnswers = { ...demoModuleAnswers };
    saveState();
    render();
  });

  document.querySelector("#clear-answers")?.addEventListener("click", () => {
    state.answers = {};
    state.moduleAnswers = {};
    state.reportUnlocked = false;
    saveState();
    render();
  });

  document.querySelector("#unlock-report")?.addEventListener("click", () => {
    if (!state.contactName || !state.email) {
      alert("Please enter a name and email to unlock the PDF report.");
      return;
    }
    if (!state.consentAccepted) {
      alert("Please accept the consent notice to unlock the report.");
      return;
    }
    state.reportUnlocked = true;
    saveState();
    render();
  });

  document.querySelector("#consent-checkbox")?.addEventListener("change", (event) => {
    state.consentAccepted = event.target.checked;
    if (!state.consentAccepted) state.reportUnlocked = false;
    saveState();
  });

  document.querySelector("#download-pdf")?.addEventListener("click", () => {
    if (!state.reportUnlocked || !state.email || !state.consentAccepted) {
      alert("Enter lead details to unlock the PDF report.");
      return;
    }
    downloadPdfReport(results(), state);
  });

  document.querySelectorAll("#sample-report").forEach((button) => {
    button.addEventListener("click", () => {
      const profile = sampleProfile();
      downloadPdfReport(calculateResults(demoAnswers, profile), profile);
    });
  });

  document.querySelector("#copy-brief")?.addEventListener("click", async () => {
    const text = document.querySelector("#executive-brief")?.textContent || "";
    await navigator.clipboard?.writeText(text);
    alert("Executive brief copied.");
  });

  document.querySelector("#copy-board-brief")?.addEventListener("click", async () => {
    const text = document.querySelector("#board-brief")?.textContent || "";
    await navigator.clipboard?.writeText(text);
    alert("Board brief copied.");
  });

  document.querySelector("#save-assessment")?.addEventListener("click", () => {
    const current = results();
    state.savedAssessments.push({
      date: new Date().toLocaleDateString(),
      score: current.overallScore,
      maturity: current.maturity.name,
      packageName: current.suggestedPackage,
    });
    state.savedAssessments = state.savedAssessments.slice(-8);
    saveState();
    render();
  });

  document.querySelector("#stripe-placeholder")?.addEventListener("click", () => {
    alert("Stripe placeholder: connect products, checkout sessions, and webhooks when payment gating is ready.");
  });

  document.querySelector("#save-lead")?.addEventListener("click", () => {
    saveState();
    alert("Lead details saved locally for this demo.");
  });

  document.querySelector("#export-json")?.addEventListener("click", () => {
    downloadTextFile("cx-assessment-crm-export.json", JSON.stringify(crmPayload(), null, 2), "application/json");
  });

  document.querySelector("#export-csv")?.addEventListener("click", () => {
    const payload = crmPayload();
    const row = [
      payload.lead.organization,
      payload.lead.contactName,
      payload.lead.email,
      payload.lead.industry,
      payload.lead.role,
      payload.assessment.overallScore,
      payload.assessment.maturity,
      payload.assessment.suggestedPackage,
      payload.lead.timeline,
      payload.lead.budget,
      payload.lead.consentAccepted,
    ].map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",");
    downloadTextFile("cx-assessment-lead-export.csv", `organization,contact_name,email,industry,role,score,maturity,suggested_package,timeline,budget,consent\n${row}\n`, "text/csv");
  });
}

loadState();
render();
