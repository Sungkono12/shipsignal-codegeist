# ShipSignal — demo video script + Jira seed plan

Codegeist requires a **public YouTube video under 5 minutes**. Target
**≈3:30** so there is margin. English narration (judges), screen = the dev
site https://shipsignal-codegeist.atlassian.net with ShipSignal installed.

## Seed plan (do this first, once deployed)

Create one Jira project, e.g. **SHIP — ShipSignal Demo**, with these tickets.
Dates relative to recording day (call it D). Assignee = Raman Ag unless noted.

| # | Summary | Setup | Expected verdict |
|---|---------|-------|------------------|
| 1 | `Ready: checkout copy fix` | Assignee set, priority High, due D+7, description >400 chars (problem, scope, acceptance criteria), label `frontend`, estimate 3, 2 comments, updated today | **Ready to ship** (≈100) |
| 2 | `Blocked: payment retry logic` | Assignee set, priority High, due D+5, good description, estimate 5, label `backend`, **blocked by #6** (issue link "is blocked by") | **Not ready / risky** — top risk names the blocker |
| 3 | `Stale: legacy report export` | Assignee set, due D+10, decent description, **seeded first and left untouched** (≥7 days before recording shows "Going stale" −8; ≥14 days shows full "Stale" −15 — with a 23 Dec deadline, seed by 15 Dec so the 7-day tier is real on camera) | Staleness signal visible (−8 at 7+ days, −15 at 14+) |
| 4 | `Ownerless: onboarding email revamp` | **No assignee**, no priority, thin/no description, no due date, no estimate, no labels | **Not ready** (seeded live 14 Dec: score 40, low confidence; Jira forces a default priority, so it cannot reach the critical band) |
| 5 | `Overdue: pricing page A/B test` | Assignee set, **due D−3**, good description, estimate 2, label `growth` | Overdue signal −20, action "Renegotiate the date or cut scope now" |
| 6 | `Blocker: payments API credentials` | Status To Do, assignee set, due D+2 | The open blocker for #2; resolving it live lifts #2 |
| 7 | `Done: release notes automation` | Status Done | **Shipped** band on project page |

Notes:
- Story points field may be `customfield_10016`; if the project template has
  no estimate field, tickets lose only −5 ("Not estimated") — acceptable,
  mention nothing.
- Subtasks: give #1 two subtasks, both Done (+8, "All subtasks done"); give
  #2 three subtasks, one Done, to show the ratio signal.
- Keep summaries exactly as above so narration matches the screen.

## Script (≈3:30)

**0:00–0:25 — Hook (project board or issue list on screen)**
> "Every standup asks one question: can we ship this? Answering it means
> reading ten Jira fields per ticket. ShipSignal reads them for you and
> answers in plain language, right on the ticket."

**0:25–1:10 — The critical ticket (open #4 Ownerless, ShipSignal panel)**
> "This ticket looks harmless. ShipSignal says: Not ready. No owner,
> no priority, almost no description, no due date — and because so little
> context is visible, confidence is low. Every point is itemised; nothing
> is a black box. And it tells you the three things to do next."

**1:10–1:55 — Fix it live (assign yourself, add due date D+6, paste a real
description, set priority; reopen panel)**
> "Watch what happens when we fix the top actions. Assign an owner… add a
> due date… write down the problem and acceptance criteria. The score
> climbs, the verdict changes, confidence rises. Same rules, same ticket —
> the context changed, so the answer changed."

**1:55–2:35 — Blocked + ready contrast (open #2, then #1)**
> "This one is blocked — ShipSignal names the blocking ticket and puts
> 'unblock it first' at the top. Resolve the blocker and the penalty
> disappears. And a healthy ticket simply says Ready to ship, with its
> strengths listed. Deterministic rules over real Jira context: no LLM,
> no cost, read-only scopes."

**2:35–3:15 — Project page (open ShipSignal project page)**
> "For leads, the project page rolls it up: average readiness, how many
> tickets are ready, risky, blocked or critical, the five that need
> attention first, the most common risks — and one headline sentence:
> where this project actually stands."

**3:15–3:35 — Close**
> "ShipSignal: connected context, compressed into a decision. Built on
> Atlassian Forge for Codegeist 2026, Apps for Software Teams. Install it
> from the link in the submission — it only reads your Jira, it never
> writes."

## Recording checklist

- [x] ShipSignal deployed + installed on shipsignal-codegeist.atlassian.net (14 Dec, GitHub Actions)
- [x] Seed tickets #1–#7 created 14 Dec as SHIP-1..SHIP-7 (+5 subtasks SHIP-8..12, link SHIP-2 blocked by SHIP-6) via scripts/seed-jira.mjs; #3 shows "Going stale" −8 from 21 Dec, so record 21–22 Dec
- [ ] Verify each expected verdict on screen before recording
- [ ] 1080p screen capture, browser zoom ~110%, notifications off
- [ ] Narration recorded clean (or TTS), total runtime **< 5:00**
- [ ] Upload to YouTube, visibility **Public**, title:
      `ShipSignal — Can we ship this? | Codegeist 2026`
- [ ] Description: one-line pitch + repo link + category
- [ ] Paste URL into SUBMISSION.md `{{YOUTUBE_VIDEO_URL}}`
