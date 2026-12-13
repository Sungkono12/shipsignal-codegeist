# Codegeist 2026 submission draft — ShipSignal

- Event: https://codegeist2026.devpost.com/ — deadline 22 Dec 2026 12:00 PT
  = 23 Dec 2026 03:00 WIB
- Category: Apps for Software Teams
- Bonus prizes targeted: none initially (add Rovo agent only if time allows;
  Marketplace listing is a stretch goal)

## Still needed before submit
1. ~~Atlassian account + dev site~~ DONE: Raman Ag, https://shipsignal-codegeist.atlassian.net
2. API token via secure entry -> agent runs lint/register/deploy/install (see DEPLOY.md)
3. Seed demo project with varied tickets (ready / blocked / stale / orphan)
4. Installation link for judges (Forge "start sharing your app")
5. Public YouTube demo video < 5 min (script: show a critical ticket,
   fix its top actions live, watch the score climb; then project page)
6. Devpost account + submit form (category, explanation, links)

## Pitch (paste-ready)
ShipSignal answers the question every standup actually asks — "can we ship
this?" — in plain language, on the ticket itself. It reads the context Jira
already holds (owner, blockers, subtasks, due dates, staleness, description
depth) and returns an explainable 0–100 readiness score, a verdict, and the
top three next actions. A project page rolls this up so leads see which five
tickets need attention first. Deterministic rules, no LLM cost, read-only
scopes. Built on Forge UI Kit with Jira REST integration.
