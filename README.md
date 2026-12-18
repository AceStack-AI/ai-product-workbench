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
## Challenge · Recover a confirmed handoff after a lost response

The support workbench creates an operation when it previews a handoff. If the confirmation reply is lost, agents can retry from the open preview. The retry sometimes remains pending forever. Two agents using the same queue can also interfere with each other's drafts.

Use the explicit approval of the displayed summary. Persist at most one handoff per operation and return the original receipt when the same confirmation is retried. A second operation in the same queue must have its own receipt. A modified payload or cancelled draft must never record a handoff. Report pending or unknown status honestly in the browser, keeping the same operation available for recovery.

Change the existing browser and service paths. Keep the existing draft, cancel and status routes. Add a regression test and explain how your solution handles the case where the first response is lost after the write.
