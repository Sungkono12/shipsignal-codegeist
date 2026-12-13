# ShipSignal — can we ship this? Answered in plain language.

**Codegeist 2026 entry** (Apps for Software Teams) · Atlassian Forge · Jira

Jira knows everything about a ticket — owner, blockers, due date, subtasks,
staleness — but nobody reads ten fields before standup. ShipSignal turns that
connected context into one verdict on the issue itself:

> **42/100 — Not ready.** Blocked by DEMO-9, no assignee, overdue.
> Do this next: 1. Unblock DEMO-9 first. 2. Assign an owner. 3. Renegotiate the date.

## What it does

- **Issue panel** (`jira:issuePanel`): readiness score 0–100, verdict band
  (Ready to ship / Shippable, with risk / Not ready / Do not commit), the
  top-3 next actions, and every signal with its point value — fully explainable.
- **Project page** (`jira:projectPage`): average readiness of open work,
  band counts, and the five tickets that need attention first.
- **Deterministic, zero-cost**: no LLM calls, no external APIs. Rules over
  real Jira context (assignee, blockers, subtask ratio, due date, staleness,
  description depth, estimate, labels). Same ticket, same verdict, every time.

## How it meets the Codegeist requirement

Built on Atlassian Forge (UI Kit + resolver functions), integrating Jira via
the REST API (`read:jira-work`, `read:jira-user` scopes only — read-only).
It uses exactly the "connected context" the challenge describes: goals,
work, people and decisions already on the ticket, surfaced as a decision.

## Run / deploy

Prereqs: Node 22+/24, Forge CLI (`npm i -g @forge/cli`), free Atlassian
developer account + cloud developer site.

```bash
npm install
npm test                 # scoring engine unit tests (no Forge needed)
forge login              # Atlassian developer account
forge register           # writes the real app id into manifest.yml
forge deploy
forge install            # pick the Jira developer site
forge tunnel             # optional: live local dev
```

## Structure

- `src/lib/score.js` — pure scoring engine (normalize, score, project rollup)
- `src/resolvers/index.js` — Forge resolvers fetching Jira context as the user
- `src/frontend/` — UI Kit issue panel + project page
- `test/score.test.mjs` — unit tests, run with plain Node

Built new during the Codegeist window (Dec 2026) with AI coding tools.
