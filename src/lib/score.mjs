// ShipSignal scoring engine — pure, dependency-free, unit-tested.
// Turns raw Jira issue context into a plain-language "can we ship this?"
// verdict. No LLM calls: deterministic rules, zero marginal cost.

const DAY = 24 * 60 * 60 * 1000;

function adfText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  let out = node.text || '';
  for (const child of node.content || []) out += ' ' + adfText(child);
  return out;
}

export function normalizeIssue(raw) {
  const f = raw.fields || raw;
  const links = f.issuelinks || [];
  const blockers = links.filter(
    (l) =>
      (l.type?.name || '').toLowerCase().includes('block') &&
      l.inwardIssue &&
      !isDone(l.inwardIssue.fields?.status),
  );
  const subtasks = f.subtasks || [];
  return {
    key: raw.key || f.key || 'UNKNOWN',
    summary: f.summary || '',
    status: f.status?.name || 'Unknown',
    statusCategory: f.status?.statusCategory?.key || '',
    assignee: f.assignee?.displayName || null,
    reporter: f.reporter?.displayName || null,
    priority: f.priority?.name || null,
    dueDate: f.duedate || null,
    created: f.created || null,
    updated: f.updated || null,
    description: adfText(f.description).trim(),
    labels: f.labels || [],
    components: (f.components || []).map((c) => c.name),
    subtasksTotal: subtasks.length,
    subtasksDone: subtasks.filter((s) => isDone(s.fields?.status)).length,
    openBlockers: blockers.map((b) => b.inwardIssue.key),
    linkedCount: links.length,
    commentCount: f.comment?.total ?? (f.comment?.comments || []).length,
    storyPoints: f.customfield_10016 ?? f.storyPoints ?? null,
  };
}

function isDone(status) {
  return status?.statusCategory?.key === 'done' || /done|closed|resolved/i.test(status?.name || '');
}

export function scoreIssue(issue, now = Date.now()) {
  const signals = [];
  let score = 100;
  const add = (points, label, action) => {
    score += points;
    signals.push({ points, label, action: action || null });
  };

  if (!issue.assignee) add(-25, 'No assignee — nobody owns this', 'Assign an owner before planning around it');
  if (!issue.priority) add(-8, 'No priority set', 'Set priority so triage can rank it');
  if (issue.description.length < 40)
    add(-18, 'Description is thin (<40 chars of context)', 'Add problem, scope, and acceptance criteria');
  else if (issue.description.length > 400) add(4, 'Rich description — context is on the ticket');

  if (issue.openBlockers.length)
    add(-30, `Blocked by ${issue.openBlockers.join(', ')}`, `Unblock ${issue.openBlockers[0]} first — this cannot move`);
  if (issue.subtasksTotal > 0) {
    const ratio = issue.subtasksDone / issue.subtasksTotal;
    if (ratio === 1) add(8, `All ${issue.subtasksTotal} subtasks done`);
    else add(-Math.round(15 * (1 - ratio)), `${issue.subtasksDone}/${issue.subtasksTotal} subtasks done`, 'Finish or descope the remaining subtasks');
  }
  if (issue.dueDate) {
    const days = Math.floor((new Date(issue.dueDate).getTime() - now) / DAY);
    if (days < 0) add(-20, `Overdue by ${-days} day(s)`, 'Renegotiate the date or cut scope now');
    else if (days <= 2) add(-10, `Due in ${days} day(s) — tight`, 'Confirm the owner can land it, or move the date');
    else add(4, `Due in ${days} days — runway exists`);
  } else add(-6, 'No due date', 'Add a due date so slippage is visible early');

  if (issue.updated) {
    const staleDays = Math.floor((now - new Date(issue.updated).getTime()) / DAY);
    if (staleDays >= 14 && issue.statusCategory !== 'done')
      add(-15, `Stale: untouched for ${staleDays} days`, 'Ping the owner or close it honestly');
    else if (staleDays >= 7 && issue.statusCategory !== 'done')
      add(-8, `Going stale: untouched for ${staleDays} days`, 'Nudge the owner before this goes quiet');
    else if (staleDays <= 2) add(4, 'Actively moving (updated in last 2 days)');
  }
  if (issue.commentCount === 0 && issue.description.length < 200)
    add(-6, 'No discussion and little context', 'Ask one clarifying question on the ticket');
  if (issue.storyPoints == null) add(-5, 'Not estimated', 'Estimate it so sprint math is real');
  if (issue.labels.length === 0 && issue.components.length === 0)
    add(-4, 'No labels or components', 'Tag it so it shows up in the right queues');

  score = Math.max(0, Math.min(100, score));
  const verdict =
    issue.statusCategory === 'done'
      ? { band: 'done', label: 'Shipped', line: 'This one is done. Nothing to decide.' }
      : score >= 80
        ? { band: 'ready', label: 'Ready to ship', line: 'Context is complete. This can move with confidence.' }
        : score >= 55
          ? { band: 'risky', label: 'Shippable, with risk', line: 'It can move, but fix the top signal first.' }
          : score >= 30
            ? { band: 'blocked', label: 'Not ready', line: 'Too much context is missing to commit to this.' }
            : { band: 'critical', label: 'Do not commit', line: 'This ticket cannot be planned around yet.' };

  const actions = signals.filter((s) => s.action).sort((a, b) => a.points - b.points).map((s) => s.action);
  const negatives = signals.filter((s) => s.points < 0).sort((a, b) => a.points - b.points);
  const positives = signals.filter((s) => s.points > 0).sort((a, b) => b.points - a.points);
  // Confidence = how much of the picture we can actually see. A high score
  // on thin data should not read as certainty.
  const seen = [issue.assignee, issue.priority, issue.description.length >= 40, issue.dueDate, issue.storyPoints != null, issue.updated]
    .filter(Boolean).length;
  const confidence = seen >= 5 ? 'high' : seen >= 3 ? 'medium' : 'low';
  const isShipped = verdict.band === 'done';
  return {
    key: issue.key, summary: issue.summary, score, verdict, signals,
    nextActions: isShipped ? [] : actions.slice(0, 3),
    topRisk: isShipped ? null : negatives[0]?.label || null,
    topStrength: positives[0]?.label || null,
    confidence,
    owner: issue.assignee, dueDate: issue.dueDate, status: issue.status,
  };
}

export function scoreProject(issues, now = Date.now()) {
  const scored = issues.map((i) => scoreIssue(normalizeIssue(i), now));
  const open = scored.filter((s) => s.verdict.band !== 'done');
  const avg = open.length ? Math.round(open.reduce((a, s) => a + s.score, 0) / open.length) : 100;
  const bands = { ready: 0, risky: 0, blocked: 0, critical: 0, done: 0 };
  for (const s of scored) bands[s.verdict.band]++;
  const attention = [...open].sort((a, b) => a.score - b.score).slice(0, 5);
  const risks = {};
  for (const s of open) if (s.topRisk) risks[s.topRisk] = (risks[s.topRisk] || 0) + 1;
  const commonRisks = Object.entries(risks).sort((a, b) => b[1] - a[1]).slice(0, 3)
    .map(([label, count]) => ({ label, count }));
  const readyShare = open.length ? Math.round((bands.ready / open.length) * 100) : 100;
  const headline = !open.length
    ? 'No open work — nothing to decide.'
    : bands.critical + bands.blocked > bands.ready
      ? 'Most open work is not ready to commit to. Fix the attention list first.'
      : readyShare >= 60
        ? 'Most open work can move. Clear the few risky tickets.'
        : 'Mixed picture: some work can move, the rest needs context.';
  return { averageScore: avg, total: scored.length, open: open.length, bands, attention, commonRisks, readyShare, headline };
}
