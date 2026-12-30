import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {copyFileSync, lstatSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const origin = 'https://scanbornmonsters.com';
const pages = new Set(['index','account','balance','beta','beta-feedback','age-return','checkout-return','club-blocking',
  'families','gifts','player-blocking','player-safety','privacy'].map(name => name + '.html'));

// Only tracked static files can enter the upload. Never include a server function.
export function isPublicFile(path) {
  if (!/^[\w-][\w./-]*$/.test(path) || path.split('/').some(p => !p || p.startsWith('.'))) return false;
  if (/(?:^|\/)(?:node_modules|tests?)\/|\.(?:test|spec)\.|^_/.test(path)) return false;
  return pages.has(path) || /^[\w-]+\.(?:m?js|css|svg|png)$/.test(path) ||
    /^sandbox\/checkout\.(?:html|css|mjs)$/.test(path) ||
    /^(?:assets|artwork)\/.+\.(?:png|webp|jpg|mp3|mp4|svg|ttf|js)$/.test(path) ||
    path === 'assets/seeker/end/OFL.txt' ||
    /^chart\/.+\.(?:html|css|js|png)$/.test(path) ||
    /^balance\/(?:dashboard(?:-data)?\.mjs|dashboard\.css|[\w-]+\/[\w-]+\.csv)$/.test(path);
}

function replaceOnce(text, before, after) {
  assert.ok(text.includes(before) && text.indexOf(before) === text.lastIndexOf(before),
    'Review the Cloudflare adaptation for ' + before);
  return text.replace(before, () => after);
}

function adapt(path, html) {
  if (path === 'index.html') {
    const packs = html.match(/<details id="stPacks">([\s\S]*?)<\/details>/)?.[1] || '';
    assert.match(packs, /Real-money purchases are disabled/);
    assert.doesNotMatch(packs, /<(?:a|button|input|form|iframe)\b/i);
    return replaceOnce(html, 'https://caint1994.github.io/monster-hunter-game/assets/beta/cover.jpg',
      origin + '/assets/beta/cover.jpg');
  }
  if (path === 'privacy.html') {
    html = replaceOnce(html, 'GitHub Pages delivers the website and assets; its hosting service receives web requests.',
      'Cloudflare Pages delivers the website and assets and receives web requests.');
    return replaceOnce(html, 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub\'s privacy statement',
      'https://www.cloudflare.com/privacypolicy/">Cloudflare’s privacy policy');
  }
  if (path === 'account.html') {
    // Keep legacy GitHub builds intact. Never start auth or forward a callback from a preview.
    assert.ok(html.includes('"' + origin + '/account.html"'));
    const start = 'try {\n const {createClient}=';
    return replaceOnce(html, start, `if (pageUrl.origin !== "${origin}") {
 document.querySelector('main').innerHTML = '<h1>Guest preview</h1><p>Preview progress stays in this browser. Sign in on the live site to use your account.</p><p><a href="/?guest=1">Play as guest</a> · <a href="${origin}/account.html" rel="noreferrer">Open live sign-in</a></p>';
} else ${start}`);
  }
  return html;
}

function headers(cloud) {
  const service = cloud.match(/const url = "(https:\/\/[a-z0-9]+\.supabase\.co)"/)?.[1];
  assert.ok(service && cloud.includes('/rest/v1/rpc/scanborn_guest_roll'), 'Check the guest scanner endpoint');
  const preview = `  X-Robots-Tag: noindex
  Content-Security-Policy: connect-src 'self' ${service}/rest/v1/rpc/scanborn_first_hunt_v2 ${service}/rest/v1/rpc/scanborn_guest_roll; form-action 'none'`;
  return `/*
  Permissions-Policy: camera=(self), microphone=(), geolocation=()
  Referrer-Policy: no-referrer
  X-Frame-Options: SAMEORIGIN
  X-Content-Type-Options: nosniff

/account
  Cache-Control: no-store

/age-return
  Cache-Control: no-store
  X-Robots-Tag: noindex, nofollow
  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'

/checkout-return
  Cache-Control: no-store
  X-Robots-Tag: noindex, nofollow
  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'

/sandbox/*
  Cache-Control: no-store
  X-Robots-Tag: noindex, nofollow
  Content-Security-Policy: default-src 'self'; script-src 'self' https://cdn.jsdelivr.net; connect-src 'self' ${service}; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'none'

https://:project.pages.dev/*
${preview}

https://:version.:project.pages.dev/*
${preview}
`;
}

export function build(output = join(root, 'dist')) {
  const git = (...args) => execFileSync('git', args, {cwd:root, encoding:'utf8'});
  const read = path => readFileSync(join(root,path), 'utf8');
  assert.equal('https://' + read('CNAME').trim(), origin, 'Keep the existing save origin');
  const commit = git('rev-parse','HEAD').trim();
  assert.match(commit, /^[a-f0-9]{40}$/);
  const paths = git('ls-files','-z').split('\0').filter(isPublicFile);
  const files = new Set(paths);
  for (const path of [...pages,'script.js','chart/index.html','chart/launcher.js','cloud-save.mjs',
    'sandbox/checkout.html','sandbox/checkout.mjs','sandbox/checkout.css',
    'age-return.js','checkout-return.mjs','checkout-return.css',
    'story-save.mjs','account-session.mjs','seeker-tokens.js','scanner-encounter.js','assets/beta/cover.jpg']) {
    assert.ok(files.has(path), 'Missing ' + path);
  }
  const extras = new Map([
    ['_headers', headers(read('cloud-save.mjs'))],
    // Keep public profile links easy to type. These are fixed, same-site destinations.
    ['_redirects', ['tiktok', 'instagram', 'youtube'].map(name =>
      '/' + name + ' /?via=' + name + ' 302\n/' + name + '/ /?via=' + name + ' 302\n').join('')],
    ['release.json', JSON.stringify({commit})+'\n'],
    ['404.html', '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Scanborn</title><h1>Page not found</h1><a href="/">Return to Scanborn</a></html>']
  ]);
  assert.ok(files.size + extras.size <= 20000, 'Review the Pages file count');
  // Require a new output directory. Stale files from another build must never ship.
  mkdirSync(output);
  let largest = 0;
  for (const path of paths) {
    const src = join(root,path), dest = join(output,path);
    const stat = lstatSync(src);
    assert.ok(stat.isFile() && stat.size > 0 && stat.size <= 25 * 1024 ** 2, 'Invalid Pages asset ' + path);
    largest = Math.max(largest, stat.size);
    mkdirSync(dirname(dest), {recursive:true});
    if (path.endsWith('.html')) {
      const html = adapt(path, read(path));
      for (const [,ref] of html.matchAll(/<(?:link|script|img|a|video|source)\b[^>]*?\b(?:src|href|poster)=["']([^"']+)["']/gi)) {
        const url = new URL(ref, origin + '/' + path);
        if (url.origin !== origin) continue;
        const target = url.pathname.slice(1) + (url.pathname.endsWith('/') ? 'index.html' : '');
        assert.ok(files.has(target), path + ' refers to missing ' + target);
      }
      writeFileSync(dest,html);
    } else {
      copyFileSync(src,dest);
    }
  }
  for (const [path, text] of extras) writeFileSync(join(output,path), text);
  console.log('Scanborn Pages build', commit, files.size + extras.size, 'files, largest source', largest, 'bytes');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) build();
