// Title and description per page, from the same file the SEO build uses (src/seo/pages.json).
import pages from '../../src/seo/pages.json';

export const metaFor = (path) => {
  const p = pages[path] || pages['/'];
  return { title: p.title, description: p.description };
};
