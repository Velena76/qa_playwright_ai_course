# Workflow Step Templates

Copy-paste scaffolds for each workflow step in `SKILL.md`. The decision prose (when and why to use each) lives in `SKILL.md`; this file holds the fill-in-the-blank artifacts.

## Step 1: Feature Decomposition

**Decomposition template:**

```
Feature: [Feature Name]
Source: [User story / PRD / Ticket ID]

Testable Scenarios:
  1. [User action] → [Expected outcome]
  2. [User action with edge case input] → [Expected outcome]
  3. [Error condition] → [Expected error handling]
  4. [Integration point] → [Expected behavior across boundary]
  5. [Performance expectation] → [Response time / throughput target]
```

**Example -- User profile edit:**

```
Feature: User Profile Edit
Source: PROJ-1234

Testable Scenarios:
  1. User updates display name → Name appears updated across all pages
  2. User updates email → Verification email sent, old email works until verified
  3. User uploads avatar > 5MB → Error message shown, upload rejected
  4. User uploads avatar in unsupported format → Error message with supported formats listed
  5. User clears required field and saves → Validation error, field highlighted
  6. Two users edit same profile simultaneously → Last write wins, no data corruption
  7. Profile edit with slow connection → Loading state shown, no duplicate submissions
```

## Step 2: Coverage Mapping

**Coverage matrix template:**

```
| Req ID  | Requirement Description            | Test Type | Test ID(s)     | Status  |
| ------- | ---------------------------------- | --------- | -------------- | ------- |
| REQ-101 | User can update display name       | Automated | TC-201, TC-202 | Covered |
| REQ-102 | Email change requires verification | Automated | TC-210         | Covered |
| REQ-103 | Avatar upload size limit 5MB       | Manual    | TC-215         | Planned |
| REQ-104 | Profile changes audit logged       | None      | --             | GAP     |
```

## Step 3: Effort Estimation

**Sprint estimation worksheet:** fill rows first; every total is the Σ of the rows above it, written last — never estimated independently. Buffers are named lines excluded from the planned-work subtotal; utilization is the plan's single formula (Core Principle 7): planned work ÷ available.

```
Sprint Test Plan Estimation:

New automated tests to write:
  Unit:        ___ tests × 0.5 hrs = ___ hrs
  Integration: ___ tests × 1.0 hrs = ___ hrs
  E2E:         ___ tests × 2.0 hrs = ___ hrs

Manual testing:
  Test cases to execute:  ___ × 0.25 hrs    = ___ hrs
  Exploratory sessions:   ___ × 1.5 hrs     = ___ hrs
  Accessibility reviews:  ___ × 0.5-1 hr    = ___ hrs

Setup & test data:        ___ × 0.5-2 hrs   = ___ hrs   (per feature — do not omit)

PLANNED WORK SUBTOTAL:            ___ hrs  (Σ of all rows above — buffers excluded)

Named buffer lines (each reserves part of the window, never re-spent on planned work):
  Bug verification:               ___ hrs
  Re-test after fixes:            ___ hrs
  BUFFER SUBTOTAL:                ___ hrs  (Σ of the two above; target 20-30% of available)

TOTAL CONSUMED:                   ___ hrs  (planned + buffer ≤ available)
Available tester hours this sprint: ___ hrs  (state the derivation if not 2 × 40h-style nominal)
Capacity utilization:              ___%   (= planned ÷ available — the plan's ONLY
                                          utilization figure; ceiling 70-80%; below 70%
                                          valid only when marked scope-limited)
```

## Step 4: Prioritization Matrix (Risk x Effort)

```
                    EFFORT
                    Low             Medium          High
                   (< 1 hr)        (1-4 hrs)       (> 4 hrs)
                 +---------------+---------------+---------------+
  High           | DO FIRST      | DO SECOND     | DO THIRD      |
  (CRIT/HIGH     | Quick wins    | Core coverage | Invest if     |
   risk score)   | on critical   | for critical  | time allows   |
                 | features      | features      |               |
R                +---------------+---------------+---------------+
I Medium         | DO SECOND     | DO THIRD      | DEFER         |
S (MED risk      | Quick wins    | If capacity   | Move to next  |
K score)         | on moderate   | allows        | sprint        |
                 | features      |               |               |
                 +---------------+---------------+---------------+
  Low            | DO IF TIME    | DEFER         | SKIP          |
  (LOW risk      | Minimal       | Not worth     | Automate      |
   score)        | effort, why   | the effort    | later or      |
                 | not           | this sprint   | never         |
                 +---------------+---------------+---------------+
```

## Step 5: Resource Allocation

**Allocation table:** every derived cell must equal what its own row computes — `Σ = Work + Buffer`, `Σ ≤ Available`, `Utilization = Work ÷ Available` (the single plan-wide formula; buffers excluded, Core Principle 7). Write the Work/Buffer/Σ numbers first and let Utilization fall out of them; a hand-written percentage that no cell produces is a guess. Σ Work across all testers must equal the Step 3 PLANNED WORK SUBTOTAL (allocation closes the budget). If a person's Available exceeds the sprint's nominal window, state why in a footnote to the row.

```
| Tester | Available | Assigned Work                  | Work | Own Buffer | Σ (W+B) | Utilization |
| ------ | --------- | ------------------------------ | ---- | ---------- | ------- | ----------- |
| Alice  | 20        | E2E: checkout flow (8h)        | 16   | 4          | 20 ≤ 20 | 80%         |
|        |           | Exploratory: payment (4h)      |      | (named)    |         |             |
|        |           | Bug verification buffer (4h)   |      |            |         |             |
| Bob    | 16        | Unit: discount calc (4h)       | 12   | 3          | 15 ≤ 16 | 75%         |
|        |           | Integration: payment API (6h)  |      | (named)    |         |             |
| Carol  | 16        | Manual: accessibility (4h)     | 12   | 3          | 15 ≤ 16 | 75%         |
|        |           | Exploratory: profile edit (4h) |      | (named)    |         |             |
```

## Step 6: Schedule with Buffers

**Schedule template (2-week sprint):**

```
Week 1:
  Day 1-2: Test plan finalized, test data prepared, environments verified
  Day 3-4: Automated tests written for features delivered early
  Day 5:   First round of manual/exploratory testing on available features

Week 2:
  Day 1-2: Remaining automated tests written, first round regression
  Day 3:   Full regression run, bug verification
  Day 4:   Re-test fixes, exploratory testing on integrated features
  Day 5:   Final regression, sign-off, release readiness assessment

Buffer allocation:
  20% of total hours reserved for unplanned work (bugs, re-tests, blockers)
  Bug triage happens daily at standup -- do not wait until Day 5
```
