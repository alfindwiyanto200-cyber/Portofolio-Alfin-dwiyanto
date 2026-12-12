// Project content lives in projects.json, which is edited by the CMS.
// This file only adapts it for the rest of the site.
import data from './projects.json';

// Ordered list, exactly as arranged in the CMS.
export const PROJECTS = (data.projects || []).map((p) => ({
  ...p,
  images: p.images || [],
  // Legacy combined field, kept for any code that still reads it.
  locationYear: [p.location, p.year ? `© ${p.year}` : ''].filter(Boolean).join(' '),
}));

// Lookup by id, e.g. PROJECT_DATA['hithat'].
export const PROJECT_DATA = Object.fromEntries(PROJECTS.map((p) => [p.id, p]));
