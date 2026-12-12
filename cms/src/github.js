import { CONFIG } from './config.js';

const API = 'https://api.github.com';

// ---------- base64 helpers (UTF-8 safe) ----------
export function bytesToBase64(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function textToBase64(text) {
  return bytesToBase64(new TextEncoder().encode(text));
}

export function base64ToText(b64) {
  const binary = atob(b64.replace(/\s/g, ''));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

const encodePath = (p) => p.split('/').map(encodeURIComponent).join('/');

// Site path ("/uploads/x.webp") -> repo path ("public/uploads/x.webp")
export const sitePathToRepoPath = (sitePath) =>
  `${CONFIG.publicDir}/${sitePath.replace(/^\/+/, '')}`;

export class GitHubError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export class GitHub {
  constructor(token) {
    this.token = token;
    this.repoBase = `/repos/${CONFIG.owner}/${CONFIG.repo}`;
  }

  async request(path, { method = 'GET', body, accept, raw = false } = {}) {
    const res = await fetch(`${API}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${this.token}`,
        Accept: accept || 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });

    if (!res.ok) {
      let message = `GitHub error ${res.status}`;
      try {
        const data = await res.json();
        if (data.message) message = data.message;
      } catch { /* ignore */ }
      if (res.status === 401) message = 'Token tidak valid atau sudah kedaluwarsa.';
      if (res.status === 403 && /permission|Resource not accessible/i.test(message)) {
        message = 'Token tidak punya izin "Contents: Read and write" untuk repo ini.';
      }
      if (res.status === 404) message = `Tidak ditemukan (${path}). Pastikan token punya akses ke repo ${CONFIG.owner}/${CONFIG.repo}.`;
      throw new GitHubError(message, res.status);
    }
    if (raw) return res.blob();
    if (res.status === 204) return null;
    return res.json();
  }

  getUser() {
    return this.request('/user');
  }

  /** Reads projects.json from the repo. */
  async readProjects() {
    const file = await this.request(
      `${this.repoBase}/contents/${encodePath(CONFIG.dataPath)}?ref=${CONFIG.branch}`
    );
    const json = JSON.parse(base64ToText(file.content));
    return Array.isArray(json.projects) ? json.projects : [];
  }

  /** Downloads an image from the repo (works for public and private repos). */
  fetchImage(sitePath) {
    const repoPath = sitePathToRepoPath(sitePath);
    return this.request(
      `${this.repoBase}/contents/${encodePath(repoPath)}?ref=${CONFIG.branch}`,
      { accept: 'application/vnd.github.raw', raw: true }
    );
  }

  /**
   * Writes several files in ONE commit (so Vercel deploys only once).
   * files: [{ path, base64 }]  -> add / replace
   * deletes: [path]            -> remove (silently skipped if the file does not exist)
   */
  async commit({ files = [], deletes = [], message }) {
    const ref = await this.request(`${this.repoBase}/git/ref/heads/${CONFIG.branch}`);
    const parentSha = ref.object.sha;
    const parent = await this.request(`${this.repoBase}/git/commits/${parentSha}`);
    const baseTree = parent.tree.sha;

    const tree = [];

    for (const f of files) {
      const blob = await this.request(`${this.repoBase}/git/blobs`, {
        method: 'POST',
        body: { content: f.base64, encoding: 'base64' },
      });
      tree.push({ path: f.path, mode: '100644', type: 'blob', sha: blob.sha });
    }

    if (deletes.length) {
      const existing = await this.request(
        `${this.repoBase}/git/trees/${baseTree}?recursive=1`
      );
      const paths = new Set(existing.tree.map((t) => t.path));
      for (const p of deletes) {
        if (paths.has(p)) tree.push({ path: p, mode: '100644', type: 'blob', sha: null });
      }
    }

    if (!tree.length) return null;

    const newTree = await this.request(`${this.repoBase}/git/trees`, {
      method: 'POST',
      body: { base_tree: baseTree, tree },
    });
    const newCommit = await this.request(`${this.repoBase}/git/commits`, {
      method: 'POST',
      body: { message, tree: newTree.sha, parents: [parentSha] },
    });
    await this.request(`${this.repoBase}/git/refs/heads/${CONFIG.branch}`, {
      method: 'PATCH',
      body: { sha: newCommit.sha, force: false },
    });
    return newCommit.sha;
  }
}

/** Serialises the project list exactly like the portfolio expects. */
export function projectsToFile(projects) {
  return JSON.stringify({ projects }, null, 2) + '\n';
}
