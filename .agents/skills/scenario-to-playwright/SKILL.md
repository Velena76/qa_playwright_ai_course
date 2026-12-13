---
name: scenario-to-playwright
description: >-
  Translate scenario specifications into native Playwright TypeScript tests
  (*.spec.ts) — one test() per scenario, test.step() per Gherkin step, no BDD
  runtime. Default scenario format: the .feature (Gherkin-keyword) concept; when
  the repo keeps scenarios as use-case documents, compile them to .feature
  first. Use when: "convert scenarios to Playwright," "feature file to test,"
  "use-case to test," ".feature to spec," "translate scenario."
  Not for: authoring manual test cases (use test-case-management), debugging
  flaky tests (use test-reliability), repairing selectors (use test-reliability).
license: MIT
version: "2.1"
triggers:
  - "convert scenarios to Playwright"
  - "feature file to test"
  - "use-case to test"
  - ".feature to spec"
  - "translate scenario"
metadata:
  author: local
  version: "2.1"
  category: automation
  stack: playwright-typescript
  source: local
---

# Scenario Specification to Native Playwright Translator

## Core Philosophy

- **No BDD runtime.** Gherkin keywords are a *description language*, never an
  execution framework: no Cucumber, no `playwright-bdd`, no step-definitions.
  Everything compiles to native Playwright TypeScript.
- **Strict keywords, free text.** Keywords (`Feature`, `Scenario`, `Given`,
  `When`, `Then`, `And`, `Rule`, `Background`, `Scenario Outline`, `Examples`)
  are English. Descriptions and values may be in any natural language the
  project uses. Reject `# language:` dialect directives — keywords stay English.
- **This skill is the translator, not a Playwright textbook.** Test-code style
  (locators, assertions, Page Objects, isolation, anti-patterns) is owned by
  `playwright-automation` and enforced in CI by `eslint-plugin-playwright`.
  Here live only the rules whose verification point is the translation itself.

## Input Discovery

Decide the scenario source in this order — announce the choice before generating:

1. **Explicit format from the caller** (`.feature` path, inline Gherkin,
   markdown scenarios, table) → honor it.
2. **Scenario document with a canonical `## Scenarios` Gherkin section**
   (bct: `use-cases/uc-NN-*.md`) → **extraction mode** (see below). Gate: the
   document must be review-approved (`agreed`); a `draft` is never a source.
3. **Plain `.feature` files** in the repo → direct translation.
4. **Scenario document without `## Scenarios`** → prefer authoring the section
   with the owner (the document becomes canonical); only if declined, use the
   transcription fallback and propose upstreaming the result.
5. **Nothing found** → stop and ask. Never invent scenarios.

## Project Profile

Resolve each knob by the listed discovery order; echo the effective config
before generating. Two sources disagreeing (context file vs existing specs) is a
fail-loud: ask, never silently pick.

| Knob                                | Discovery order                                                                             | Default                                                                                      |
| ----------------------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Test output dir & naming            | `.agents/qa-project-context.md` Test Directory → `testDir` in `playwright.config.ts`        | `<testDir>/<dir>/<name>.spec.ts`, line 1 `// Source: <scenario path>`                        |
| Scenario source dir                 | context / caller path                                                                       | bct: `use-cases/` via `## Scenarios` extraction; optional materialized view: `qa/scenarios/` |
| Fixture import                      | context / 1–2 existing `*.spec.ts`                                                          | `@playwright/test`                                                                           |
| Traceability marker `// REQ-XXX-NN` | repo convention (`AGENTS.md`/`CONTRIBUTING` cites `REQ-*`) or `@REQ-*` tags in the scenario | off (on when detected; bct forces on)                                                        |
| Text language                       | language of existing scenarios                                                              | any; keywords English                                                                        |
| Locator style & test-code style     | —                                                                                           | delegated: `playwright-automation`                                                           |

## Extraction Mode (scenario documents with a canonical `## Scenarios`)

When the source document carries a canonical `## Scenarios` fenced `gherkin`
block (bct: use-cases), the skill **extracts** instead of transcribing — the
Gherkin there is written and reviewed by a human, so there is nothing to guess:

- **Gate:** extract only from documents whose registry status is review-approved
  (bct: `agreed`). Never extract a `draft`/`planned` document — ask to review it
  first.
- **Trigger:** run when a card asks for proof (a `feat` adding proving tests, a
  `qa2` closing a coverage gap) — pull-only, never a background sync; scenario
  documents are informative and may lag.
- **1:1 identity:** one document → one `.feature` view → one `*.spec.ts`
  (`<id>-<slug>` chain). Split only on measured pressure (>~15 scenarios or
  >~250 lines; a browser-less API-only run profile; a different CI cadence),
  keeping the id prefix with a suffix (`...api.feature` ↔ `...api.spec.ts`).
- The extracted text is canonical: edit the document, re-extract. A
  hand-edited materialized `.feature` is a finding, not a feature.
- `@REQ-XXX-NN` tags become **both** the `// REQ-XXX-NN` marker above `test()`
  and a Playwright tag on it, so one requirement closes with
  `npx playwright test --grep @REQ-XXX-NN`.
- Context tags that only make sense in the docs repository (`@screen:<path>` and
  friends) stay in the view but are **stripped at emit** when the target repo
  must not carry private paths; they never become assertions.

## UC → .feature Transcription (fallback — document has no `## Scenarios`)

The mechanical mapping below may transcribe a scenario document into a
reviewable `.feature`. After review, propose upstreaming the result into the
document's `## Scenarios` section, so the next regeneration is pure extraction:

| Use-case section                                 | .feature construct                                                                                                    |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Title + goal                                     | `Feature:` + header comment `// Source: <uc path>`                                                                    |
| Preconditions                                    | `Background:` Given rows                                                                                              |
| Main flow (`Actor does` / `System reacts` table) | alternating `When` / `Then`, row order preserved                                                                      |
| `UI surface` path                                | `@screen:<path>` tag on the Scenario (locator context, never an assertion)                                            |
| Variants & exceptions                            | one `Scenario:` per branch, titled with its fork step; `Scenario Outline` when the branch is data-parameterized       |
| Postconditions                                   | trailing `Then` read-back block                                                                                       |
| Data the UI needs                                | expected values for `Then` steps — **only values literally present in the UC**; anything absent → UNKNOWN ORACLE stub |
| Implied API operations                           | `Given` setup candidates — informational, never asserted                                                              |
| Traceability (`REQ-*` list)                      | `@REQ-XXX-NN` tags                                                                                                    |
| Open questions                                   | never compiled — scenario gets a stub `// OPEN QUESTION: <one line>`                                                  |

Guardrails: use-case documents are **analysis, not requirements** — behavior the
UC implies but the normative spec lacks must not become an assertion (it becomes
a stub + escalation note). References stay one-way: generated code points at
`REQ-*`, nothing points back into the UC file.

## Translation Guidance

Defaults, not dictates. Any deviation is allowed **only** with a grep-able
`// DEVIATION: <one-line rationale>` comment, so regeneration diffs stay stable.

- `Feature`/`Rule` → `test.describe()` (nest or prefix — pick one style per file).
- `Scenario` → exactly one `test()`; never merge scenarios, never drop steps.
- `Background` → stateful setup via a fixture (steps inside, teardown after
  `use()`); purely navigational Background → inline at the top of `test()`.
  Prefer `beforeEach` only as a documented DEVIATION.
- `Scenario Outline` → typed data array (`type ExampleRow = {...}`), unique
  titles (`"<title> [#<n>]"`), values interpolated into step titles.
- Tables / doc strings → typed arrays / records / template literals.
- Merge `@tags` from Feature/Rule/Scenario/Examples onto the `test()`.
- `Given`: per-test isolated data via factories/sequences (see
  `test-data-management`); set state through the API unless the flow itself
  tests the UI path; `crypto.randomUUID()` only for ephemeral keys never
  asserted on. Teardown mandatory (fixture or `try/finally`).
- `When`/`Then`: style per `playwright-automation` — semantic locators,
  web-first auto-retrying assertions, read-back after mutations, Page Object
  only at its reuse threshold, `expect()` stays in `*.spec.ts`.

## Hard Invariants

1. **Step parity:** every scenario step maps to exactly one
   `await test.step('<verbatim step>')` — reports mirror the source line-for-line.
2. **No hallucinated oracles:** an ambiguous expectation (e.g. `Then всё
   работает`) never gets a guessed selector or value:
   ```typescript
   test('Scenario title', async () => {
     test.fixme(true, 'UNKNOWN ORACLE: <verbatim step>');
   });
   ```
3. **Safe regeneration:** `<source-dir>/<name>.feature` → `<testDir>/<name>.spec.ts`
   with `// Source:` on line 1; if the spec exists, present a unified diff
   instead of overwriting; scenarios deleted at the source are reported
   `[ORPHANED]`, never silently dropped.
4. **No BDD runtime** anywhere in the emitted project.

## Verification

Run mechanically, smallest first; print all of it:

```bash
npx playwright test <generated>.spec.ts --list            # parses & is discovered
npx tsc --noEmit                                          # types compile
grep -nE 'waitForTimeout|test\.only|test\.skip\(|page\.pause|page\.locator\(|xpath=' <generated>.spec.ts
#   → must print NOTHING (style ban list delegated to playwright-automation / eslint-plugin-playwright)
```

- **Parity:** `Count(scenario steps incl. Background) === Count(await test.step(`,
  printed per test: `Parity: 4/4`.
- **Stub & deviation ledger:** print `UNKNOWN ORACLE`, `OPEN QUESTION` and
  `DEVIATION` counts with the offending lines — reported, never swallowed.
- **Marker coverage (when markers on):** every `@REQ-*` tag appears as
  `// REQ-XXX-NN` above its `test()`.

**Done When:** every scenario is one `test()` or a reported stub, `// Source:`
present, parity verified, ledger printed, teardown deterministic.

## Related Skills

In this suite:

- **playwright-automation** — owns test-code style, locators, fixtures, POM,
  CI; the single source of truth this skill defers to.
- **test-data-management** — factories/sequences for `Given` data.
- **api-testing** — API-side state setup and read-back.
- **test-case-management** — authoring manual cases stays there; only graduated
  cases arrive here as scenarios.
- **test-reliability** — downstream triage when generated tests flake.
- **ai-qa-review** — self-review the emitted code against its smell catalog.

## Workspace Bindings (bct)

- Normative source: `SPEC.md` (`REQ-*` ids) and `@tomheten/bct/src/contracts/`.
- QA artifacts go to `qa/test-plans/`, `qa/regression/`, `qa/reports/` (informative).
- Requirement closure = merged `qa2` card (PROCESS.md); `qa1` verifies one subtask.
- Every automated test carries `// REQ-XXX-NN` (AGENTS.md).
- UI target: Vuetify 4 + Vue (Vite Plus); E2E locators: `getByRole` first,
  `data-testid` fallback only where ARIA is unusable; `waitForTimeout` is forbidden.
- Test data via `test-data-management` factories; state setup through Hono API from
  `src/contracts/`, never through the UI.
- Scenario source: the canonical `## Scenarios` section of
  `use-cases/uc-NN-*.md` (`use-cases/_use-cases-process.md` §4–§5; registry §6).
  Extract only from `agreed` UCs; the trigger is the `feat`/`qa2` card that
  needs proof — never a sync. `qa/scenarios/*.feature` is an optional
  disposable materialized view (docs repo); the emitted `*.spec.ts` lives in
  `@tomheten/bct/` — the card lists `MR docs:` + `MR code:`. `@screen:` tags
  are stripped at emit: mockup paths stay private.
- UCs are informative (`_use-cases-process.md` §2): never turn an implied
  behavior into an assertion — it becomes a stub and an escalation to
  `## Open questions` / a `define:` task. Narrative may be Russian; keywords and
  identifiers stay English. `// REQ-XXX-NN` markers are mandatory here.
