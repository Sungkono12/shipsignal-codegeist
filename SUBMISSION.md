# Codegeist 2026 — Devpost submission pack: ShipSignal

Verified against the official listing (codegeist2026.devpost.com, checked
14 Dec 2026):

- **Deadline:** 22 Dec 2026, 12:00 PT = **23 Dec 2026, 03:00 WIB**
- **Category (pick one):** Apps for Software Teams ✅ (ours)
- **Bonus prizes:** Rovo/Assignable agents · Atlassian MCP · Teamwork Graph ·
  Marketplace published app — we claim **none** (no rovo:agent/MCP/TWG module,
  not Marketplace-listed). Do not tick any bonus box.
- **Required:** installation link for judges (Forge "Start sharing your app"),
  public YouTube demo video **under 5 minutes**, category + bonus identification,
  explanation of how the project meets the main technology requirement,
  complete Devpost form before the deadline.
- **Judging (20% each):** Technological Implementation · Design ·
  Potential Impact · Innovation/Idea · Presentation.

## Placeholders — fill ONLY these before submitting

- https://developer.atlassian.com/console/install/fffe644e-1dea-4714-be21-65416736d2b7?signature=AYABeDvzDWnDO3YcCbftbAbdKkAAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB9BYzIuELsWr4ExzHpJ795AAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOdIiq51OgATzugcMgIBEIA7rHrL00uwvo7%2Fe5PtK1LBWQmf%2BbuJQRUuUL6ZTO5kKJC7jOue%2BbHJRkCljOgLv079OFNauuwQ2E9fLGUAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgGFg6PdomkZW%2FKAA9MqLNUaAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMDQaP5AfkXmpylmfnAgEQgDtEWzvqdAaoV1AP695%2F%2Flf3O%2FyhzWOQ9C3AjvJNmEphel7a7Weop%2Byk%2FLxTlsAZ0tYQ%2BcRjTcaAm116DgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAZvPsMzdmzZBzfxef6rKYOsAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAxvi5JeVjUa8XAt9J4CARCAOxdhN%2BdOzZVqNP2vkEkIuBOW9j39XgAmW4jK848WD6L8cIXLg2vFEdvZ4d%2FXH%2Bz0cWnfIcaitp1OmuhWAgAAAAAMAAAQAAAAAAAAAAAAAAAAAD5xsOhRzOls9dfdqET%2BDWj%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADItKm1yktd%2FWMYnSrZiZl28FEzuHYVmMXgrMRicxOvyzVC3Bwgt7f4PZR5DiUor3%2By7t3frrpZFfs88XdhTB76vMj0%3D&product=jira — Forge sharing/installation link for judges
  (after deploy + install; developer console → app → sharing)
- `https://youtu.be/YUeJjVCiI04` — public YouTube demo, under 5:00 (script in
  DEMO-SCRIPT.md)
- `https://devpost.com/software/shipsignal-o7li9k` — after the Devpost project is created

Everything else below is paste-ready.

---

## Project name

ShipSignal

## Tagline (one line)

Can we ship this? ShipSignal answers in plain language, right on the Jira ticket.

## Category

Apps for Software Teams

## Bonus prizes

None claimed.

## Inspiration

Every standup asks the same question — "can we ship this?" — and answering it
means reading ten Jira fields per ticket: owner, blockers, subtasks, due date,
how stale it is, whether the description says anything. The context is already
in Jira; nobody has time to assemble it. ShipSignal assembles it into one
verdict a human can act on in five seconds.

## What it does

ShipSignal is a Forge app for Jira with two surfaces:

- **Issue panel** — on every ticket: a 0–100 readiness score, a plain-language
  verdict (Ready to ship / Shippable, with risk / Not ready / Do not commit),
  the top three next actions, the single biggest risk and strength, a
  confidence rating for how much context was actually visible, and every
  signal with its point value. Nothing is a black box: if the score is 42,
  the panel shows exactly which signals cost the 58 points.
- **Project page** — the rollup for leads: average readiness of open work,
  how many tickets sit in each verdict band, the five tickets that need
  attention first, the most common risks across the project, and a one-line
  headline ("Most open work is not ready to commit to. Fix the attention
  list first.").

Signals are read from the context Jira already holds: assignee, open blockers
(issue links), subtask completion, due date pressure, staleness, description
depth, discussion, estimate, priority, labels/components.

## How we built it

- **Atlassian Forge** — UI Kit modules `jira:issuePanel` and
  `jira:projectPage`, with resolver functions fetching Jira context as the
  viewing user via the Jira REST API.
- **Read-only scopes only:** `read:jira-work`, `read:jira-user`. ShipSignal
  never writes to your Jira.
- **Deterministic scoring engine** — pure, dependency-free JavaScript
  (`src/lib/score.js`), unit-tested with plain Node. No LLM calls, no
  external APIs, zero marginal cost, and the same ticket always gets the
  same verdict. Forge LLMs are optional in this hackathon; we deliberately
  chose explainable rules over generated text, because a readiness verdict
  a team commits around must be auditable.
- **Confidence, not false certainty** — a high score built on thin data is
  labelled low-confidence instead of being presented as fact.

## How it meets the main technology requirement

ShipSignal is built entirely on Atlassian's Forge platform and integrates
with Jira: two Forge UI Kit modules (issue panel + project page) backed by
Forge resolver functions that read live issue and project context through the
Jira REST API under read-only scopes. It turns the connected context the
challenge describes — work, people, blockers, decisions already on the
ticket — into a decision: ship, fix first, or do not commit.

## Challenges we ran into

- Making a score people trust: a single number is easy to dismiss, so every
  point is itemised on the panel and the top risk is named in plain words.
- Thin tickets: missing fields are themselves the signal, but the app also
  reports how much of the picture it could see (confidence), so absence of
  evidence is never dressed up as evidence of readiness.
- Blockers hide in issue links with direction and status; only open inward
  "blocks" links count, so resolved dependencies stop penalising a ticket.

## Accomplishments we're proud of

- A verdict a non-technical stakeholder understands in one glance, with the
  receipts underneath it.
- Zero-cost, zero-write, deterministic: safe to install on a real project.
- The project headline: one sentence that tells a lead where the project
  actually stands, computed from the same explainable signals.

## What we learned

Context only helps when it is compressed into a decision. Teams don't need
another dashboard of fields they already have; they need the fields argued
into a verdict with named next actions.

## What's next for ShipSignal

- Sprint-level readiness (the same engine over a sprint's issues).
- "Fix it from here" actions: assign owner / set due date without leaving
  the panel (would add write scopes, opt-in).
- Confluence macro showing readiness of linked work inside a launch plan.
- Marketplace listing.

## Built with

Atlassian Forge · Forge UI Kit · Jira REST API · JavaScript · Node.js

## Try it out

- Installation link for judges: https://developer.atlassian.com/console/install/fffe644e-1dea-4714-be21-65416736d2b7?signature=AYABeDvzDWnDO3YcCbftbAbdKkAAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB9BYzIuELsWr4ExzHpJ795AAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOdIiq51OgATzugcMgIBEIA7rHrL00uwvo7%2Fe5PtK1LBWQmf%2BbuJQRUuUL6ZTO5kKJC7jOue%2BbHJRkCljOgLv079OFNauuwQ2E9fLGUAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgGFg6PdomkZW%2FKAA9MqLNUaAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMDQaP5AfkXmpylmfnAgEQgDtEWzvqdAaoV1AP695%2F%2Flf3O%2FyhzWOQ9C3AjvJNmEphel7a7Weop%2Byk%2FLxTlsAZ0tYQ%2BcRjTcaAm116DgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAZvPsMzdmzZBzfxef6rKYOsAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAxvi5JeVjUa8XAt9J4CARCAOxdhN%2BdOzZVqNP2vkEkIuBOW9j39XgAmW4jK848WD6L8cIXLg2vFEdvZ4d%2FXH%2Bz0cWnfIcaitp1OmuhWAgAAAAAMAAAQAAAAAAAAAAAAAAAAAD5xsOhRzOls9dfdqET%2BDWj%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADItKm1yktd%2FWMYnSrZiZl28FEzuHYVmMXgrMRicxOvyzVC3Bwgt7f4PZR5DiUor3%2By7t3frrpZFfs88XdhTB76vMj0%3D&product=jira
- Demo video (public, under 5 minutes): https://youtu.be/YUeJjVCiI04
- Source: https://github.com/Sungkono12/shipsignal-codegeist
- Dev site used in the demo: https://shipsignal-codegeist.atlassian.net

### Judge instructions

1. Open the installation link above and install ShipSignal on any Jira Cloud
   site (read-only scopes; nothing is written to your Jira).
2. Open any issue — the **ShipSignal** panel appears on the issue view with
   the score, verdict, top risk and next actions.
3. Open the project's **ShipSignal** page for the average readiness, verdict
   bands, attention list and common risks.
4. To see the score move: assign an unassigned issue, add a due date, or
   resolve a blocking issue, then reopen the panel.

---

## Status checklist (internal — do not paste)

- [x] Atlassian account (Raman Ag, agent email) + free dev site
      https://shipsignal-codegeist.atlassian.net
- [x] Prototype built, unit tests passing, repo public:
      https://github.com/Sungkono12/shipsignal-codegeist
- [x] Submission text finalised (this file), demo script + seed plan
      (DEMO-SCRIPT.md)
- [x] Deploy + install to dev site (14 Dec 2026, GitHub Actions run
      49187423766; production deploy + install run 49187917371 also success)
- [x] Seed demo tickets SHIP-1..SHIP-7 per DEMO-SCRIPT.md (14 Dec, run
      49187757162; scores verified with the panel engine: SHIP-1 100 Ready,
      SHIP-2 67 blocked by SHIP-6, SHIP-4 40 Not ready/low confidence)
- [ ] Installation link via Forge sharing (developer console → Distribution
      → Sharing, after production deploy) → installation link filled 2026-12-14
- [x] Record + upload public YouTube demo <5:00 (1:41, 21 Dec 2026): https://youtu.be/YUeJjVCiI04
- [x] Devpost submitted 21 Dec 2026 (SUBMITTED 5/5): https://devpost.com/software/shipsignal-o7li9k
