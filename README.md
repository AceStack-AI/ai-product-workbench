# AI Product Workbench

A synthetic customer-support workbench for AceStack AI Repository Interview. An offline model drafts handoffs. The web client shows the draft, requests explicit confirmation, and records the operation in a local append-only event log. A separate release report summarizes a fixed observation set.

## Run

Requires Node.js 22 or later and Git. No account, model key or external service is needed to run the workbench.

```sh
npm ci
npm start
npm test
```

Open http://127.0.0.1:4193. Run `node --test test/smoke.test.mjs` for the unaffected product behavior. The selected challenge starts with one intentional failure in `test/public.test.mjs`.

## Read the system

| Layer | Files | Responsibility |
| --- | --- | --- |
| Browser | `src/web/index.html`, `client.mjs`, `rollout-view.mjs` | Draft, confirmation, recovery feedback and release report |
| HTTP | `src/web/router.mjs`, `http.mjs` | JSON boundary and routes |
| Application | `src/app/` | Synthetic model, handoff service and release reporting |
| Domain | `src/domain/` | Operation identity, cohort metrics and release checks |
| Persistence | `src/storage/event-log.mjs` | Local JSON-lines event log written to `.workbench/` |
| Fixtures | `fixtures/` | Synthetic release evidence and threshold policy |

Start from the exact pin offered by [AceStack AI](https://acestack.ai/repository-interview). Keep the public contract intact, make a small testable change, and add a regression check. The fixture has no customer data or shared infrastructure.
## Challenge · Block a rollout when cohort evidence fails

Support wants to enable the next model revision. The fixed report meets the overall target while the accessibility cohort fails. The release view recommends approval.

Apply the configured quality, latency, cost and sample-size policy to the aggregate and to every required cohort. Failures, including missing evidence and failed fallback outcomes, must appear under the cohort that needs attention. Exact threshold values are allowed. Do not let available fallback responses hide an unsuccessful handoff or modify the existing human handoff flow. Add a regression test and distinguish the evidence that blocks release from evidence that only describes the cohort.
