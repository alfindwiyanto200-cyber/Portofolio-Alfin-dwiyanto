import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { PROJECT_DATA } from '../data/projects';
import useScrollReveal from '../hooks/useScrollReveal';

/**
 * Builds an interleaved editorial sequence of text + image blocks:
 *   [Text 1] → [Full image] → [Text 2] → [2-col grid] → [Text 3] → [Full image] → [2-col grid] ...
 * Remaining paragraphs/images continue the same alternating rhythm.
 */
function buildBlocks(paragraphs, images) {
  const blocks = [];
  let p = 0;
  let i = 0;
  let step = 0;

  while (p < paragraphs.length || i < images.length) {
    if (p < paragraphs.length) {
      blocks.push({ type: 'text', content: paragraphs[p++] });
    }
    if (i < images.length) {
      const remaining = images.length - i;
      if (step % 2 === 0 || remaining === 1) {
        blocks.push({ type: 'full', images: [images[i]], start: i });
        i += 1;
      } else {
        blocks.push({ type: 'grid', images: images.slice(i, i + 2), start: i });
        i += 2;
      }
    }
    step++;
  }
  return blocks;
}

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

  const paragraphs = project.description ? project.description.split('\n\n') : [];
  const blocks = buildBlocks(paragraphs, project.images);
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
          {blocks.map((block, idx) => {
            if (block.type === 'text') {
              return (
                <p
                  key={idx}
                  className="max-w-2xl text-base lg:text-lg text-zinc-300 leading-relaxed my-12 md:my-16 first:mt-0 reveal fade-up"
                >
                  {block.content}
                </p>
              );
            }

            if (block.type === 'full') {
              return (
                <div key={idx} className="w-full my-12 md:my-16 reveal fade-up">
                  <img
                    src={block.images[0]}
                    alt={`${project.title} ${block.start + 1}`}
                    className="block w-full h-auto mx-auto rounded-sm"
                    style={{ maxWidth: '90%' }}
                  />
                </div>
              );
            }

            // 2-column grid
            return (
              <div
                key={idx}
                className="my-12 md:my-16 reveal fade-up"
                style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}
              >
                {block.images.map((img, j) => (
                  <img
                    key={j}
                    src={img}
                    alt={`${project.title} ${block.start + j + 1}`}
                    className="w-full aspect-[4/5] object-cover rounded-sm"
                  />
                ))}
              </div>
            );
          })}

          <div className="h-16"></div>
        </main>
      </div>
    </div>
  );
}
