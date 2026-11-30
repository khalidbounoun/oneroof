import { createHash } from "node:crypto";
import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { HtmlBasePlugin } from "@11ty/eleventy";
import Image from "@11ty/eleventy-img";
import sharp from "sharp";

const PREVIEW = process.env.PREVIEW === "1";

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(HtmlBasePlugin);

  eleventyConfig.addPassthroughCopy({
    "src/assets/css": "assets/css",
    "src/assets/js": "assets/js",
    "src/assets/fonts": "assets/fonts",
    "src/assets/img": "assets/img",
  });

  eleventyConfig.addGlobalData("preview", PREVIEW);

  // Empreinte du contenu dans l'URL : un fichier modifié change d'adresse, le cache long reste sûr.
  eleventyConfig.addFilter("v", (url) => {
    const hash = createHash("sha256")
      .update(readFileSync(path.join("src", url)))
      .digest("hex")
      .slice(0, 10);
    return `${url}?v=${hash}`;
  });

  // Photos : AVIF, WebP et JPEG en plusieurs largeurs, noms de fichiers à empreinte.
  eleventyConfig.addAsyncShortcode("photo", async (key, alt, sizes, eager = false) => {
    const metadata = await Image(`media/${key}.jpg`, {
      widths: [480, 800, 1200, 1600],
      formats: ["avif", "webp", "jpeg"],
      outputDir: "_site/assets/img/",
      urlPath: "/assets/img/",
      sharpAvifOptions: { quality: 50 },
      sharpWebpOptions: { quality: 66 },
      sharpJpegOptions: { quality: 72, mozjpeg: true, progressive: true },
    });
    return Image.generateHTML(metadata, {
      alt,
      sizes,
      loading: eager ? "eager" : "lazy",
      decoding: "async",
      ...(eager ? { fetchpriority: "high" } : {}),
    });
  });

  // Image de partage et icône d'écran d'accueil, générées à chaque build.
  eleventyConfig.on("eleventy.after", async ({ dir }) => {
    mkdirSync(path.join(dir.output, "assets/img"), { recursive: true });
    await sharp("media/city.jpg")
      .resize(1200, 630, { fit: "cover", position: "attention" })
      .jpeg({ quality: 78, mozjpeg: true })
      .toFile(path.join(dir.output, "assets/og.jpg"));
    await sharp("src/assets/img/favicon.svg")
      .resize(180, 180)
      .png()
      .toFile(path.join(dir.output, "assets/img/apple-touch-icon.png"));
  });

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
