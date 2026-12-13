import { createContext, useContext, useEffect, useState } from 'react';

// ---------- GitHub client context ----------
export const GitHubContext = createContext(null);
export const useGitHub = () => useContext(GitHubContext);

// ---------- Repo image (loaded through the API, cached) ----------
const imageCache = new Map(); // sitePath -> Promise<objectURL>

export function clearImageCache(paths) {
  for (const p of paths) imageCache.delete(p);
}

export const isVideoPath = (p) => /\.(mp4|webm|mov)(\?.*)?$/i.test(p || '');

export function RepoImage({ path, previewUrl, isVideo, alt = '', className = '' }) {
  const gh = useGitHub();
  const [src, setSrc] = useState(previewUrl || null);
  const [failed, setFailed] = useState(false);
  const video = Boolean(isVideo || isVideoPath(path));

  useEffect(() => {
    if (previewUrl) { setSrc(previewUrl); return; }
    if (!path || !gh) return;
    let alive = true;
    setFailed(false);
    if (!imageCache.has(path)) {
      imageCache.set(
        path,
        gh.fetchImage(path).then((b) => {
          const typed = video && !b.type ? new Blob([b], { type: 'video/mp4' }) : b;
          return URL.createObjectURL(typed);
        })
      );
    }
    imageCache.get(path)
      .then((url) => alive && setSrc(url))
      .catch(() => {
        imageCache.delete(path);
        if (alive) setFailed(true);
      });
    return () => { alive = false; };
  }, [path, previewUrl, gh, video]);

  if (failed) return <div className={`img-fallback ${className}`} title={path}>?</div>;
  if (!src) return <div className={`img-loading ${className}`} />;
  if (video) {
    return (
      <video
        src={src}
        autoPlay
        loop
        muted
        playsInline
        className={className}
      />
    );
  }
  return <img src={src} alt={alt} className={className} draggable={false} />;
}

// ---------- Drag & drop reorder (plus arrow buttons for touch) ----------
export function move(list, from, to) {
  if (to < 0 || to >= list.length || from === to) return list;
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function useDragReorder(list, setList) {
  const [dragIndex, setDragIndex] = useState(null);

  const bind = (index) => ({
    draggable: true,
    onDragStart: (e) => {
      setDragIndex(index);
      e.dataTransfer.effectAllowed = 'move';
    },
    onDragOver: (e) => {
      e.preventDefault();
      if (dragIndex === null || dragIndex === index) return;
      setList(move(list, dragIndex, index));
      setDragIndex(index);
    },
    onDragEnd: () => setDragIndex(null),
    onDrop: (e) => e.preventDefault(),
    'data-dragging': dragIndex === index ? 'true' : undefined,
  });

  return bind;
}

// ---------- misc ----------
export function slugify(text) {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export function categoryLabel(value, categories) {
  return categories.find((c) => c.value === value)?.label || value || '-';
}
