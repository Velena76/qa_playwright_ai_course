---
name: test-planning
description: >-
  Build a single sprint or release test plan. Covers feature decomposition into
  testable scenarios, requirements-to-test coverage mapping, effort estimation by
  test type, prioritization matrices (risk × effort), resource allocation, and
  scheduling with buffers. Use when: "sprint test plan," "release test plan,"
  "what to test this sprint," "test estimation," "coverage mapping." Not for:
  multi-quarter strategy — use `test-strategy`. Not for: ranking areas by risk —
  use `risk-based-testing`. Not for: the go/no-go decision itself — use
  `release-readiness`.
  Related: test-strategy, risk-based-testing, release-readiness.
license: MIT
version: "2.2"
changelog:
  - '2.2 (bct local): arithmetic closure (Core Principle 7 + Steps 2-5 + Verification/Done When), one-status-per-row and sibling-blocked rules; templates updated in references/'
triggers:
  - "sprint test plan"
  - "release test plan"
  - "what to test this sprint"
  - "test estimation"
  - "coverage mapping"
metadata:
  author: kindlmann
  version: "2.2"
  category: strategy
  source: petrkindlmann/qa-skills
---

<objective>
Create actionable test plans for sprints and releases. A test plan answers four questions: what to test, how deeply, who does it, and when it must be done. The output is a living document that tracks progress, not a bureaucratic artifact filed and forgotten. A plan that schedules 100% of available time fails the moment the first bug is found — buffer and prioritization are what make it survive contact with reality.
</objective>

## Quick Route

| Situation                                   | Go to                                                                                                           |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Plan a single sprint                        | Steps 1-6 below, then the 1-page sprint template in `references/plan-documents.md`                              |
| Plan a release                              | Release template in `references/plan-documents.md`; the go/no-go decision itself belongs to `release-readiness` |
| Track an in-flight plan / feed results back | `references/tracking-formats.md` (daily status + retrospective)                                                 |
| Decide what to cut when over capacity       | Step 4 prioritization matrix                                                                                    |

---

## Workspace Bindings (bct)

- Normative source: `SPEC.md` (`REQ-*` ids) and `@tomheten/bct/src/contracts/`.
- QA artifacts go to `qa/test-plans/`, `qa/regression/`, `qa/reports/` (informative).
- Requirement closure = merged `qa2` card (PROCESS.md); `qa1` verifies one subtask.
- Every automated test carries `// REQ-XXX-NN` (AGENTS.md).
- UI target: Vuetify 4 + Vue (Vite Plus); E2E locators: `getByRole` first,
  `data-testid` fallback only where ARIA is unusable; `waitForTimeout` is forbidden.
- Test data via `test-data-management` factories; state setup through Hono API from
  `src/contracts/`, never through the UI.
- Pre-code stage: contracts are not ready (`D-0009` defers the endpoint
  inventory), so plans carry no staging URLs or suite numbers; scenario status is
  `Planned` or `Blocked (define:#NNN)` only, test-location cells stay `—` until
  the first `feat:` card lands, and entry criteria are CLI-level (`bct start` on
  a clean machine), not deployment-level.

---

## Discovery Questions

Before writing a test plan, gather context. Check `.agents/qa-project-context.md` first -- if it exists, use it as the foundation and skip questions already answered there. If it does not exist, do not stop to create it: a plan-only run proceeds without it and records the missing context file as a gap in the plan's "Risks to the Plan" table.

### Scope

- What is the scope? (single sprint, release, hotfix, feature)
- Which features are new vs. changed vs. unchanged?
- Which features are being released for the first time?
- Are there infrastructure or dependency changes (database migrations, API version bumps, third-party provider switches)?
- Is there a requirements document, PRD, or set of user stories to map against?

### Time and Resources

- What is the testing window? (days, hours available)
- Who is available for testing? (SDETs, manual testers, developers)
- Are there shared resources that could bottleneck? (staging environments, test accounts, devices)
- Is there a hard deadline that cannot move, or is the release date flexible?

### Risk Context

- Which areas changed the most in this cycle?
- What broke in the last release or sprint?
- Are there known fragile areas or tech debt that increase risk?
- For risk-based prioritization methodology, see `risk-based-testing`.

### Existing Coverage

- What automated tests already exist for the in-scope features?
- What is the current pass rate of the automated suite?
- Are there known gaps in automation that require manual testing?
- When was the last exploratory testing session on these features?

---

## Core Principles

### 1. Coverage-Driven: Map Every Requirement to at Least One Test

A test plan without traceability to requirements is a guess. Every user story, acceptance criterion, or requirement must map to at least one test case. Gaps in this mapping are untested requirements -- the most dangerous kind of risk.

### 2. Time-Boxed: Plan Fits the Available Window

Testing expands to fill available time if unbounded. Set a time box for each activity and stick to it. When the window is too short, the prioritization matrix determines what gets cut -- not gut feeling.

### 3. Prioritized: Not Everything Gets Equal Depth

A payment flow change and a tooltip fix do not deserve equal effort. Use the risk x effort matrix to allocate depth: some features get full regression, others a smoke test, some nothing if low-risk and unchanged.

### 4. Buffered: Leave Room for the Unexpected

Plans that schedule 100% of available time fail when bugs are found. Allocate only 70-80% of the testing window to planned work and explicitly reserve the remaining 20-30% for bug verification, re-testing, and unplanned investigation. If buffer is not a named line in the plan, you do not have one.

### 5. Visible: The Plan Is a Communication Tool

Developers need to know what gets tested to write testable code. Product managers need coverage visibility to make release decisions. Publish the plan where the team can see it.

### 6. Entry and Exit Criteria Are First-Class

The most-reused part of any plan is its gate. Make it explicit, not buried: **entry** = code-complete on staging + existing suite green + test data seeded; **exit** = every HIGH-risk area covered + no open P0/P1 + zero unexplained GAP rows in the coverage matrix. Everything else is detail around these two checkpoints.

### 7. Arithmetic Closure: Numbers Are Derived, Not Hand-Written

Capacity tables are where plans most often lie: each number looks plausible, and the sections still disagree — an allocation row that physically overloads a person, a budget total that no sum produces, two utilization formulas in one table. This is the AI-planning failure mode (plausible-but-broken output), so the check is structural, not "re-read harder":

- `planned work` = Σ per-case estimates, buffers excluded
- `buffer` = named lines only (bug verification, re-test, unplanned investigation)
- `utilization` = planned work ÷ available hours — the plan's **only** utilization figure, the same formula in Step 3, Step 5 and the summary; ceiling 80%, below 70% valid only when marked `scope-limited`
- `planned work + own buffer ≤ available` per person and overall; the remainder is slack, never silently re-spent
- every total appears exactly once, as Σ of the rows above it — rows first, totals last, never a total estimated independently
- allocation closes the budget: Σ assigned hours (Step 5) = worksheet total (Step 3); if they differ, one of the two is wrong

Verify by mechanical recompute (spreadsheet formula, or `awk` over the pipe tables) — not by the author hand-re-adding the numbers they just invented. A number nobody can recompute is a guess.

---

## Workflow

The six workflow steps each have a fill-in-the-blank scaffold. The decision prose stays here; the copy-paste templates (decomposition, coverage matrix, estimation worksheet, prioritization matrix, allocation table, schedule) live in `references/workflow-templates.md`.

### Step 1: Feature Analysis and Decomposition

Break each in-scope feature into testable units. A "testable unit" is a specific behavior that can be verified with a clear pass/fail outcome. Walk every feature against these scenario categories so none gets skipped:

- **Happy path** — the primary success flow.
- **Validation** — required fields empty, format violations, boundary values.
- **Error conditions** — server 5xx, network timeout, rejected input.
- **Edge cases** — unicode, oversized payloads, unsupported formats.
- **Concurrency / race conditions** — two users edit the same record simultaneously, double-submit, retry-after-timeout. These hide the worst data-corruption bugs and are the category most often missed.
- **Integration points** — behavior across each boundary the feature crosses.

See `references/workflow-templates.md` for the decomposition template and a worked "User Profile Edit" example that exercises all six categories.

> **AI decomposition cross-check.** When an agent decomposes features, have it immediately map its own scenarios back against the Step 2 coverage matrix. Any requirement with no scenario, or any scenario category above with no entry, is a decomposition gap the agent must surface before estimation — this is how you catch the agent's blind spots, not after CI does.

### Step 2: Requirements-to-Test Coverage Mapping

Create a traceability matrix that maps every requirement to its test cases. See `references/workflow-templates.md` for the coverage matrix template.

Rules for the coverage matrix:
- Every requirement must appear in the matrix (target: 100% mapping)
- "GAP" status triggers a decision: write a test, accept the risk, or defer
- A scenario whose behavior has no normative text yet (its source is a use-case
  open question, or a `define:` task not yet merged) gets status
  `Blocked (define:#NNN)`, never `Planned` — the plan may not assert behavior
  that `SPEC.md` does not contain
- One status per matrix row: when a requirement has both planned and blocked
  scenarios, split it into one row per status — a mixed `Planned / Blocked`
  cell cannot be tracked daily
- Sibling consistency: scenarios that depend on the same pending decision (the
  same unmerged amendment or `define:` task) carry the same status — block them
  all, or unblock them all with the justification written in the row. A
  half-blocked family is a finding
- Automated tests get test IDs that link to the actual test file/function
- Manual tests reference the test case document or charter

### Step 3: Effort Estimation

Estimate effort for each test type using historical data. If no historical data exists, use the reference estimates below and calibrate after the first sprint.

**Estimation reference (per test case):**

| Test Type                       | Write Time         | Execute Time                   | Maintenance (per quarter) |
| ------------------------------- | ------------------ | ------------------------------ | ------------------------- |
| Unit test                       | 0.5 hr             | < 1 sec                        | 5 min                     |
| Integration test                | 1 hr               | 5-30 sec                       | 15 min                    |
| E2E test (Playwright)           | 2-3 hours          | 30s-2 min                      | 30 min                    |
| Manual test case (write)        | 0.25 hr            | 5-15 min per execution         | 10 min                    |
| Exploratory session (charter)   | 15 min             | 1.5 hrs per session            | N/A                       |
| Accessibility review (manual)   | 0.5-1 hr per area  | included in write              | 15 min                    |
| Visual regression test          | 30-60 min          | 10-30 sec                      | 20 min (baseline updates) |
| Performance test (k6 script)    | 2-4 hours          | 5-30 min per run               | 30 min                    |
| Prompt regression / LLM eval    | 30-60 min per case | 30 sec - 2 min (with API cost) | 20 min                    |
| Setup & test data (per feature) | 0.5-2 hrs          | one-time                       | re-seed per env           |

Write Time is authoring only. The "Setup & test data" row is the line planners most often omit — environment, fixtures, and mock configuration routinely run 20-40% of total effort, so budget it as a real line rather than discovering it mid-sprint.

> **AI authoring trade-off.** Using an agent to author tests cuts *Write Time* by roughly 40-60%, but add a *Review Time* line of similar size per case — Bolton's "AI productivity paradox" (2026) is that the speed-up evaporates when an agent ships plausible-but-broken tests that pass a casual review and fail in CI. See `ai-test-generation` Step 7 (upstream skill — not installed) for the review checklist and `ai-qa-review` for the smell taxonomy.

> **Test-smells review.** ISTQB's CTAL-AT v2.0 (May 2026) names test smells as a planning concern. Budget a recurring 30-min "test-smells review" per sprint against the taxonomy in `ai-qa-review` — cheap, and it finds maintenance debt before it compounds.

Use the sprint estimation worksheet in `references/workflow-templates.md` to roll per-case estimates up to a capacity-utilization figure. 70-80% is a ceiling, not a floor: stay at or below it with a 20-30% buffer, and a plan below 70% is valid when the scope is genuinely limited — mark it `scope-limited` and justify the narrow scope instead of padding to hit the range. Fill the worksheet rows first; every total is Σ of the rows above it, and utilization is the single formula from Core Principle 7 (planned work ÷ available) — buffers are named lines excluded from that ratio, never a second utilization figure.

### Step 4: Prioritization Matrix (Risk x Effort)

When the estimated effort exceeds available capacity (it usually does), use the risk x effort matrix to decide what to cut. See `references/workflow-templates.md` for the full matrix grid.

For each test case, plot it on the matrix using the risk score from `risk-based-testing` and the effort estimate from Step 3, then consume capacity in priority order: **DO FIRST → DO SECOND → DO THIRD → DEFER → SKIP**. If no risk matrix exists yet, ad-hoc scores are allowed but must be labeled `provisional` in the Scope table and named in the plan's risks; the first `risk-based-testing` pass replaces them. A provisional score never blocks planning; an unlabeled invented score is a finding.

**Tie-break rule:** within HIGH risk, low-effort beats high-effort — a HIGH-risk / low-effort test (DO FIRST) outranks a HIGH-risk / high-effort test (DO THIRD), because it buys the most risk reduction per hour. Medium-risk items defer before you cut any HIGH-risk coverage; low-risk items defer or skip entirely. Never cut buffer to fit more planned work.

### Step 5: Resource Allocation

Assign testing work based on skill match and availability.

**Allocation principles:**
- Automated test writing goes to SDETs or developers with framework experience
- Exploratory testing goes to the person who understands the feature best (often the developer or product manager, not just QA)
- New feature testing benefits from fresh eyes -- assign someone who did not build it
- Critical path testing should not have a single point of failure -- two people should be able to cover it
- Each person's load stays at 70-80% utilization, not 100% — the rest is their buffer
- Buffer is distributed per person, not lumped into one tester's block: every assignee carries their own buffer line so a blocker on one person does not consume everyone's slack
- Allocation closes the budget (Core Principle 7): Σ assigned hours equals the Step 3 worksheet total, each person's `work + own buffer ≤ available`, and the Utilization column is derived from the table's own cells with the one plan-wide formula — never hand-written
- Where a person's available hours exceed the sprint's nominal window (e.g. a shared resource counted across two features), state that capacity's derivation in the row; an unexplained capacity number is as much a guess as an unexplained estimate

See `references/workflow-templates.md` for the allocation table format.

### Step 6: Schedule with Buffers

Map testing activities to the sprint timeline. Testing should not be back-loaded to the last two days. See `references/workflow-templates.md` for the 2-week sprint schedule template.

**Key scheduling rules:**
- Testing starts as soon as features are code-complete, not at sprint end
- Environment setup and test data preparation happen on Day 1, not Day 3
- Bug verification is continuous, not batched
- The last day is for confirmation, not for starting new testing

---

## Plan Documents

Full copy-paste plan documents live in `references/plan-documents.md`:

- **Sprint Test Plan (1-Page)** — scope, coverage summary, effort budget, entry/exit criteria, plan risks. Keep a sprint plan to one page.
- **Release Test Plan** — aggregates sprint plans and adds release-specific concerns (full regression, cross-browser, perf benchmark, security scan, smoke test) plus go/no-go criteria. The go/no-go *decision* itself belongs to `release-readiness`.
- **Feature Coverage Matrix** — per-feature scenario list with priority, test type, location, and status.
- **Test Estimation Worksheet** — new-test development, existing-suite execution, manual testing, and a summary delta vs. available capacity.

---

## Tracking Progress During the Sprint

A test plan is useless if nobody checks it after Day 1. Track progress daily, and feed the results back into future planning at sprint end.

- **Daily test status** — completed, blocked, bugs found, tomorrow's plan, coverage percentage, and buffer consumed. See the format in `references/tracking-formats.md`.
- **Sprint retrospective inputs** — estimation accuracy broken out by test type, coverage delta, bug counts by severity, and lessons. See the format in `references/tracking-formats.md`; feed these data points into the next sprint's estimates.

---

## Anti-Patterns

### Planning Without Risk Assessment

Treating every feature with equal depth wastes effort on low-risk areas and under-tests critical paths. Always run the prioritization matrix (Step 4) before allocating effort. For the full risk methodology, see `risk-based-testing`.

### No Buffer for Bug Discovery

Scheduling 100% of available hours for planned activities leaves no time for verification when bugs are found. Reserve 20-30% as buffer and track consumption daily.

### Back-Loading Testing to Sprint End

Leaving all testing for the last two days rushes coverage and surfaces bugs too late to fix. Start testing as features become available; continuous testing beats batch testing at sprint end.

### Test Plan as Compliance Artifact

A 30-page plan filed and forgotten helps nobody. The plan should be one page for a sprint, actively tracked, and updated daily. If the plan is not changing, nobody is using it.

### Estimating Without Historical Data

Effort estimates pulled from thin air are unreliable. Track actual time spent — broken out by test type — and use that data for future estimates. After 2-3 sprints, estimates become reliable.

### Ignoring Environment and Data Setup

Environment setup, test data creation, and mock configuration can consume 20-40% of testing effort. Include the "Setup & test data" row from Step 3 in the estimate or the plan will always run over.

### Single-Person Coverage on Critical Path

A single tester covering all critical-path work is a failure point. Ensure at least two people can cover critical-path testing.

---

## Verification

Open the produced plan and confirm: every in-scope unit appears in the Scope table (sprint ticket IDs; in bct, the scoped UCs and their anchor `REQ-*`); the coverage matrix has zero unexplained GAP rows (each GAP carries an accept/defer note) and no scenario asserts behavior absent from `SPEC.md` — those are `Blocked (define:#NNN)`; every matrix row carries exactly one status, and scenarios sharing a pending decision share their status; allocated capacity sums to at most 80% with a named buffer line, and a plan below 70% is valid only when marked `scope-limited`; risk scores are either `risk-based-testing` output or explicitly marked `provisional`; and the entry/exit criteria checklists are filled, not placeholder. Then re-run Core Principle 7's arithmetic closure **mechanically** — every total equals the sum of its rows, `Σ(work + own buffer) ≤ Σ(available)` per person and overall, and one utilization formula everywhere — via a recompute (spreadsheet formula or `awk` over the pipe tables), not the author re-adding their own numbers by eye. If any of these fails, the plan is not done.

## Done When

- [ ] A sprint or release test plan document exists (1-page sprint template or release template) with scope table, coverage summary, effort budget, and entry/exit criteria all filled in — no placeholders
- [ ] Every in-scope feature is decomposed into specific testable scenarios with pass/fail criteria, covering happy path, validation, error, edge, and concurrency categories
- [ ] A requirements-to-test coverage matrix exists with no unexplained GAP entries (every GAP has an accept-risk or defer note); scenarios without normative text carry `Blocked (define:#NNN)`, never `Planned`; one status per row; sibling scenarios of the same pending decision share their status
- [ ] Each scenario is estimated and plotted on the risk x effort matrix, with deferred items explicitly listed; scores without a risk matrix are marked `provisional`
- [ ] Allocated capacity is at most 80% with a 20-30% buffer explicitly reserved as a named line; plans below 70% are marked `scope-limited` with the narrow scope justified
- [ ] Arithmetic closure (Core Principle 7) recomputed mechanically, not by eye: totals equal the sums of their rows, `Σ(work + own buffer) ≤ Σ(available)`, one utilization formula plan-wide, Step 5 allocation closes the Step 3 budget
- [ ] Test data requirements, environment details, and resource allocation are documented in the plan

## Reference Files (in `references/`)

- **workflow-templates.md** — Fill-in scaffolds for the six workflow steps: decomposition template + example, coverage matrix, sprint estimation worksheet, risk×effort matrix grid, allocation table, and 2-week schedule.
- **plan-documents.md** — Full copy-paste documents: 1-page sprint test plan, release test plan, feature coverage matrix, and estimation worksheet.
- **tracking-formats.md** — Daily test status format and sprint retrospective inputs format (with per-test-type variance).

## Related Skills

In this suite:

- **risk-based-testing** -- Deep methodology for risk assessment that feeds into the prioritization matrix in Step 4.
- **release-readiness** -- The go/no-go decision that the release test plan's exit criteria feed into; this skill builds the plan, that one makes the ship call.
- **qa-project-context** -- The project context file that provides baseline answers to discovery questions.

Optional upstream (not installed):

- **test-strategy** -- The broader QA strategy that test plans execute against; strategy defines the approach, plans implement it per sprint.
- **qa-metrics** -- Metrics like defect escape rate and estimation accuracy that improve future test plans.
- **exploratory-testing** -- Structured exploratory sessions referenced in the manual testing sections of the plan.
