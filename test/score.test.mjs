import assert from 'node:assert';
import { normalizeIssue, scoreIssue, scoreProject } from '../src/lib/score.js';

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
