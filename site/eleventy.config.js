import { createHash } from "node:crypto";
import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { HtmlBasePlugin } from "@11ty/eleventy";
import Image from "@11ty/eleventy-img";
import sharp from "sharp";

const PREVIEW = process.env.PREVIEW === "1";

// Largeurs générées. Les grandes photos plein écran montent à 1920 px en AVIF et WebP ;
// le JPEG ne sert qu'aux navigateurs anciens et s'arrête à 1280 px.
const PRESETS = {
  std: { modern: [480, 800, 1200], jpeg: [480, 800, 1200], avif: 48, webp: 66 },
  large: { modern: [720, 1280, 1920], jpeg: [720, 1280], avif: 42, webp: 60 },
};

// Léger accord colorimétrique commun à toutes les photographies.
const grade = (pipeline) => pipeline.modulate({ saturation: 0.9 });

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
    const p = PRESETS[preset];
    const src = `media/${key}.jpg`;
    const common = { outputDir: "_site/assets/img/", urlPath: "/assets/img/", transform: grade };
    const modern = await Image(src, {
      ...common,
      widths: p.modern,
      formats: ["avif", "webp"],
      sharpAvifOptions: { quality: p.avif },
      sharpWebpOptions: { quality: p.webp },
    });
    const legacy = await Image(src, {
      ...common,
      widths: p.jpeg,
      formats: ["jpeg"],
      sharpJpegOptions: { quality: 70, mozjpeg: true, progressive: true },
    });
    return Image.generateHTML(
      { ...modern, ...legacy },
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
