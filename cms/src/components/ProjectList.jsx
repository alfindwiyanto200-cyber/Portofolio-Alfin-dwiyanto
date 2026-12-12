import { useEffect, useState } from 'react';
import { CATEGORIES, CONFIG } from '../config';
import { RepoImage, categoryLabel, move, useDragReorder } from '../shared';

export default function ProjectList({ projects, busy, onNew, onEdit, onDelete, onSaveOrder }) {
  const [order, setOrder] = useState(projects);
  const [filter, setFilter] = useState('all');

  useEffect(() => setOrder(projects), [projects]);

  const orderChanged = order.map((p) => p.id).join() !== projects.map((p) => p.id).join();
  const bind = useDragReorder(order, setOrder);
  const canReorder = filter === 'all';
  const visible = canReorder ? order : order.filter((p) => p.category === filter);

  return (
    <section>
      <div className="page-head">
        <div>
          <p className="eyebrow">Halaman Work</p>
          <h1>Projects <span className="count">{projects.length}</span></h1>
        </div>
        <button className="btn primary" onClick={onNew} disabled={busy}>+ Tambah project</button>
      </div>

      <div className="toolbar">
        <div className="chips">
          {[{ value: 'all', label: 'Semua' }, ...CATEGORIES].map((c) => (
            <button
              key={c.value}
              className={`chip ${filter === c.value ? 'active' : ''}`}
              onClick={() => setFilter(c.value)}
            >
              {c.label}
              <sup>{c.value === 'all' ? order.length : order.filter((p) => p.category === c.value).length}</sup>
            </button>
          ))}
        </div>
        <p className="muted small">
          {canReorder
            ? 'Geser baris (atau pakai tombol ↑ ↓) untuk mengatur urutan di website.'
            : 'Pilih "Semua" untuk mengatur urutan.'}
        </p>
      </div>

      {orderChanged && (
        <div className="savebar">
          <span>Urutan berubah dan belum disimpan.</span>
          <div className="row">
            <button className="btn ghost" onClick={() => setOrder(projects)} disabled={busy}>Batalkan</button>
            <button className="btn primary" onClick={() => onSaveOrder(order)} disabled={busy}>
              {busy ? 'Menyimpan…' : 'Simpan urutan'}
            </button>
          </div>
        </div>
      )}

      {visible.length === 0 ? (
        <div className="empty">Belum ada project. Klik “Tambah project” untuk mulai.</div>
      ) : (
        <ul className="project-list">
          {visible.map((p) => {
            const index = order.indexOf(p);
            return (
              <li key={p.id} className="project-row" {...(canReorder && !busy ? bind(index) : {})}>
                {canReorder && (
                  <div className="reorder">
                    <span className="handle" title="Geser">⋮⋮</span>
                    <button className="icon" onClick={() => setOrder(move(order, index, index - 1))} disabled={index === 0 || busy} aria-label="Naik">↑</button>
                    <button className="icon" onClick={() => setOrder(move(order, index, index + 1))} disabled={index === order.length - 1 || busy} aria-label="Turun">↓</button>
                  </div>
                )}
                <div className="thumb">
                  {p.images?.[0] ? <RepoImage path={p.images[0]} alt={p.title} /> : <div className="img-fallback">–</div>}
                </div>
                <div className="info">
                  <strong>{p.title}</strong>
                  <span className="muted small">
                    {categoryLabel(p.category, CATEGORIES)} · {p.location || '-'} · {p.year || '-'} · {p.images?.length || 0} gambar
                  </span>
                </div>
                <div className="actions">
                  {CONFIG.siteUrl && (
                    <a className="btn ghost small" href={`${CONFIG.siteUrl}/project?id=${p.id}`} target="_blank" rel="noreferrer">Lihat</a>
                  )}
                  <button className="btn small" onClick={() => onEdit(p.id)} disabled={busy}>Edit</button>
                  <button className="btn danger small" onClick={() => onDelete(p)} disabled={busy}>Hapus</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
