# Tool API Reference — TestRail, Xray, Zephyr Scale, Qase (self-hosted editions)

This suite runs on your own infrastructure, so the reference targets the **self-hosted
deployment of each tool**: TestRail On-Prem, Xray on Jira Server/Data Center, Zephyr Scale
on Jira Server/Data Center, and Qase Self-Hosted. All four ship these editions; none of
the calls below needs a cloud SaaS tenant.

The tools look alike but their APIs are genuinely different. The most common agent
failure is cross-wiring them: TestRail's `custom_steps_separated` on a Qase body, Qase's
`Token` header on Zephyr, the Cloud-only GraphQL/JWT paths against a Server/DC instance,
Xray's form-urlencoded `createTest` sent as JSON. Copy from the correct tool's section
below, and confirm the base path against the REST docs of your instance's version —
Server/DC paths are version-pinned in a way SaaS URLs are not.

| Tool (self-hosted edition)     | Base URL                             | Auth scheme                        | Create-case endpoint                                | Step field                                  |
| ------------------------------ | ------------------------------------ | ---------------------------------- | --------------------------------------------------- | ------------------------------------------- |
| TestRail On-Prem               | `{testrail-host}/index.php?/api/v2`  | Basic auth `email:api_key`         | `add_case/{section_id}`                             | `custom_steps_separated` (array)            |
| Xray on Jira Server/DC         | `{jira-host}/rest/raven/1.0/api/1.0` | HTTP Basic or Jira PAT             | `createTest` (form-urlencoded: `info` + `steps`)    | `steps[]` `{step, expectation}`             |
| Zephyr Scale on Jira Server/DC | `{jira-host}/rest-at-micro/2.0`      | HTTP Basic or Jira PAT             | `POST /testcases` then `/testcases/{key}/teststeps` | separate `teststeps` call                   |
| Qase Self-Hosted               | `{qase-host}/v1`                     | Header `Token: <key>` (NOT Bearer) | `POST /case/{CODE}/bulk`                            | `steps[]` `{action, expected_result, data}` |

---

## TestRail On-Prem — `add_case` with separated steps

Endpoint is `add_case/{section_id}` — the case attaches to a **section**, not a suite directly.
Do NOT confuse `add_case` (a test case in the repository) with `add_test` (a test instance
inside a run). Separated steps require the `custom_steps_separated` custom field — an array
of `{content, expected}` objects. The plain `custom_steps` field is a single text blob and
will NOT give you per-step expected results.

Auth is HTTP Basic with `email:api_key` (or `email:password`), not a bearer token — identical
on On-Prem and SaaS instances.

```bash
curl -u "qa@example.com:YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -X POST "https://testrail.internal/index.php?/api/v2/add_case/432" \
  -d '{
    "title": "Checkout — expired discount code shows an error",
    "template_id": 2,
    "type_id": 1,
    "priority_id": 3,
    "custom_preconds": "User has items in cart and is on the checkout page. Discount code EXPIRED10 has a past end date.",
    "custom_steps_separated": [
      { "content": "Enter EXPIRED10 in the discount code field and click Apply.",
        "expected": "An inline error reads \"This code has expired.\" The order total is unchanged." },
      { "content": "Confirm the Apply button is re-enabled.",
        "expected": "The Apply button is enabled; no discount line item is added." }
    ]
  }'
```

For bulk, loop one `add_case/{section_id}` call per case (TestRail has no native batch
create-case endpoint). Generate one case per acceptance rule, not one giant case.

`template_id: 2` is the built-in "Test Case (Steps)" template on most instances — confirm
the id via `get_templates/{project_id}` because it varies per project.

---

## Xray on Jira Server/DC — Basic-auth REST `createTest`

On a self-hosted Jira, Xray's API is the **Server/DC REST API** at
`{jira-host}/rest/raven/1.0/api/1.0`. This is the path the Cloud docs call out as
"Server-only" — on this deployment it is the correct one, and the Cloud GraphQL API
(`/api/v2/graphql`) does **not** exist on Server/DC.

Auth is HTTP Basic with a Jira account (or a Jira Personal Access Token on Jira 8.14+).
Do NOT use the Cloud `/authenticate` client_id/client_secret two-step flow — that is a
Cloud-only mechanism.

`createTest` takes **form-urlencoded** body parts: `info` (JSON string) and `steps` (JSON
array string). Sending them as a single JSON document is a classic 400.

```bash
curl -u "qa@example.com:YOUR_JIRA_PAT" \
  -X POST "https://jira.internal/rest/raven/1.0/api/1.0/createTest" \
  --data-urlencode 'info={
    "project": { "key": "WEB" },
    "summary": "Login — wrong password shows an error and increments the attempt counter",
    "description": "Covers AC: after 5 wrong-password attempts the account locks for 15 minutes.",
    "issuetype": { "name": "Test" },
    "labels": ["smoke", "web"]
  }' \
  --data-urlencode 'steps=[
    { "step": "Submit the login form with a valid email and wrong password.",
      "expectation": "An error \"Invalid credentials\" is shown; attempt counter increments by 1." },
    { "step": "Repeat the wrong-password submit until 5 failed attempts.",
      "expectation": "On the 5th failure the account is locked; message reads \"Account locked for 15 minutes.\"" }
  ]'
```

The response returns the created Test issue (key, self link). For traceability, add a
`"tests"` issue link from this Test to the Story's issue key (see
`import-and-traceability.md`).

### Importing a Gherkin scenario

Do not paste Gherkin into a Generic test's description — Xray leaves it unparsed. On
Server/DC, import the `.feature` file through the feature importer so scenarios become
tests of the **Cucumber Test** type:

```bash
curl -u "qa@example.com:YOUR_JIRA_PAT" \
  -X POST "https://jira.internal/rest/raven/1.0/api/1.0/import/feature" \
  -F "file=@checkout-discount.feature"
```

For 12 cases, loop `createTest` calls (or one `import/feature` batch per file). Keep the
one-case-per-business-rule split in the Gherkin itself: one `Scenario` per rule.

---

## Zephyr Scale on Jira Server/DC — create case, then add steps separately

Correct base is `https://jira.internal/rest-at-micro/2.0` with **HTTP Basic or a Jira PAT**
(the Cloud edition's JWT-from-settings auth does not apply to Server/DC). Common failures:
emitting the Cloud host `api.zephyrscale.smartbear.com`, using the Cloud JWT Bearer,
leaking Qase's `Token` header, or trying to embed steps as a single text blob in the
create-case body. Test steps are a **separate call**: `POST /testcases/{caseKey}/teststeps`.

### Step 1 — create the test case (no steps in this body)

```bash
curl -u "qa@example.com:YOUR_JIRA_PAT" -H "Content-Type: application/json" \
  -X POST "https://jira.internal/rest-at-micro/2.0/testcases" \
  -d '{
    "projectKey": "WEB",
    "name": "Smoke — user can log in with valid credentials",
    "folderId": 1180,
    "priorityName": "High",
    "statusName": "Approved",
    "objective": "Verify a registered user reaches the dashboard after a valid login."
  }'
```

The response returns the new test case `key` (e.g. `WEB-T42`). Use it in step 2.
`folderId` is numeric — resolve the "Smoke" folder via `GET /folders?projectKey=WEB&folderType=TEST_CASE`.

### Step 2 — add named steps with `mode: APPEND` and `inline` items

```bash
curl -u "qa@example.com:YOUR_JIRA_PAT" -H "Content-Type: application/json" \
  -X POST "https://jira.internal/rest-at-micro/2.0/testcases/WEB-T42/teststeps" \
  -d '{
    "mode": "APPEND",
    "items": [
      { "inline": {
          "description": "Open /login and submit valid email + password.",
          "testData": "user: smoke@example.com / Passw0rd!",
          "expectedResult": "The dashboard loads and the user menu shows the account name." } }
    ]
  }'
```

Each step is an `inline` object with `description`, `expectedResult`, and optional `testData`.
(`testCaseKey` is an alternative to `inline` for reusing a shared test case as a step.)

---

## Qase Self-Hosted — bulk create with the `Token` header

Auth header is `Token: <api_key>` — NOT `Authorization: Bearer`. Reaching for Bearer is the
single most common Qase mistake, on any deployment. The self-hosted instance serves the
same API shape as the hosted docs, with `{qase-host}` as the base. Use the bulk endpoint
`POST /case/{PROJECT_CODE}/bulk` with a `cases` array instead of N single `POST /case/{CODE}`
calls. Steps are structured objects with `action`, `expected_result`, and `data` (input data).

```bash
curl -H "Token: YOUR_API_KEY" -H "Content-Type: application/json" \
  -X POST "https://qase.internal/v1/case/CHK/bulk" \
  -d '{
    "cases": [
      { "title": "Checkout — valid discount code reduces total",
        "suite_id": 17,
        "preconditions": "Cart subtotal is $100. Code SAVE10 is active.",
        "steps": [
          { "action": "Apply code SAVE10 at checkout.",
            "expected_result": "Total drops to $90 and a discount line item appears.",
            "data": "SAVE10" } ] },
      { "title": "Checkout — expired discount code is rejected",
        "suite_id": 17,
        "steps": [
          { "action": "Apply code EXPIRED10 at checkout.",
            "expected_result": "Inline error \"This code has expired.\"; total unchanged.",
            "data": "EXPIRED10" } ] },
      { "title": "Checkout — already-used single-use code is rejected",
        "suite_id": 17,
        "steps": [
          { "action": "Apply single-use code USED10 a second time.",
            "expected_result": "Inline error \"This code has already been used.\"; total unchanged.",
            "data": "USED10" } ] }
    ]
  }'
```

`CHK` is the project code (the short code in the project URL), `suite_id` is the numeric
parent suite. One case per business rule.
