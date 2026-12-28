import {execFileSync} from 'node:child_process';
import {appendFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

// Security, saves, rewards and database tests run independently of this list.
const suites = ['devices', 'onboarding', 'borndex', 'collection', 'squad', 'balance'];
const all = () => Object.fromEntries(suites.map(key => [key, true]));
const ui = ['devices', 'onboarding', 'borndex'];

function affected(path) {
  if (typeof path !== 'string' || !/^[\w./-]+$/.test(path) ||
      path.split('/').some(p => !p || p === '.' || p === '..')) return null;
  if (/^(?:\.github|tests\/gifting)\//.test(path) ||
      /(?:^|\/)(?:package[^/]*\.json|\.npmrc|[^/]+\.lockb?|deno\.jsonc?|pnpm-lock\.yaml)$/.test(path)) return null;
  if (path === 'script.js' || path === 'index.html') return suites;
  if (path === 'style.css') return [...ui, 'collection'];
  if (path === 'online-battle-view.js') return [...ui, 'balance'];
  if (/^(?:chart|assets|artwork)\//.test(path) || /^[^/]+\.(?:css|m?js|html)$/.test(path)) return ui;
  if (/^(?:balance|tests\/pvp)\//.test(path) ||
      /^supabase\/migrations\/[^/]*squad_pvp[^/]*\.sql$/.test(path) ||
      /^tests\/(?:balance-check|battle-smoke|experience-economy|dashboard|simulation|campaign|squads|elements|field)\.test\.[cm]js$/.test(path)) return ['balance'];
  if (/^tests\/cross-device-[^/]+\.mjs$/.test(path)) return ['devices'];
  if (path === 'tests/borndex-browser.mjs') return ['borndex'];
  if (path === 'tests/onboarding-browser.mjs' || path === 'tests/quality-of-life-browser.mjs') return ['onboarding'];
  if (path === 'tests/collection-controls.test.mjs') return ['collection'];
  if (path === 'tests/squad-builder.test.mjs') return ['squad'];
  if (/^(?:docs\/.+|README|BETA_RELEASE|PVP_BETA)\.md$/.test(path) ||
      /^supabase\/(?:(?:migrations|patches)\/[^/]+\.sql|save-protection\.sql|functions\/[^/]+\/index\.ts)$/.test(path) ||
      /^tests\/(?:account-session|cloud-security|guardian-progression|scan-recovery|scanner-results|shared-name-safety)\.test\.mjs$/.test(path)) return [];
  return null;
}

export function select(paths) {
  if (!Array.isArray(paths) || !paths.length) return all();
  const result = Object.fromEntries(suites.map(key => [key, false]));
  for (const path of paths) {
    const keys = affected(path);
    if (!keys) return all();
    for (const key of keys) result[key] = true;
  }
  return result;
}

const git = args => new TextDecoder('utf-8', {fatal: true, ignoreBOM: true})
  .decode(execFileSync('git', args, {maxBuffer: 8 * 1024 * 1024}));

export function selectMerge(base, head, run = git) {
  if (![base, head].every(sha => /^[a-f0-9]{40}$/.test(sha)) || base === head) return all();
  try {
    if (run(['show', '-s', '--format=%P', 'HEAD']).trim() !== `${base} ${head}`) return all();
    // Compare the tested merge tree with its base. Include both sides of renames.
    const diff = run(['diff', '--name-only', '--no-renames', '-z', 'HEAD^1', 'HEAD']);
    return diff.endsWith('\0') ? select(diff.slice(0, -1).split('\0')) : all();
  } catch {
    console.warn('Could not verify the merge diff. Running every suite.');
    return all();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {EXPECTED_BASE, EXPECTED_HEAD, GITHUB_OUTPUT} = process.env;
  const plan = selectMerge(EXPECTED_BASE, EXPECTED_HEAD);
  appendFileSync(GITHUB_OUTPUT, Object.entries(plan).map(([k, v]) => `${k}=${v}\n`).join(''));
}
