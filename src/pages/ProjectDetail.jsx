import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { PROJECT_DATA } from '../data/projects';
import useScrollReveal from '../hooks/useScrollReveal';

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

  // Parse locationYear to extract location and year separately
  const yearMatch = project.locationYear.match(/©\s*(\d{4})/);
  const year = yearMatch ? yearMatch[1] : '';
  const locationText = project.locationYear.replace(/\s*©\s*\d{4}/, '').trim();

  // Split description into paragraphs
  const descriptionParagraphs = project.description
    ? project.description.split('\n\n')
    : [];

  return (
    <div className="bg-black min-h-screen">
      {/* Header */}
      <Header dark />

      {/* Mobile Layout (stacked) */}
      <div className="block md:hidden px-6 pb-16">
        {/* Title */}
        <h1 className="text-4xl sm:text-5xl font-bold text-white uppercase tracking-tight leading-[1.1] mb-10 reveal">
          {project.title}
        </h1>

        {/* Meta Info */}
        <div className="space-y-6 mb-12 reveal fade-left">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 mb-1">Role / Services</p>
            <p className="text-sm text-zinc-300">{project.role}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 mb-1">Location</p>
            <p className="text-sm text-zinc-300">{locationText}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 mb-1">Year</p>
            <p className="text-sm text-zinc-300">{year}</p>
          </div>
          {project.liveLink && project.liveLink !== '#' && (
            <a
              href={project.liveLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm text-white border border-zinc-700 rounded-full px-5 py-2 hover:bg-zinc-800 transition-colors mt-2"
            >
              Live Site
              <svg className="w-3 h-3 transform rotate-45" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M5 19L19 5M19 5H5M19 5V19"></path>
              </svg>
            </a>
          )}
        </div>

        {/* Description — Para 1 above images */}
        {descriptionParagraphs[0] && (
          <div className="mb-10 reveal fade-up">
            <p className="text-base text-zinc-400 leading-relaxed">
              {descriptionParagraphs[0]}
            </p>
          </div>
        )}

        {/* Images — 2-col grid on mobile too */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
          {project.images.map((img, i) => {
            const isOdd = project.images.length % 2 !== 0;
            const isFirst = i === 0;
            const spanFull = isOdd && isFirst;
            return (
              <div
                key={i}
                style={spanFull ? { gridColumn: '1 / -1' } : {}}
                className="reveal fade-up"
              >
                <img
                  src={img}
                  className="w-full h-auto object-cover rounded-md"
                  alt={`${project.title} ${i + 1}`}
                />
              </div>
            );
          })}
        </div>

        {/* Description — Para 2 below images */}
        {descriptionParagraphs[1] && (
          <div className="mt-10 reveal fade-up">
            <p className="text-base text-zinc-400 leading-relaxed">
              {descriptionParagraphs[1]}
            </p>
          </div>
        )}
      </div>

      {/* Desktop Layout (split-screen) */}
      <div className="hidden md:flex min-h-[calc(100vh-120px)]">
        {/* LEFT COLUMN — Sticky Sidebar */}
        <div className="w-[35%] sticky top-0 h-screen overflow-y-hidden px-12 lg:px-16 flex flex-col justify-center">
          <div className="reveal fade-left">
            <h1 className="text-5xl lg:text-7xl xl:text-8xl font-bold text-white uppercase tracking-tight leading-[1.05] mb-14">
              {project.title}
            </h1>

            <div className="space-y-7">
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

            {project.liveLink && project.liveLink !== '#' && (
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
        </div>

        {/* RIGHT COLUMN — Scrollable Content */}
        <div className="w-[65%] overflow-y-auto" style={{ padding: '40px 60px' }}>

          {/* Para 1 — Above gallery */}
          {descriptionParagraphs[0] && (
            <div className="mb-12 max-w-2xl reveal fade-up">
              <p className="text-base lg:text-lg text-zinc-400 leading-relaxed">
                {descriptionParagraphs[0]}
              </p>
            </div>
          )}

          {/* Image Grid — 2-col editorial layout */}
          <div
            className="reveal fade-up"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}
          >
            {project.images.map((img, i) => {
              const isOdd = project.images.length % 2 !== 0;
              const isFirst = i === 0;
              const spanFull = isOdd && isFirst;
              return (
                <div
                  key={i}
                  style={spanFull ? { gridColumn: '1 / -1', maxWidth: '85%', margin: '0 auto', width: '100%' } : {}}
                >
                  <img
                    src={img}
                    className="w-full h-auto object-cover rounded-md"
                    alt={`${project.title} ${i + 1}`}
                  />
                </div>
              );
            })}
          </div>

          {/* Para 2 — Below gallery */}
          {descriptionParagraphs[1] && (
            <div className="mt-14 max-w-2xl reveal fade-up">
              <p className="text-base lg:text-lg text-zinc-400 leading-relaxed">
                {descriptionParagraphs[1]}
              </p>
            </div>
          )}

          {/* Bottom spacer */}
          <div className="h-20"></div>
        </div>
      </div>
    </div>
  );
}
