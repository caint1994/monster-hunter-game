import {appendFileSync, readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

// Give a recent owner hotfix first use of spare browser capacity. Never cancel
// another PR, waive a test or allow a fork to slow down ordinary releases.
export function browserWorkers(current, open, repo, now = Date.now()) {
  const hotfix = pr => pr && !pr.draft && pr.head.repo?.full_name === repo &&
    pr.user.login === repo.split('/')[0] && pr.head.ref.startsWith('hotfix/');
  if (!current || hotfix(current)) return 11;
  return open.some(pr => hotfix(pr) && now - Date.parse(pr.updated_at) < 30*60_000) ? 4 : 11;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const env = process.env;
  const current = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH)).pull_request;
  let workers = 11;
  if (current) {
    try {
      const response = await fetch(env.GITHUB_API_URL + '/repos/' + env.GITHUB_REPOSITORY +
        '/pulls?state=open&base=main&sort=updated&direction=desc&per_page=100', {
        headers: {Authorization: 'Bearer ' + env.GH_TOKEN}, signal: AbortSignal.timeout(10_000)
      });
      if (!response.ok) throw Error('Queue unavailable');
      workers = browserWorkers(current, await response.json(), env.GITHUB_REPOSITORY);
    } catch {
      console.warn('Could not read the hotfix queue. Using normal parallelism.');
    }
  }
  console.log('Maximum simultaneous compatibility jobs', workers);
  appendFileSync(env.GITHUB_OUTPUT, 'workers=' + workers + '\n');
}
