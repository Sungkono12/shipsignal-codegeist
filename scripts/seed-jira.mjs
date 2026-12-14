// Seed the ShipSignal demo project (SHIP) + 7 tickets from DEMO-SCRIPT.md
// via the Jira REST API. Idempotent: existing project/issues (matched by
// summary) are reused, missing pieces are created. Runs in GitHub Actions
// with FORGE_EMAIL + FORGE_API_TOKEN secrets; the token is never printed.
// After seeding it fetches every ticket back and prints the ShipSignal
// score/verdict computed by the same engine the Forge panel uses.

import { normalizeIssue, scoreIssue, scoreProject } from '../src/lib/score.mjs';

const SITE = process.env.JIRA_SITE || 'shipsignal-codegeist.atlassian.net';
const EMAIL = process.env.FORGE_EMAIL;
const TOKEN = process.env.FORGE_API_TOKEN;
if (!EMAIL || !TOKEN) {
  console.error('FORGE_EMAIL / FORGE_API_TOKEN env missing');
  process.exit(1);
}
const BASE = `https://${SITE}/rest/api/3`;
const AUTH = 'Basic ' + Buffer.from(`${EMAIL}:${TOKEN}`).toString('base64');
const FIELDS =
  'summary,status,assignee,reporter,priority,duedate,created,updated,description,labels,components,subtasks,issuelinks,comment,customfield_10016';

async function api(method, path, body, { ok404 = false } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: { Authorization: AUTH, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (res.status === 404 && ok404) return null;
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status}: ${text.slice(0, 400)}`);
  return text ? JSON.parse(text) : null;
}

const adf = (text) => ({
  type: 'doc',
  version: 1,
  content: text.split('\n\n').map((p) => ({
    type: 'paragraph',
    content: [{ type: 'text', text: p }],
  })),
});
const day = (offset) => {
  const d = new Date(Date.now() + offset * 86400000);
  return d.toISOString().slice(0, 10);
};

const RICH = (what) =>
  `Problem: ${what} This ticket carries the full context a reviewer needs before anyone commits to shipping it.\n\n` +
  'Scope: only the change described here, nothing adjacent. Out of scope is anything that needs a new dependency, a schema change, or a second team.\n\n' +
  'Acceptance criteria: the behaviour is visible on the dev site, existing flows keep working, and the change can be rolled back in one step. ' +
  'Verified by hand against the checklist in the first comment before this moves to Done.';

const TICKETS = [
  {
    id: 1, summary: 'Ready: checkout copy fix', assignee: true, priority: 'High',
    due: 7, labels: ['frontend'], points: 3, description: RICH('the checkout button copy confuses first-time buyers and support keeps getting the same question.'),
    comments: ['Copy reviewed with support — final wording approved.', 'Checked on mobile and desktop widths, no layout shift.'],
    subtasks: [{ summary: 'Update button + helper text', done: true }, { summary: 'Verify checkout funnel events still fire', done: true }],
  },
  {
    id: 2, summary: 'Blocked: payment retry logic', assignee: true, priority: 'High',
    due: 5, labels: ['backend'], points: 5, description: RICH('failed payments are not retried, so recoverable revenue is lost silently.'),
    comments: ['Retry design is ready; waiting on credentials to test against the sandbox.'],
    subtasks: [{ summary: 'Design retry schedule + backoff', done: true }, { summary: 'Implement retry worker', done: false }, { summary: 'Add failure alerting', done: false }],
  },
  {
    id: 3, summary: 'Stale: legacy report export', assignee: true, priority: 'Medium',
    due: 10, labels: ['reporting'], points: 2,
    description: 'Problem: the legacy CSV export breaks on large date ranges.\n\nScope: cap the range and stream the file instead of building it in memory. Acceptance: a 12-month export completes without a timeout.',
    comments: [],
  },
  {
    id: 4, summary: 'Ownerless: onboarding email revamp', assignee: false,
    description: 'Make onboarding emails better.', comments: [],
  },
  {
    id: 5, summary: 'Overdue: pricing page A/B test', assignee: true, priority: 'High',
    due: -3, labels: ['growth'], points: 2, description: RICH('we still do not know which pricing layout converts better because the test never launched.'),
    comments: ['Variants are built; launch decision keeps slipping.'],
  },
  {
    id: 6, summary: 'Blocker: payments API credentials', assignee: true, priority: 'High',
    due: 2, labels: ['backend'], points: 1,
    description: 'Problem: sandbox payments API credentials have not been issued, so payment work cannot be tested end to end.\n\nScope: request, receive, and store the credentials in the team vault. Acceptance: a test charge succeeds in the sandbox.',
    comments: [],
  },
  {
    id: 7, summary: 'Done: release notes automation', assignee: true, priority: 'Medium',
    due: -1, labels: ['ops'], points: 2, description: RICH('release notes were assembled by hand every week and kept missing merged changes.'),
    comments: ['Shipped — notes now generate from merged PRs.'], done: true,
  },
];

async function ensureProject(me) {
  const existing = await api('GET', '/project/SHIP', null, { ok404: true });
  if (existing) { console.log(`Project exists: ${existing.key} (${existing.name})`); return existing; }
  const created = await api('POST', '/project', {
    key: 'SHIP',
    name: 'ShipSignal Demo',
    projectTypeKey: 'software',
    projectTemplateKey: 'com.pyxis.greenhopper.jira:gh-simplified-agility-kanban',
    leadAccountId: me.accountId,
    description: 'Demo project for ShipSignal (Codegeist 2026). Tickets are seeded to show every readiness verdict.',
  });
  console.log(`Project created: ${created.key}`);
  return created;
}

async function issueTypes() {
  const meta = await api('GET', '/issue/createmeta?projectKeys=SHIP&expand=projects.issuetypes.fields');
  const types = meta.projects?.[0]?.issuetypes || [];
  console.log('Issue types:', types.map((t) => `${t.name}${t.subtask ? ' (subtask)' : ''}`).join(', '));
  const task = types.find((t) => !t.subtask && /task/i.test(t.name)) || types.find((t) => !t.subtask);
  const subtask = types.find((t) => t.subtask);
  if (!task) throw new Error('No non-subtask issue type available');
  return { task, subtask };
}

function buildFields(t, type, me, parentKey) {
  const available = type.fields || {};
  const fields = {
    project: { key: 'SHIP' },
    summary: t.summary,
    issuetype: { id: type.id },
    description: adf(t.description),
  };
  if (parentKey) fields.parent = { key: parentKey };
  if (t.assignee && available.assignee) fields.assignee = { accountId: me.accountId };
  if (t.priority && available.priority) fields.priority = { name: t.priority };
  if (t.due != null && available.duedate) fields.duedate = day(t.due);
  if (t.labels && available.labels) fields.labels = t.labels;
  if (t.points != null && available.customfield_10016) fields.customfield_10016 = t.points;
  return fields;
}

async function searchExisting() {
  const jql = encodeURIComponent('project = SHIP ORDER BY created ASC');
  try {
    const data = await api('GET', `/search/jql?jql=${jql}&maxResults=100&fields=summary,status,parent`);
    return data.issues || [];
  } catch {
    const data = await api('GET', `/search?jql=${jql}&maxResults=100&fields=summary,status,parent`);
    return data.issues || [];
  }
}

async function transitionToDone(key) {
  const data = await api('GET', `/issue/${key}/transitions`);
  const done = (data.transitions || []).find(
    (tr) => tr.to?.statusCategory?.key === 'done' || /done/i.test(tr.to?.name || ''),
  );
  if (!done) { console.log(`  ! no Done transition for ${key}`); return; }
  await api('POST', `/issue/${key}/transitions`, { transition: { id: done.id } });
  console.log(`  ${key} -> Done`);
}

async function main() {
  const me = await api('GET', '/myself');
  console.log(`Authenticated as ${me.displayName} <${me.emailAddress || EMAIL}>`);
  await ensureProject(me);
  const { task, subtask } = await issueTypes();
  const existing = await searchExisting();
  const bySummary = new Map(existing.map((i) => [i.fields.summary, i.key]));
  console.log(`Existing SHIP issues: ${existing.length}`);

  const keys = {};
  for (const t of TICKETS) {
    if (bySummary.has(t.summary)) {
      keys[t.id] = bySummary.get(t.summary);
      console.log(`#${t.id} exists: ${keys[t.id]} ${t.summary}`);
      continue;
    }
    const created = await api('POST', '/issue', { fields: buildFields(t, task, me) });
    keys[t.id] = created.key;
    console.log(`#${t.id} created: ${created.key} ${t.summary}`);
    for (const c of t.comments || []) {
      await api('POST', `/issue/${created.key}/comment`, { body: adf(c) });
    }
    if (!t.assignee) {
      // Project default may auto-assign the lead; force truly ownerless.
      await api('PUT', `/issue/${created.key}/assignee`, { accountId: null }).catch((e) =>
        console.log(`  ! unassign failed: ${e.message}`));
    }
    if (t.done) await transitionToDone(created.key);
  }

  // Subtasks for #1 (both done) and #2 (1 of 3 done)
  if (subtask) {
    for (const t of TICKETS.filter((x) => x.subtasks)) {
      for (const s of t.subtasks) {
        if (bySummary.has(s.summary)) { console.log(`subtask exists: ${bySummary.get(s.summary)} ${s.summary}`); continue; }
        const created = await api('POST', '/issue', {
          fields: buildFields({ summary: s.summary, description: s.summary, assignee: true }, subtask, me, keys[t.id]),
        });
        console.log(`subtask created: ${created.key} ${s.summary} (parent ${keys[t.id]})`);
        if (s.done) await transitionToDone(created.key);
      }
    }
  } else {
    console.log('! No subtask issue type; subtask signal will be absent');
  }

  // Link: #2 is blocked by #6. Jira semantics: inwardIssue = blocker,
  // outwardIssue = blocked issue (verified by reading #2 back below).
  const blocked = await api('GET', `/issue/${keys[2]}?fields=issuelinks`);
  const already = (blocked.fields.issuelinks || []).some(
    (l) => (l.inwardIssue?.key || l.outwardIssue?.key) === keys[6],
  );
  if (!already) {
    await api('POST', '/issueLink', {
      type: { name: 'Blocks' },
      inwardIssue: { key: keys[6] },
      outwardIssue: { key: keys[2] },
    });
    console.log(`Link created: ${keys[2]} is blocked by ${keys[6]}`);
  } else {
    console.log(`Link exists: ${keys[2]} <-> ${keys[6]}`);
  }

  // Verify: fetch all 7 back and score with the panel's own engine.
  console.log('\n=== ShipSignal verification (same engine as the Forge panel) ===');
  const raws = [];
  for (const t of TICKETS) {
    const raw = await api('GET', `/issue/${keys[t.id]}?fields=${FIELDS}`);
    raws.push(raw);
    const s = scoreIssue(normalizeIssue(raw));
    console.log(
      `${s.key}  score=${s.score}  verdict="${s.verdict.label}"  confidence=${s.confidence}` +
      `  topRisk=${s.topRisk || '-'}  next=${s.nextActions[0] || '-'}`,
    );
    if (t.id === 2) console.log(`  issuelinks raw: ${JSON.stringify(raw.fields.issuelinks)}`);
  }
  const proj = scoreProject(raws);
  console.log(
    `PROJECT average=${proj.averageScore} bands=${JSON.stringify(proj.bands)} ` +
    `readyShare=${proj.readyShare}% headline="${proj.headline}"`,
  );
  console.log('\nTicket URLs:');
  for (const t of TICKETS) console.log(`  #${t.id} https://${SITE}/browse/${keys[t.id]}`);
  console.log(`Project: https://${SITE}/jira/software/projects/SHIP/boards`);
}

main().catch((e) => { console.error('SEED FAILED:', e.message); process.exit(1); });
