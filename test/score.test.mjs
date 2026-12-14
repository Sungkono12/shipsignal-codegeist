import assert from 'node:assert';
import { normalizeIssue, scoreIssue, scoreProject } from '../src/lib/score.mjs';

const now = new Date('2026-12-20T00:00:00Z').getTime();
const base = {
  key: 'DEMO-1',
  fields: {
    summary: 'Ship the thing',
    status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
    assignee: { displayName: 'Raman' },
    priority: { name: 'High' },
    duedate: '2026-12-27',
    updated: '2026-12-19T00:00:00Z',
    description: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'x'.repeat(500) }] }] },
    labels: ['backend'],
    components: [],
    subtasks: [],
    issuelinks: [],
    comment: { total: 3 },
    customfield_10016: 5,
  },
};

const ready = scoreIssue(normalizeIssue(base), now);
assert.equal(ready.verdict.band, 'ready', `expected ready, got ${ready.score}`);

const orphan = structuredClone(base);
orphan.fields.assignee = null;
orphan.fields.description = null;
orphan.fields.duedate = '2026-12-01';
orphan.fields.issuelinks = [{ type: { name: 'Blocks' }, inwardIssue: { key: 'DEMO-9', fields: { status: { name: 'To Do', statusCategory: { key: 'new' } } } } }];
const bad = scoreIssue(normalizeIssue(orphan), now);
assert.ok(bad.score < 30, `expected critical, got ${bad.score}`);
assert.ok(bad.nextActions[0].includes('DEMO-9'));

const proj = scoreProject([base, orphan], now);
assert.equal(proj.total, 2);
assert.equal(proj.attention[0].key, 'DEMO-1');

console.log('All ShipSignal scoring tests passed:', { ready: ready.score, critical: bad.score, avg: proj.averageScore });

// --- extended coverage ---
const done = structuredClone(base);
done.fields.status = { name: 'Done', statusCategory: { key: 'done' } };
assert.equal(scoreIssue(normalizeIssue(done), now).verdict.band, 'done');

const stale = structuredClone(base);
stale.fields.updated = '2026-11-01T00:00:00Z';
const staleScored = scoreIssue(normalizeIssue(stale), now);
assert.ok(staleScored.signals.some((s) => s.label.includes('Stale')));
assert.equal(staleScored.confidence, 'high');

const goingStale = structuredClone(base);
goingStale.fields.updated = '2026-12-12T00:00:00Z'; // 8 days before `now`
const goingStaleScored = scoreIssue(normalizeIssue(goingStale), now);
assert.ok(goingStaleScored.signals.some((s) => s.label.includes('Going stale') && s.points === -8));

const thin = { key: 'DEMO-2', fields: { summary: 'x', status: { name: 'To Do', statusCategory: { key: 'new' } } } };
const thinScored = scoreIssue(normalizeIssue(thin), now);
assert.equal(thinScored.confidence, 'low');
assert.ok(thinScored.topRisk);
assert.ok(thinScored.nextActions.length >= 1 && thinScored.nextActions.length <= 3);

const proj2 = scoreProject([base, orphan, thin], now);
assert.equal(proj2.open, 3);
assert.ok(proj2.headline.length > 0);
assert.ok(Array.isArray(proj2.commonRisks));
console.log('Extended ShipSignal tests passed:', { stale: staleScored.score, thin: thinScored.score, headline: proj2.headline });
