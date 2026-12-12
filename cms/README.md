# Portfolio CMS

CMS sederhana untuk mengatur project di halaman **Work** portfolio Alfin Dwiyanto.

- Tambah, edit, hapus project (judul, kategori, role, lokasi, tahun, credits, link, 2 blok deskripsi, gambar)
- Atur urutan project dan urutan gambar dengan drag & drop (atau tombol panah)
- Gambar JPG/PNG otomatis dikompres ke WebP (maks 2400px); GIF tetap animasi

## Cara kerja

CMS tidak punya database. Saat kamu menyimpan, CMS membuat **satu commit** ke repo
`alfindwiyanto200-cyber/Portofolio-Alfin-dwiyanto` lewat GitHub API:

- data → `src/data/projects.json`
- gambar baru → `public/uploads/<id-project>/...`

Vercel mendeteksi commit itu dan men-deploy ulang portfolio otomatis (±1–2 menit).

## Login

Pakai **GitHub fine-grained token** (sekali buat, simpan di browser):

1. https://github.com/settings/personal-access-tokens/new
2. Repository access → *Only select repositories* → `Portofolio-Alfin-dwiyanto`
3. Permissions → **Contents: Read and write**
4. Generate, salin, tempel di halaman login CMS

Token hanya disimpan di `localStorage` browser kamu. Klik **Keluar** untuk menghapusnya.

## Menjalankan lokal

```bash
cd cms
npm install
npm run dev          # http://localhost:5174 (pakai token asli)
```

Mode demo (GitHub palsu, tidak mengubah repo apa pun):

```powershell
$env:VITE_MOCK="1"; npm run dev
```

## Deploy ke Vercel (project terpisah)

1. Vercel → **Add New → Project** → import repo `Portofolio-Alfin-dwiyanto` (repo yang sama).
2. **Root Directory** → `cms`. Framework preset: **Vite**.
3. (Opsional) Environment Variable `VITE_SITE_URL` = alamat portfolio, misal `https://alfindwiyanto.vercel.app`
   agar tombol "Lihat" / "Buka website" muncul.
4. Deploy. Beri nama project misal `cms-alfin` → `cms-alfin.vercel.app`.

`cms/vercel.json` membuat project CMS hanya build ulang kalau folder `cms/` berubah,
dan `vercel.json` di root membuat portfolio **tidak** build ulang kalau yang berubah hanya `cms/`.
