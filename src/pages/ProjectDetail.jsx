import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { PROJECT_DATA } from '../data/projects';
import useScrollReveal from '../hooks/useScrollReveal';

const isVideo = (src) => /\.(mp4|webm|mov)(\?.*)?$/i.test(src || '');

function MediaItem({ src, alt, className = '', style }) {
  if (isVideo(src)) {
    return (
      <video
        src={src}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        className={className}
        style={style}
      />
    );
  }
  return <img src={src} alt={alt} className={className} style={style} />;
}

/**
 * Right-column editorial order:
 *   [Hero image] → [Text block 1] → [3-column grid] → [Text block 2] → [Remaining images stacked]
 */

export default function ProjectDetail() {
  const location = useLocation();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  useScrollReveal([project]);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const id = searchParams.get('id');
    const data = PROJECT_DATA[id];

    if (data) {
      setProject(data);
    } else {
      navigate('/work');
    }
  }, [location, navigate]);

  if (!project) return null;

  const year = project.year || '';
  const locationText = project.location || '';

  // Paragraphs are separated by a blank line (as typed in the CMS)
  const toParagraphs = (text) =>
    (text || '').split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  const paragraphs = toParagraphs(project.description);
  const secondaryParagraphs = toParagraphs(project.descriptionSecondary);
  const [heroImage, ...restImages] = project.images;
  const gridImages = restImages.slice(0, 3);
  const remainingImages = restImages.slice(3);
  const hasLiveLink = project.liveLink && project.liveLink !== '#';

  return (
    <div className="bg-black text-white min-h-screen">
      <Header dark />

      {/* 2-column wrapper: flex + align-items: flex-start (required for sticky) */}
      <div className="flex flex-col md:flex-row md:items-start">

        {/* LEFT COLUMN — Sticky Sidebar */}
        <aside className="w-full md:w-[35%] md:sticky md:top-0 md:h-screen md:overflow-y-auto md:border-r md:border-zinc-800 flex flex-col px-6 md:px-10 lg:px-12 pb-12 md:py-10">
          <div className="md:my-auto">
            <h1
              className="font-bold text-white uppercase tracking-tight leading-[1.05] mb-10 md:mb-12"
              style={{
                fontSize: 'clamp(2.25rem, 3.6vw, 5.5rem)',
                wordWrap: 'break-word',
                overflowWrap: 'anywhere',
              }}
            >
              {project.title}
            </h1>

            <div className="space-y-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-zinc-500 mb-1.5 font-medium">Role / Services</p>
                <p className="text-sm text-zinc-300 leading-relaxed">{project.role}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-zinc-500 mb-1.5 font-medium">Location</p>
                <p className="text-sm text-zinc-300">{locationText}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-zinc-500 mb-1.5 font-medium">Year</p>
                <p className="text-sm text-zinc-300">{year}</p>
              </div>
            </div>

            {hasLiveLink && (
              <a
                href={project.liveLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm text-white border border-zinc-700 rounded-full px-6 py-2.5 hover:bg-zinc-800 transition-colors mt-10"
              >
                Live Site
                <svg className="w-3.5 h-3.5 transform rotate-45" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M5 19L19 5M19 5H5M19 5V19"></path>
                </svg>
              </a>
            )}
          </div>
        </aside>

        {/* RIGHT COLUMN — natural height, scrolls with the page */}
        <main className="w-full md:w-[65%] px-6 py-10 md:px-[60px] md:py-[40px]">

          {/* 1. Hero image / video */}
          {heroImage && (
            <div className="w-full reveal fade-up">
              <MediaItem
                src={heroImage}
                alt={`${project.title} hero`}
                className="block w-full h-auto rounded-sm"
                style={{ maxWidth: '100%' }}
              />
            </div>
          )}

          {/* 2. Rich text block */}
          {paragraphs.length > 0 && (
            <div className="max-w-3xl reveal fade-up" style={{ padding: '40px 0' }}>
              {paragraphs.map((para, i) => (
                <p key={i} className="text-base lg:text-lg text-zinc-300 leading-relaxed mb-6 last:mb-0">
                  {para}
                </p>
              ))}
            </div>
          )}

          {/* 3. 3-column grid */}
          {gridImages.length > 0 && (
            <div
              className="reveal fade-up"
              style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}
            >
              {gridImages.map((img, i) => (
                <MediaItem
                  key={i}
                  src={img}
                  alt={`${project.title} ${i + 2}`}
                  style={{ width: '100%', aspectRatio: '4 / 5', objectFit: 'cover' }}
                  className="rounded-sm"
                />
              ))}
            </div>
          )}

          {/* 4. Second text block */}
          {secondaryParagraphs.length > 0 && (
            <div className="max-w-3xl reveal fade-up" style={{ padding: '40px 0' }}>
              {secondaryParagraphs.map((para, i) => (
                <p key={i} className="text-base lg:text-lg text-zinc-300 leading-relaxed mb-6 last:mb-0">
                  {para}
                </p>
              ))}
            </div>
          )}

          {/* 5. Remaining images / videos — stacked */}
          {remainingImages.length > 0 && (
            <div className={`space-y-10 ${secondaryParagraphs.length === 0 ? 'mt-10' : ''}`}>
              {remainingImages.map((img, i) => (
                <div key={i} className="w-full reveal fade-up">
                  <MediaItem
                    src={img}
                    alt={`${project.title} ${i + 5}`}
                    className="block w-full h-auto rounded-sm"
                  />
                </div>
              ))}
            </div>
          )}

          <div className="h-16"></div>
        </main>
      </div>
    </div>
  );
}
