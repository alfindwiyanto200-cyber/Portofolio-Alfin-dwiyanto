import { useCallback, useEffect, useMemo, useState } from 'react';
import { CONFIG } from './config';
import { GitHub, projectsToFile, sitePathToRepoPath, textToBase64 } from './github';
import { GitHubContext } from './shared';
import Login from './components/Login';
import ProjectList from './components/ProjectList';
import ProjectForm from './components/ProjectForm';

const TOKEN_KEY = 'portfolio_cms_token';

// Keeps projects.json tidy and predictable
function normalizeProject(p) {
  return {
    id: p.id,
    title: p.title || '',
    category: p.category || 'design',
    role: p.role || '',
    credits: p.credits || '',
    location: p.location || '',
    year: p.year || '',
    liveLink: p.liveLink || '',
    description: p.description || '',
    descriptionSecondary: p.descriptionSecondary || '',
    images: p.images || [],
  };
}

const isUpload = (path) => path.startsWith(`/${CONFIG.uploadDir}/`);

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [view, setView] = useState({ name: 'list' });
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  const gh = useMemo(() => (token ? new GitHub(token) : null), [token]);

  const showToast = (type, text) => {
    setToast({ type, text });
    if (type === 'success') setTimeout(() => setToast(null), 6000);
  };

  const load = useCallback(async () => {
    if (!gh) return;
    setLoading(true);
    setLoadError('');
    try {
      const [u, list] = await Promise.all([gh.getUser(), gh.readProjects()]);
      setUser(u);
      setProjects(list);
    } catch (err) {
      setLoadError(err.message);
      if (err.status === 401) logout();
    } finally {
      setLoading(false);
    }
  }, [gh]);

  useEffect(() => { load(); }, [load]);

  const login = (t, u) => {
    localStorage.setItem(TOKEN_KEY, t);
    setUser(u);
    setToken(t);
  };

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setToken('');
    setUser(null);
    setProjects([]);
    setView({ name: 'list' });
  }

  // Runs a change against the LATEST data in the repo, then commits once.
  const runCommit = async ({ change, files = [], deletes = [], message, success }) => {
    setBusy(true);
    setToast(null);
    try {
      const fresh = await gh.readProjects();
      const next = change(fresh).map(normalizeProject);
      await gh.commit({
        files: [...files, { path: CONFIG.dataPath, base64: textToBase64(projectsToFile(next)) }],
        deletes,
        message,
      });
      setProjects(next);
      showToast('success', success);
      return true;
    } catch (err) {
      showToast('error', `Gagal menyimpan: ${err.message}`);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const saveProject = async (fields, images, original) => {
    const stamp = Date.now();
    const files = [];
    const finalImages = images.map((img, i) => {
      if (img.path) return img.path;
      const sitePath = `/${CONFIG.uploadDir}/${fields.id}/${stamp}-${i + 1}.${img.upload.ext}`;
      files.push({ path: sitePathToRepoPath(sitePath), base64: img.upload.base64 });
      return sitePath;
    });

    const removed = (original?.images || []).filter((p) => !finalImages.includes(p) && isUpload(p));
    const project = { ...fields, images: finalImages };

    const ok = await runCommit({
      files,
      deletes: removed.map(sitePathToRepoPath),
      message: original ? `CMS: update project "${project.title}"` : `CMS: add project "${project.title}"`,
      success: original
        ? `“${project.title}” tersimpan. Website diperbarui otomatis dalam ±1–2 menit.`
        : `“${project.title}” ditambahkan di urutan teratas. Website diperbarui dalam ±1–2 menit.`,
      change: (list) => {
        if (!original) return [project, ...list.filter((p) => p.id !== project.id)];
        const idx = list.findIndex((p) => p.id === original.id);
        if (idx === -1) return [project, ...list];
        const copy = list.slice();
        copy[idx] = project;
        return copy;
      },
    });
    if (ok) setView({ name: 'list' });
  };

  const deleteProject = async (project) => {
    if (!confirm(`Hapus project “${project.title}” dari website?\n\nTindakan ini tidak bisa dibatalkan dari CMS.`)) return;
    await runCommit({
      deletes: (project.images || []).filter(isUpload).map(sitePathToRepoPath),
      message: `CMS: delete project "${project.title}"`,
      success: `“${project.title}” dihapus. Website diperbarui dalam ±1–2 menit.`,
      change: (list) => list.filter((p) => p.id !== project.id),
    });
  };

  const saveOrder = async (ordered) => {
    const ids = ordered.map((p) => p.id);
    await runCommit({
      message: 'CMS: reorder projects',
      success: 'Urutan tersimpan. Website diperbarui dalam ±1–2 menit.',
      change: (list) => {
        const byId = new Map(list.map((p) => [p.id, p]));
        const sorted = ids.filter((id) => byId.has(id)).map((id) => byId.get(id));
        const extra = list.filter((p) => !ids.includes(p.id));
        return [...sorted, ...extra];
      },
    });
  };

  if (!token) return <Login onLogin={login} />;

  const editing = view.name === 'edit' ? projects.find((p) => p.id === view.id) : null;

  return (
    <GitHubContext.Provider value={gh}>
      <header className="topbar">
        <div className="brand">
          <span className="dot" /> Portfolio CMS
        </div>
        <div className="row">
          {CONFIG.siteUrl && (
            <a className="btn ghost small" href={CONFIG.siteUrl} target="_blank" rel="noreferrer">Buka website ↗</a>
          )}
          {user && (
            <span className="user">
              {user.avatar_url && <img src={user.avatar_url} alt="" />}
              {user.login}
            </span>
          )}
          <button className="btn ghost small" onClick={logout}>Keluar</button>
        </div>
      </header>

      <main className="container">
        {toast && (
          <div className={`alert ${toast.type}`} onClick={() => setToast(null)} role="status">
            {toast.text}
          </div>
        )}

        {loading && !projects.length ? (
          <div className="empty">Memuat data…</div>
        ) : loadError ? (
          <div className="alert error">
            {loadError} <button className="btn small" onClick={load}>Coba lagi</button>
          </div>
        ) : view.name === 'list' || (view.name === 'edit' && !editing) ? (
          <ProjectList
            projects={projects}
            busy={busy}
            onNew={() => setView({ name: 'new' })}
            onEdit={(id) => setView({ name: 'edit', id })}
            onDelete={deleteProject}
            onSaveOrder={saveOrder}
          />
        ) : (
          <ProjectForm
            key={view.name === 'edit' ? view.id : 'new'}
            project={editing}
            allIds={projects.map((p) => p.id)}
            busy={busy}
            onCancel={() => setView({ name: 'list' })}
            onSave={(fields, images) => saveProject(fields, images, editing)}
          />
        )}
      </main>
    </GitHubContext.Provider>
  );
}
