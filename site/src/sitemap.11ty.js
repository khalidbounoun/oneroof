export const data = {
  permalink: (data) => (data.preview ? false : "/sitemap.xml"),
  eleventyExcludeFromCollections: true,
};

export function render({ collections, site }) {
  const urls = collections.all
    .filter((page) => page.url && page.url.endsWith("/") && !page.data.noindex)
    .map((page) => `  <url><loc>${site.url}${page.url}</loc></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
