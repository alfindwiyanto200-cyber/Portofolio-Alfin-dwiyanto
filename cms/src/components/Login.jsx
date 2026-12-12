import { useState } from 'react';
import { CONFIG } from '../config';
import { GitHub } from '../github';

const TOKEN_URL =
  'https://github.com/settings/personal-access-tokens/new';

export default function Login({ onLogin }) {
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const t = token.trim();
    if (!t) return;
    setLoading(true);
    setError('');
    try {
      const gh = new GitHub(t);
      const user = await gh.getUser();
      await gh.readProjects(); // confirms access to the portfolio repo
      onLogin(t, user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={submit}>
        <p className="eyebrow">Portfolio CMS</p>
        <h1>Masuk</h1>
        <p className="muted">
          CMS ini menyimpan perubahan langsung ke repo GitHub{' '}
          <code>{CONFIG.owner}/{CONFIG.repo}</code>. Vercel akan otomatis
          memperbarui website setelah kamu menyimpan.
        </p>

        <label className="field">
          <span>GitHub Access Token</span>
          <input
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="github_pat_..."
            autoFocus
            autoComplete="off"
          />
        </label>

        {error && <div className="alert error">{error}</div>}

        <button className="btn primary block" disabled={loading || !token.trim()}>
          {loading ? 'Memeriksa…' : 'Masuk'}
        </button>

        <details className="help">
          <summary>Cara membuat token (sekali saja)</summary>
          <ol>
            <li>
              Buka{' '}
              <a href={TOKEN_URL} target="_blank" rel="noreferrer">
                GitHub → Fine-grained token baru
              </a>
              .
            </li>
            <li>Isi nama, misal <em>Portfolio CMS</em>, dan pilih masa berlaku.</li>
            <li>
              <b>Repository access</b> → <em>Only select repositories</em> →
              pilih <code>{CONFIG.repo}</code>.
            </li>
            <li>
              <b>Permissions</b> → <b>Contents</b> → <em>Read and write</em>.
            </li>
            <li>Klik <em>Generate token</em>, salin, lalu tempel di atas.</li>
          </ol>
          <p className="muted small">
            Token hanya disimpan di browser ini. Jangan bagikan ke siapa pun.
          </p>
        </details>
      </form>
    </div>
  );
}
