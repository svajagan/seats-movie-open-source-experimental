# 12-Month Product Growth Roadmap (December 2026 – December 2027)

## Mission
Grow the independent Seats project into a discoverable, useful, accessible, well-tested open-source reference for cinema seat-map and booking-flow engineering. Growth means more qualified discovery, successful demo journeys, contributor participation, and technical credibility—not unsupported claims of live cinema bookings.

## Non-negotiable product boundaries
- The browser experience and Rust/Axum service remain demos unless maintainers separately approve a production architecture.
- Do not claim live cinema inventory, confirmed real-world reservations, payment processing, real ticket issuance, or production readiness.
- No scraping, copying, or reverse engineering of seats.movie proprietary code, assets, branding, private materials, or APIs.
- Preserve Sunith attribution, the independent-project/non-affiliation notice, and the user-initiated link to https://seats.movie/.
- No database, authentication, payment, ticketing, public API deployment, DNS, or hosting migration without separate reviewed design and maintainer approval.
- Analytics must be privacy-preserving and explicitly approved before any tracking is introduced.

## How success will be measured
First establish baselines; do not invent current traffic or conversion figures. Track:
1. Search discovery: impressions, qualified clicks, indexed useful pages, and branded/non-branded queries.
2. Demo usability: completion rate of scripted demo tasks, errors, and mobile/keyboard task success.
3. Quality: CI reliability, escaped regressions, accessibility findings, performance budgets.
4. Open-source growth: first-time contributors, meaningful PRs, issue response time, documentation task completion.
5. Trust: attribution/privacy/security checks and accuracy of product claims.

## Quarterly sequence

### Q1 2027 — Foundation and evidence
- Product brief, user research, privacy/measurement plan.
- Close out existing API/domain test and documentation review work.
- Complete accessibility manual checks and automate the most valuable regressions.
- Improve mobile usability and end-to-end browser coverage.
- Establish performance and SEO baselines before changing content or code.

### Q2 2027 — Discoverability and conversion
- Build a useful content cluster around seat maps, booking-domain correctness, Rust/Axum demo API, and contributor onboarding.
- Improve technical SEO, structured metadata, internal links, sitemap and crawl/index diagnostics.
- Improve first-run experience, demo explanations, error recovery and contribution calls to action.
- Add a reproducible demo/playground guide and architecture diagrams.

### Q3 2027 — Community and engineering credibility
- Publish small, self-contained contributor projects and a regular release/change log.
- Improve CI speed/reliability, dependency hygiene, supply-chain checks and issue triage.
- Add localization only where user research demonstrates demand.
- Evaluate optional architecture experiments (persistence, seat holds, ABFS) independently; no adoption without evidence and approval.

### Q4 2027 — Validate, consolidate and plan next year
- Re-run usability, accessibility, performance and SEO measurements against Q1 baselines.
- Retire low-value work, resolve stale issues and publish an evidence-based annual report.
- Prioritize 2028 from measured user and contributor needs, not feature volume.

## Operating cadence
- Monthly: review metrics, issue ageing, dependency/security alerts, and roadmap scope.
- Each quarter: publish a short progress note with completed work, evidence, regressions and decisions.
- Every feature: define user problem, acceptance criteria, tests, documentation, privacy/security impact, and rollback path.
- Keep tasks small enough for focused PRs; link implementation PRs to their issue.
- Draft PRs remain drafts until checks pass and maintainers review them.

## Backlog
The linked GitHub issues created for this roadmap break the programme into independently reviewable tasks. Dates are target windows, not promises of production releases.
