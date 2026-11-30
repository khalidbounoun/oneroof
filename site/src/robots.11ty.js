export const data = {
  permalink: "/robots.txt",
  eleventyExcludeFromCollections: true,
};

export function render({ preview }) {
  if (preview) return "User-agent: *\nDisallow: /\n";
  return "User-agent: *\nAllow: /\n\nSitemap: https://oneroof.ma/sitemap.xml\n";
}
