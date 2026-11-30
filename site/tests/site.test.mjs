// Contrôles bloquants avant toute mise en ligne. Ils lisent le site généré dans _site/.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync, readdirSync } from "node:fs";
import path from "node:path";

const DIST = "_site";
const PREVIEW = process.env.PREVIEW === "1";
const PREFIX = PREVIEW ? "/apercu/" : "/";

const PAGES = ["", "societe/", "approche/", "patrimoine/", "contact/", "mentions-legales/"];
const fileFor = (url) => path.join(DIST, url, "index.html");
const html = (url) => readFileSync(fileFor(url), "utf8");

// Texte visible, sans balises, scripts ni attributs.
const visibleText = (source) =>
  source
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&#39;|&rsquo;/g, "'")
    .replace(/\s+/g, " ");

// Marqueurs de gabarit et formules creuses relevés lors de l'audit, plus les choix éditoriaux de la famille.
const BANNED = [
  ["flèche décorative", /[↗→]/],
  ["point médian décoratif", / · /],
  ["tiret cadratin ou demi-cadratin", /[—–]/],
  ["vocabulaire de rénovation", /rénov/i],
  ["verbe louer", /\blou(e|er|ons|ez|ent|é|ée|és|ées)\b/i],
  ["mot location", /\blocations?\b/i],
  ["s'inscrit dans", /s.inscri(t|vent) dans/i],
  ["au cœur de", /au c(œ|oe)ur de/i],
  ["dans une logique", /dans une logique/i],
  ["au regard de", /au regard de/i],
  ["dans le cadre", /dans le cadre/i],
  ["il convient", /il convient/i],
  ["n'hésitez pas", /n.hésitez pas/i],
  ["sur mesure", /sur[- ]mesure/i],
  ["excellence", /excellence/i],
];

test("chaque page existe et porte ses métadonnées", () => {
  for (const url of PAGES) {
    assert.ok(existsSync(fileFor(url)), `page manquante : /${url}`);
    const h = html(url);
    assert.equal((h.match(/<h1[\s>]/g) || []).length, 1, `un seul h1 sur /${url}`);
    assert.match(h, /<html lang="fr">/, `langue sur /${url}`);
    assert.match(h, /<title>[^<]{10,}<\/title>/, `title sur /${url}`);
    assert.match(h, /<meta name="description" content="[^"]{50,}"/, `description sur /${url}`);
    assert.match(h, /<meta property="og:image" content="https:\/\/oneroof\.ma\/assets\/og\.jpg"/, `og:image sur /${url}`);
    if (PREVIEW) {
      assert.match(h, /<meta name="robots" content="noindex, nofollow">/, `noindex en aperçu sur /${url}`);
    } else {
      assert.match(h, new RegExp(`<link rel="canonical" href="https://oneroof\\.ma/${url}">`), `canonique sur /${url}`);
    }
  }
});

test("on peut écrire à One Roof depuis chaque page", () => {
  for (const url of PAGES) {
    assert.match(html(url), /href="mailto:contact@oneroof\.ma/, `lien mailto absent sur /${url}`);
  }
  assert.equal((html("contact/").match(/href="mailto:contact@oneroof\.ma\?subject=/g) || []).length, 3);
});

test("aucun marqueur de gabarit ni formule interdite dans les textes", () => {
  for (const url of [...PAGES, "404.html"]) {
    const file = url.endsWith(".html") ? path.join(DIST, url) : fileFor(url);
    const text = visibleText(readFileSync(file, "utf8"));
    for (const [name, pattern] of BANNED) {
      const found = text.match(pattern);
      assert.ok(!found, `${name} sur /${url} : « ${found && text.slice(Math.max(0, found.index - 40), found.index + 40)} »`);
    }
  }
});

test("les titres ne finissent pas par un point", () => {
  for (const url of PAGES) {
    for (const [, inner] of html(url).matchAll(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/g)) {
      assert.ok(!/\.\s*$/.test(visibleText(inner).trim()), `titre avec point final sur /${url} : ${inner}`);
    }
  }
});

test("liens et ressources internes résolus", () => {
  for (const url of [...PAGES, "404.html"]) {
    const file = url.endsWith(".html") ? path.join(DIST, url) : fileFor(url);
    const source = readFileSync(file, "utf8");
    for (const [, raw] of source.matchAll(/(?:href|src)="([^"#?]+)/g)) {
      if (/^(https?:|mailto:|data:)/.test(raw)) continue;
      assert.ok(raw.startsWith(PREFIX), `lien hors préfixe ${PREFIX} sur /${url} : ${raw}`);
      const rel = raw.slice(PREFIX.length);
      const target = path.join(DIST, rel, rel === "" || rel.endsWith("/") ? "index.html" : "");
      assert.ok(existsSync(target), `cible introuvable depuis /${url} : ${raw}`);
    }
    for (const [, set] of source.matchAll(/srcset="([^"]+)"/g)) {
      for (const candidate of set.split(",")) {
        const rel = candidate.trim().split(/\s+/)[0].slice(PREFIX.length);
        assert.ok(existsSync(path.join(DIST, rel)), `image introuvable : ${candidate}`);
      }
    }
  }
});

test("poids des images et des polices", () => {
  const dir = path.join(DIST, "assets/img");
  const sizes = [];
  // AVIF est servi aux navigateurs actuels, y compris pour les photos plein écran en 1920 px ;
  // WebP et JPEG ne servent que de repli.
  const limits = { avif: 250, webp: 400, jpeg: 350, png: 200, svg: 200 };
  const over = [];
  for (const name of readdirSync(dir).sort()) {
    const size = statSync(path.join(dir, name)).size;
    const limit = limits[name.split(".").pop()] ?? 200;
    sizes.push(`${name} ${Math.round(size / 1024)} Ko`);
    if (size > limit * 1024) over.push(`${name} pèse ${Math.round(size / 1024)} Ko (limite ${limit} Ko)`);
  }
  console.log(sizes.join("\n"));
  assert.deepEqual(over, [], over.join("\n"));
  assert.ok(statSync(path.join(DIST, "assets/og.jpg")).size <= 200 * 1024, "og.jpg trop lourde");
  for (const font of readdirSync(path.join(DIST, "assets/fonts")).filter((name) => name.endsWith(".woff2"))) {
    const size = statSync(path.join(DIST, "assets/fonts", font)).size;
    assert.ok(size <= 64 * 1024, `${font} pèse ${Math.round(size / 1024)} Ko (limite 64 Ko)`);
  }
});

test("la photographie d'ouverture de l'accueil est chargée en priorité", () => {
  const h = html("");
  assert.equal((h.match(/fetchpriority="high"/g) || []).length, 1, "une seule image prioritaire");
  assert.equal((h.match(/loading="eager"/g) || []).length, 1, "seule la photo d'ouverture est chargée d'emblée");
});

test("données structurées valides sur l'accueil", () => {
  const block = html("").match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(block, "JSON-LD absent");
  const data = JSON.parse(block[1]);
  assert.equal(data["@type"], "Organization");
  assert.equal(data.email, "contact@oneroof.ma");
});

test("fichiers techniques du mode courant", () => {
  const htaccess = readFileSync(path.join(DIST, ".htaccess"), "utf8");
  const robots = readFileSync(path.join(DIST, "robots.txt"), "utf8");
  if (PREVIEW) {
    assert.match(htaccess, /X-Robots-Tag "noindex, nofollow"/);
    assert.match(robots, /Disallow: \//);
    assert.ok(!existsSync(path.join(DIST, "sitemap.xml")), "pas de sitemap en aperçu");
  } else {
    assert.match(htaccess, /ErrorDocument 404 \/404\.html/);
    assert.match(htaccess, /RedirectMatch 301 \^\/\(strategie\|valorisation\|gestion\)/);
    assert.match(htaccess, /style-src 'self';/);
    assert.ok(!/pexels/.test(htaccess), "plus d'autorisation Pexels dans la CSP");
    assert.match(robots, /Sitemap: https:\/\/oneroof\.ma\/sitemap\.xml/);
    const sitemap = readFileSync(path.join(DIST, "sitemap.xml"), "utf8");
    for (const url of PAGES) assert.match(sitemap, new RegExp(`<loc>https://oneroof\\.ma/${url}</loc>`));
    assert.ok(!/404/.test(sitemap), "la page 404 n'est pas dans le sitemap");
  }
});
