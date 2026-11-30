# oneroof.ma

Site statique généré avec Eleventy. Les textes sont dans `src/*.njk`, la mise en forme dans `src/assets/css/site.css`.

## Commandes

- `npm ci` : installer les outils
- `npm run media` : télécharger les photos sources (Pexels)
- `npm run build` : générer le site dans `_site/`
- `npm test` : contrôles bloquants (liens, métadonnées, contact, poids des images, formules interdites)
- `npm run serve` : aperçu local avec rechargement

## Mise en ligne

- Branche `v5` : aperçu non indexé sur https://oneroof.ma/apercu/
- Branche `main` : production, après build, tests et Lighthouse

Corriger un texte : modifier le fichier `.njk` de la page sur GitHub, puis valider sur `main`. Le déploiement part tout seul.
