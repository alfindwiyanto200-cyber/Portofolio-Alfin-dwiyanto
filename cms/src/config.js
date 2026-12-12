// Where the portfolio content lives. Override with VITE_* env vars if the repo ever moves.
const env = import.meta.env || {};

export const CONFIG = {
  owner: env.VITE_GITHUB_OWNER || 'alfindwiyanto200-cyber',
  repo: env.VITE_GITHUB_REPO || 'Portofolio-Alfin-dwiyanto',
  branch: env.VITE_GITHUB_BRANCH || 'main',
  // JSON file the portfolio imports at build time
  dataPath: 'src/data/projects.json',
  // Static folder of the portfolio (served from the site root)
  publicDir: 'public',
  // New uploads go to public/uploads/<project-id>/...
  uploadDir: 'uploads',
  // Live portfolio URL, used for "Lihat di website" links (optional)
  siteUrl: (env.VITE_SITE_URL || '').replace(/\/$/, ''),
};

export const CATEGORIES = [
  { value: 'design', label: 'Design' },
  { value: 'foto-produk', label: 'Foto Produk' },
];
