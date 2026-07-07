# Customer Experience Maturity Assessment

A polished demo web app for Burgess Strategic Solutions LLC. It helps healthcare organizations, government agencies, and service-based organizations evaluate CX maturity and generate a downloadable executive report.

## What is included

- SEO-friendly landing page
- 40-question CX assessment across 8 categories
- 1-5 maturity scale with demo data
- Overall score, category scores, maturity level, strengths, gaps, recommendations, and 30/60/90-day roadmap
- Modeled peer benchmark comparison for healthcare, government, and service organizations
- Role-based guidance for CX, product, operations, healthcare, government, and executive users
- Optional industry modules for healthcare, government, and service organizations
- Priority scoring using maturity gap, impact, risk, effort, and urgency
- Executive brief that can be copied for leadership updates
- Downloadable PDF report generated in the browser
- Email-gated PDF report unlock
- Consent language and privacy placeholder page
- Scoring transparency / methodology page
- Assessment category progress navigation and autosave status
- Sample report download for ungated preview
- Board brief output for executive or board updates
- Team assessment comparison mode for stakeholder alignment
- Modeled benchmark disclaimer
- Consulting CTA and lead qualification form
- Saved local assessment snapshots for comparison over time
- Admin/settings placeholder for authentication, Stripe, CRM, benchmarks, analytics, and security
- CRM-ready JSON and CSV exports
- Separated question bank and scoring logic

## Run locally

This app is dependency-free and can run as static files.

Option 1: open `index.html` directly in a browser.

Option 2: serve the folder locally:

```bash
python3 -m http.server 4173
```

Then open:

```text
http://localhost:4173
```

## Editing the assessment

- Questions and categories live in `src/questions.js`.
- Industry modules, role options, and demo answers also live in `src/questions.js`.
- Maturity scoring, benchmarks, recommendations, packages, priority scoring, and roadmap logic live in `src/scoring.js`.
- PDF generation lives in `src/reportPdf.js`.
- Page rendering lives in `src/app.js`.
- Visual styling lives in `src/styles.css`.

## Future production integrations

- Replace local browser storage with a secure database.
- Add authentication for admin and client accounts.
- Connect Stripe Checkout for paid reports, deposits, or team seats.
- Connect CRM and email automation for lead routing.
- Replace modeled benchmarks with validated client or industry benchmark data.
- Replace placeholder privacy language with counsel-reviewed privacy, consent, retention, and accessibility workflows before collecting sensitive data.
