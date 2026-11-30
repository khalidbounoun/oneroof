// Télécharge les photographies sources depuis Pexels avant le build.
// Les fichiers ne sont pas versionnés : ils sont retraités à chaque build.
import { mkdir, writeFile } from "node:fs/promises";

const photos = {
  city: 29664936,
  facade: 10647548,
};

await mkdir("media", { recursive: true });

for (const [key, id] of Object.entries(photos)) {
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
