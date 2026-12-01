// Télécharge les photographies sources depuis Pexels avant le build.
// Les fichiers ne sont pas versionnés : ils sont retraités à chaque build.
// `node scripts/media.mjs --offline` génère des aplats de même format pour travailler sans réseau.
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

// Clé, identifiant Pexels, format de l'image source (largeur / hauteur) pour le mode hors ligne.
export const photos = {
  hero: { id: 10660197, ratio: 16 / 9, tone: "#c3cdb9" },
  arche: { id: 6615808, ratio: 2 / 3, tone: "#e6e2da" },
  neuf: { id: 31977613, ratio: 3 / 4, tone: "#d9c7b8" },
  ancien: { id: 32057448, ratio: 4 / 5, tone: "#3f7f86" },
  escalier: { id: 8243122, ratio: 3 / 5, tone: "#e9e6df" },
  ocean: { id: 37787974, ratio: 3 / 4, tone: "#2b3d55" },
  chantier: { id: 31435463, ratio: 3 / 4, tone: "#6f9fd0" },
  alcove: { id: 19714718, ratio: 2 / 3, tone: "#b8a993" },
  niche: { id: 38240995, ratio: 1, tone: "#d7d7d3" },
};

const offline = process.argv.includes("--offline");
await mkdir("media", { recursive: true });

for (const [key, { id, ratio, tone }] of Object.entries(photos)) {
  if (offline) {
    const width = 2000;
    await sharp({ create: { width, height: Math.round(width / ratio), channels: 3, background: tone } })
      .jpeg({ quality: 80 })
      .toFile(`media/${key}.jpg`);
    console.log(`${key} : aplat hors ligne`);
    continue;
  }
  const url = `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=2400`;
  const res = await fetch(url);
  const type = res.headers.get("content-type") || "";
  if (!res.ok || !type.startsWith("image/jpeg")) {
    throw new Error(`Téléchargement impossible pour ${key} : ${res.status} ${type}`);
  }
  const body = Buffer.from(await res.arrayBuffer());
  if (body.length < 50_000) throw new Error(`Fichier trop petit pour ${key} : ${body.length} octets`);
  await writeFile(`media/${key}.jpg`, body);
  console.log(`${key} : ${Math.round(body.length / 1024)} Ko`);
}
