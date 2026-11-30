import { createHash } from "node:crypto";
import { readFileSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { HtmlBasePlugin } from "@11ty/eleventy";
import Image from "@11ty/eleventy-img";
import sharp from "sharp";

const PREVIEW = process.env.PREVIEW === "1";

// Largeurs et qualité de départ par format. Les photos plein écran montent à 1920 px en AVIF,
// format servi aux navigateurs actuels ; WebP et JPEG ne servent que de repli et s'arrêtent à 1280 px.
const PRESETS = {
  std: {
    avif: { widths: [480, 800, 1200], quality: 48 },
    webp: { widths: [480, 800, 1200], quality: 66 },
    jpeg: { widths: [480, 800, 1200], quality: 72 },
  },
  large: {
    avif: { widths: [720, 1280, 1920], quality: 44 },
    webp: { widths: [720, 1280], quality: 62 },
    jpeg: { widths: [720, 1280], quality: 70 },
  },
};

// Poids maximal d'un fichier, vérifié aussi par les tests. Au-delà, la qualité baisse par paliers.
const BUDGET = { avif: 250 * 1024, webp: 400 * 1024, jpeg: 350 * 1024 };
const FLOOR = { avif: 28, webp: 40, jpeg: 50 };
const SHARP_KEY = { avif: "sharpAvifOptions", webp: "sharpWebpOptions", jpeg: "sharpJpegOptions" };

// Léger accord colorimétrique commun à toutes les photographies.
const grade = (pipeline) => pipeline.modulate({ saturation: 0.9 });

async function encode(src, format, { widths, quality }) {
  for (let q = quality; ; q -= 6) {
    const metadata = await Image(src, {
      outputDir: "_site/assets/img/",
      urlPath: "/assets/img/",
      transform: grade,
      widths,
      formats: [format],
      [SHARP_KEY[format]]: format === "jpeg" ? { quality: q, mozjpeg: true, progressive: true } : { quality: q },
    });
    const files = metadata[format];
    if (files.every((file) => file.size <= BUDGET[format]) || q - 6 < FLOOR[format]) return metadata;
    for (const file of files) rmSync(file.outputPath, { force: true });
  }
}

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
  // loading : "high" pour l'image principale de la page, "eager" pour une image visible au chargement, sinon "lazy".
  eleventyConfig.addAsyncShortcode("photo", async (key, alt, sizes, loading = "lazy", preset = "std") => {
    const src = `media/${key}.jpg`;
    const metadata = {};
    for (const [format, settings] of Object.entries(PRESETS[preset])) {
      Object.assign(metadata, await encode(src, format, settings));
    }
    return Image.generateHTML(
      metadata,
      {
        alt,
        sizes,
        loading: loading === "lazy" ? "lazy" : "eager",
        decoding: loading === "lazy" ? "async" : "auto",
        ...(loading === "high" ? { fetchpriority: "high" } : {}),
      },
    );
  });

  // Image de partage et icône d'écran d'accueil, générées à chaque build.
  eleventyConfig.on("eleventy.after", async ({ dir }) => {
    mkdirSync(path.join(dir.output, "assets/img"), { recursive: true });
    await grade(sharp("media/hero.jpg"))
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
