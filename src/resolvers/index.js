import ResolverModule from '@forge/resolver';
import apiModule, { route } from '@forge/api';

// @forge/resolver and @forge/api ship CommonJS with the real value on
// `.default`. Depending on how the Forge bundler interops ESM/CJS, a plain
// default import can yield the namespace object instead of the class/API
// ("out_namespaceObject is not a constructor" live, 2026-12-14). Unwrap
// defensively so both shapes work.
const Resolver = ResolverModule.default ?? ResolverModule;
const api = apiModule.default ?? apiModule;
import { normalizeIssue, scoreIssue, scoreProject } from '../lib/score.mjs';

const resolver = new Resolver();
const FIELDS =
  'summary,status,assignee,reporter,priority,duedate,created,updated,description,labels,components,subtasks,issuelinks,comment,customfield_10016';

async function fetchIssue(key) {
  const res = await api.asUser().requestJira(route`/rest/api/3/issue/${key}?fields=${FIELDS}`);
  if (!res.ok) throw new Error(`Jira issue fetch failed: ${res.status}`);
  return res.json();
}

resolver.define('getShipSignal', async ({ context }) => {
  const key = context.extension.issue.key;
  const raw = await fetchIssue(key);
  return scoreIssue(normalizeIssue(raw));
});

resolver.define('getProjectSignal', async ({ context }) => {
  const projectKey = context.extension.project.key;
  // Include Done issues so the project page can show the Shipped band;
  // scoreProject already excludes them from the open-work average.
  const jql = `project = ${projectKey} AND issuetype NOT IN subtaskIssueTypes() ORDER BY updated DESC`;
  const res = await api
    .asUser()
    .requestJira(route`/rest/api/3/search/jql?jql=${jql}&maxResults=50&fields=${FIELDS}`);
  if (!res.ok) throw new Error(`Jira search failed: ${res.status}`);
  const data = await res.json();
  return scoreProject(data.issues || []);
});

export const handler = resolver.getDefinitions();
