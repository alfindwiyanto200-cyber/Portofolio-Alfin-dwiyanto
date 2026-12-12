// DEV ONLY: fake GitHub API so the CMS can be tried without a token or touching the real repo.
// Enabled with `VITE_MOCK=1 npm run dev`. Never included in production builds.
import seed from '../../src/data/projects.json';

const files = new Map([['src/data/projects.json', JSON.stringify(seed, null, 2)]]);
let commitCount = 0;
let refSha = 'sha0';
const blobs = new Map();
window.__mockCommits = [];

const colors = ['#455ce9', '#30a46c', '#e5484d', '#f5a524', '#8e4ec6', '#12a594'];
const placeholder = (name) => {
  const c = colors[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % colors.length];
  return new Blob([
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500"><rect width="100%" height="100%" fill="${c}"/><text x="50%" y="50%" fill="#fff" font-family="sans-serif" font-size="22" text-anchor="middle">${name.split('/').pop()}</text></svg>`,
  ], { type: 'image/svg+xml' });
};

const b64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const unb64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));

const realFetch = window.fetch.bind(window);
window.fetch = async (url, opts = {}) => {
  if (!String(url).startsWith('https://api.github.com')) return realFetch(url, opts);
  await new Promise((r) => setTimeout(r, 250));
  const u = new URL(url);
  const method = opts.method || 'GET';
  const body = opts.body ? JSON.parse(opts.body) : null;
  const res = (data, status = 200) => new Response(data instanceof Blob ? data : JSON.stringify(data), { status });
  const p = u.pathname.replace(/^\/repos\/[^/]+\/[^/]+/, '');

  if (u.pathname === '/user') return res({ login: 'alfin-demo', avatar_url: '' });
  if (p.startsWith('/contents/')) {
    const path = decodeURIComponent(p.slice('/contents/'.length));
    if (opts.headers?.Accept === 'application/vnd.github.raw') {
      return res(files.has(path) ? new Blob([Uint8Array.from(atob(files.get(path)), (c) => c.charCodeAt(0))]) : placeholder(path));
    }
    if (!files.has(path)) return res({ message: 'Not Found' }, 404);
    return res({ content: b64(files.get(path)) });
  }
  if (p === '/git/ref/heads/main') return res({ object: { sha: refSha } });
  if (p.startsWith('/git/commits/')) return res({ tree: { sha: 'tree-' + refSha } });
  if (p.startsWith('/git/trees/') && method === 'GET') {
    return res({ tree: [...files.keys()].map((path) => ({ path })) });
  }
  if (p === '/git/blobs') { const sha = 'blob' + blobs.size; blobs.set(sha, body.content); return res({ sha }); }
  if (p === '/git/trees') { window.__pendingTree = body.tree; return res({ sha: 'newtree' }); }
  if (p === '/git/commits') { commitCount++; return res({ sha: 'sha' + commitCount }); }
  if (p === '/git/refs/heads/main') {
    for (const t of window.__pendingTree) {
      if (t.sha === null) files.delete(t.path);
      else if (t.path.endsWith('.json')) files.set(t.path, unb64(blobs.get(t.sha)));
      else files.set(t.path, blobs.get(t.sha)); // keep binary as base64
    }
    window.__mockCommits.push(window.__pendingTree.map((t) => (t.sha === null ? 'DELETE ' : 'WRITE ') + t.path));
    refSha = body.sha;
    return res({});
  }
  return res({ message: 'Not Found' }, 404);
};

if (!localStorage.getItem('portfolio_cms_token')) localStorage.setItem('portfolio_cms_token', 'mock-token');
console.info('[CMS] Mock GitHub API active');
