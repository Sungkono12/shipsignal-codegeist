# ShipSignal — can we ship this? Answered in plain language.

**Codegeist 2026 entry** · Category: **Apps for Software Teams** ·
Atlassian Forge · Jira · [Devpost listing](https://codegeist2026.devpost.com/)

Jira knows everything about a ticket — owner, blockers, due date, subtasks,
staleness — but nobody reads ten fields before standup. ShipSignal turns that
connected context into one verdict on the issue itself:

> **42/100 — Not ready.** Blocked by DEMO-9, no assignee, overdue.
> Do this next: 1. Unblock DEMO-9 first. 2. Assign an owner.
> 3. Renegotiate the date.

## What it does

- **Issue panel** (`jira:issuePanel`): readiness score 0–100, verdict band
  (Ready to ship / Shippable, with risk / Not ready / Do not commit /
  Shipped), the top-3 next actions, the single biggest risk and strength,
  a **confidence** rating for how much context was actually visible, and
  every signal with its point value — fully explainable, no black box.
- **Project page** (`jira:projectPage`): a one-line headline for leads,
  average readiness of open work, verdict-band counts, ready share, the
  five tickets that need attention first, and the most common risks across
  the project.
- **Signals** read from real Jira context: assignee, open blockers (issue
  links), subtask completion, due-date pressure, staleness, description
  depth, discussion, estimate, priority, labels/components.
- **Deterministic, zero-cost, read-only**: no LLM calls, no external APIs,
  scopes `read:jira-work` + `read:jira-user` only. Same ticket, same
  verdict, every time — and a high score on thin data is labelled
  low-confidence instead of being presented as certainty.

## How it meets the Codegeist requirement

Built entirely on Atlassian's **Forge** platform, integrating **Jira**:
two Forge UI Kit modules backed by resolver functions that fetch live issue
and project context as the viewing user via the Jira REST API. It uses
exactly the "connected context" the challenge describes — work, people,
blockers and decisions already on the ticket — compressed into a decision:
ship, fix first, or do not commit.

## Try it

- Installation link for judges: _added at submission (Forge sharing link)_
- Demo video (public YouTube, <5 min): _added at submission_
- Submission pack: [SUBMISSION.md](SUBMISSION.md) ·
  Demo script + seed plan: [DEMO-SCRIPT.md](DEMO-SCRIPT.md)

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

CI alternative: `.github/workflows/forge-deploy.yml` runs
whoami → register → lint → deploy → install using a `FORGE_API_TOKEN`
repo secret (see [DEPLOY-OPTIONS.md](DEPLOY-OPTIONS.md)).

## Structure

- `src/lib/score.js` — pure scoring engine (normalize, score, project rollup)
- `src/resolvers/index.js` — Forge resolvers fetching Jira context as the user
- `src/frontend/` — UI Kit issue panel + project page
- `test/score.test.mjs` — unit tests, run with plain Node

Built new during the Codegeist window (Dec 2026) with AI coding tools.
