import { useMemo, useRef, useState } from 'react';
import { CATEGORIES } from '../config';
import { isSupportedMediaFile, prepareImage } from '../image';
import { RepoImage, isVideoPath, move, slugify, useDragReorder } from '../shared';

const EMPTY = {
  id: '',
  title: '',
  category: 'design',
  role: '',
  credits: 'Design: ALFIN DWIYANTO',
  location: '',
  year: String(new Date().getFullYear()),
  liveLink: '',
  description: '',
  descriptionSecondary: '',
};

let keySeq = 0;
const nextKey = () => `img-${++keySeq}`;

function slotLabel(i) {
  if (i === 0) return 'Hero';
  if (i <= 3) return `Grid ${i}`;
  return 'Bawah';
}

export default function ProjectForm({ project, allIds, busy, onCancel, onSave }) {
  const isNew = !project;
  const initialFields = useMemo(() => ({ ...EMPTY, ...(project || {}) }), [project]);
  const initialImages = useMemo(
    () => (project?.images || []).map((path) => ({ key: nextKey(), path })),
    [project]
  );

  const [fields, setFields] = useState(initialFields);
  const [idTouched, setIdTouched] = useState(!isNew);
  const [images, setImages] = useState(initialImages);
  const [processing, setProcessing] = useState('');
  const [errors, setErrors] = useState([]);
  const [dropActive, setDropActive] = useState(false);
  const fileInput = useRef(null);
  const bindImage = useDragReorder(images, setImages);

  const dirty =
    JSON.stringify(fields) !== JSON.stringify(initialFields) ||
    images.map((i) => i.key).join() !== initialImages.map((i) => i.key).join();

  const set = (name) => (e) => {
    const value = e.target.value;
    setFields((f) => {
      const next = { ...f, [name]: value };
      if (name === 'title' && isNew && !idTouched) next.id = slugify(value);
      return next;
    });
  };

  const addFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter(isSupportedMediaFile);
    if (!files.length) return;
    const problems = [];
    for (let i = 0; i < files.length; i++) {
      setProcessing(`Memproses media ${i + 1}/${files.length}…`);
      try {
        const upload = await prepareImage(files[i]);
        setImages((list) => [...list, { key: nextKey(), upload, name: files[i].name }]);
      } catch (err) {
        problems.push(err.message);
      }
    }
    setProcessing('');
    if (problems.length) setErrors(problems);
  };

  const validate = () => {
    const errs = [];
    if (!fields.title.trim()) errs.push('Judul wajib diisi.');
    if (!fields.id.trim()) errs.push('ID / URL wajib diisi.');
    else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(fields.id)) errs.push('ID hanya boleh huruf kecil, angka, dan tanda "-".');
    else if (isNew && allIds.includes(fields.id)) errs.push(`ID "${fields.id}" sudah dipakai project lain.`);
    if (!images.length) errs.push('Tambahkan minimal 1 gambar atau video.');
    return errs;
  };

  const submit = (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (errs.length) return;
    const clean = Object.fromEntries(
      Object.entries(fields).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])
    );
    onSave(clean, images);
  };

  const cancel = () => {
    if (dirty && !confirm('Perubahan belum disimpan. Yakin keluar?')) return;
    onCancel();
  };

  return (
    <form onSubmit={submit} className="form">
      <div className="page-head">
        <div>
          <button type="button" className="link" onClick={cancel}>← Kembali ke daftar</button>
          <h1>{isNew ? 'Project baru' : `Edit: ${project.title}`}</h1>
        </div>
      </div>

      {errors.length > 0 && (
        <div className="alert error">
          {errors.map((m, i) => <div key={i}>{m}</div>)}
        </div>
      )}

      <div className="card">
        <h2>Informasi</h2>
        <div className="grid-2">
          <label className="field">
            <span>Judul *</span>
            <input value={fields.title} onChange={set('title')} placeholder="Nama klien / project" />
          </label>
          <label className="field">
            <span>ID / URL *</span>
            <input
              value={fields.id}
              onChange={(e) => { setIdTouched(true); set('id')({ target: { value: slugify(e.target.value) } }); }}
              disabled={!isNew}
              placeholder="nama-project"
            />
            <small className="muted">
              {isNew ? 'Dipakai di alamat: /project?id=' + (fields.id || '…') : 'ID tidak bisa diubah agar link lama tidak rusak.'}
            </small>
          </label>
          <label className="field">
            <span>Kategori</span>
            <select value={fields.category} onChange={set('category')}>
              {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Role / Services</span>
            <input value={fields.role} onChange={set('role')} placeholder="BRAND IDENTITY & Design" />
          </label>
          <label className="field">
            <span>Lokasi</span>
            <input value={fields.location} onChange={set('location')} placeholder="Bandung, Indonesia" />
          </label>
          <label className="field">
            <span>Tahun</span>
            <input value={fields.year} onChange={set('year')} placeholder="2026" inputMode="numeric" />
          </label>
          <label className="field">
            <span>Credits</span>
            <input value={fields.credits} onChange={set('credits')} placeholder="Design: ALFIN DWIYANTO" />
          </label>
          <label className="field">
            <span>Link live site (opsional)</span>
            <input value={fields.liveLink} onChange={set('liveLink')} placeholder="https://…" type="url" />
          </label>
        </div>
      </div>

      <div className="card">
        <h2>Deskripsi</h2>
        <p className="muted small">Pisahkan paragraf dengan satu baris kosong.</p>
        <label className="field">
          <span>Teks 1 — tampil di bawah gambar Hero</span>
          <textarea rows={8} value={fields.description} onChange={set('description')} />
        </label>
        <label className="field">
          <span>Teks 2 — tampil di bawah grid 3 gambar</span>
          <textarea rows={6} value={fields.descriptionSecondary} onChange={set('descriptionSecondary')} />
        </label>
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h2>Gambar & Video <span className="count">{images.length}</span></h2>
            <p className="muted small">
              Urutan menentukan posisi: #1 Hero · #2–4 Grid 3 kolom · #5 dst. di bawah. Geser untuk mengatur urutan.
              JPG/PNG otomatis dikompres ke WebP; GIF & video MP4 pendek (maks 25 MB) diupload apa adanya.
            </p>
          </div>
          <button type="button" className="btn" onClick={() => fileInput.current?.click()} disabled={busy || !!processing}>
            + Tambah media
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="image/*,video/mp4,video/webm"
            multiple
            hidden
            onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }}
          />
        </div>

        <div
          className={`image-grid ${dropActive ? 'drop-active' : ''}`}
          onDragOver={(e) => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setDropActive(true); } }}
          onDragLeave={() => setDropActive(false)}
          onDrop={(e) => {
            if (!e.dataTransfer.files?.length) return;
            e.preventDefault();
            setDropActive(false);
            addFiles(e.dataTransfer.files);
          }}
        >
          {images.map((img, i) => {
            const isVid = Boolean(img.upload?.isVideo || isVideoPath(img.path));
            return (
              <div key={img.key} className="image-tile" {...(busy ? {} : bindImage(i))}>
                <RepoImage path={img.path} previewUrl={img.upload?.previewUrl} isVideo={isVid} alt="" />
                <span className={`slot slot-${i === 0 ? 'hero' : i <= 3 ? 'grid' : 'rest'}`}>
                  #{i + 1} {slotLabel(i)}{isVid ? ' · MP4' : ''}
                </span>
                {img.upload && <span className="badge-new">Baru · {img.upload.sizeKB} KB</span>}
                <div className="tile-actions">
                  <button type="button" className="icon" onClick={() => setImages(move(images, i, i - 1))} disabled={i === 0} aria-label="Geser kiri">←</button>
                  <button type="button" className="icon" onClick={() => setImages(move(images, i, i + 1))} disabled={i === images.length - 1} aria-label="Geser kanan">→</button>
                  <button type="button" className="icon danger" onClick={() => setImages(images.filter((x) => x.key !== img.key))} aria-label="Hapus media">✕</button>
                </div>
              </div>
            );
          })}
          <button
            type="button"
            className="image-add"
            onClick={() => fileInput.current?.click()}
            disabled={busy || !!processing}
          >
            {processing || 'Klik atau seret gambar / MP4 ke sini'}
          </button>
        </div>
      </div>

      <div className="savebar sticky">
        <span className="muted">{dirty ? 'Ada perubahan yang belum disimpan.' : 'Tidak ada perubahan.'}</span>
        <div className="row">
          <button type="button" className="btn ghost" onClick={cancel} disabled={busy}>Batal</button>
          <button className="btn primary" disabled={busy || !!processing || (!isNew && !dirty)}>
            {busy ? 'Menyimpan…' : isNew ? 'Simpan & publikasikan' : 'Simpan perubahan'}
          </button>
        </div>
      </div>
    </form>
  );
}
