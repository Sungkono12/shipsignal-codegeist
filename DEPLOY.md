# ShipSignal deploy runbook (Forge)

Site: https://shipsignal-codegeist.atlassian.net (free dev site)
Account: Raman Ag / agentraman21@gmail.com
Deadline: 23 Dec 2026 03:00 WIB

## 1. Create the Atlassian API token (user, ~2 min)
1. Log in at https://id.atlassian.com/manage-profile/security/api-tokens
   with agentraman21@gmail.com.
2. "Create API token" -> label `forge-shipsignal` -> copy the token.
3. Hand it over ONLY via the secure-entry card (never paste in chat).
   The agent will use it as FORGE_API_TOKEN for this deploy only.

## 2. Deploy + install (agent, once token is in secure entry)
Forge CLI 16.1.0 is already installed at
~/workspace/tools/forge-cli/node_modules/.bin/forge
(project deps installed; tests pass).

```bash
export FORGE_EMAIL=agentraman21@gmail.com
export FORGE_API_TOKEN=<from secure entry>
F=~/workspace/tools/forge-cli/node_modules/.bin/forge
cd ~/workspace/web3-agent/codegeist-shipsignal
$F settings set usage-analytics false --non-interactive
$F lint --non-interactive          # validate manifest/scopes
$F register --non-interactive      # writes real app id into manifest.yml
$F deploy --non-interactive        # deploy to development environment
$F install --non-interactive \
  --site shipsignal-codegeist.atlassian.net --product jira \
  --environment development
```

Note: `forge lint` requires login (verified 13 Dec: "Not logged in"),
so manifest validation happens right after the token arrives, before deploy.
If `register` is unavailable in this CLI version, use
`forge create` in a temp dir to mint the app id, or check
`forge --help` — do not hand-edit the id.

## 3. After install
1. Seed demo project on the dev site: tickets that are ready / blocked /
   stale / ownerless / overdue so scores spread across bands.
2. Open an issue -> ShipSignal panel; open project -> ShipSignal page.
3. Enable app sharing for judges (Forge distribution / installation link).
4. Record demo video <5 min (script in SUBMISSION.md), submit on Devpost.
