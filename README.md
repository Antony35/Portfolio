# Portfolio d'Antony Huart

[![CI](https://github.com/Antony35/Portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/Antony35/Portfolio/actions/workflows/ci.yml)

Le futur site `antonyhuart.fr`, en pages statiques générées avec [Astro](https://astro.build).

La refonte est en cours. Le [document de design](docs/superpowers/specs/2026-12-02-refonte-portfolio-design.md) dit ce qu'on construit, pourquoi, et dans quel ordre. L'ancien site reste en ligne depuis la branche `gh-pages` jusqu'à la mise en ligne du nouveau.

## Démarrer

Il faut Node 24 (`.nvmrc`) et pnpm, dont la version est fixée dans `package.json`.

```bash
pnpm install
pnpm dev          # http://localhost:4321
pnpm dev --host   # aussi sur le téléphone, connecté au même Wi-Fi
```

## Vérifier

```bash
pnpm lint           # style et erreurs courantes (Biome) ; pnpm lint:fix pour corriger
pnpm check          # types
pnpm test           # tests unitaires (Vitest)
pnpm build          # site dans dist/
pnpm test:e2e       # tests navigateur sur le site construit (Playwright)
pnpm verify         # tout, dans cet ordre
```

Avant les premiers tests navigateur : `pnpm exec playwright install --with-deps`.

La CI refait les contrôles rapides sur chaque PR. Les tests navigateur, plus longs, tournent sur `main` avant chaque mise en ligne, et sur les PR de Renovate. Un audit des dépendances passe chaque vendredi.

## Déployer

Rien à lancer à la main : la CI s'en charge, avec [Cloudflare Workers](https://developers.cloudflare.com/workers/static-assets/).

Chaque merge sur `main` met le site en ligne, une fois tous les contrôles verts. Une PR avec l'étiquette `preview` reçoit une copie temporaire du site, accessible par « View deployment » et supprimée à la fermeture de la PR ou au retrait de l'étiquette. Elle est publique, mais exclue des moteurs de recherche.

La configuration est dans `wrangler.jsonc`, les en-têtes HTTP dans `public/_headers`. Le dépôt a besoin de deux secrets : `CLOUDFLARE_API_TOKEN` et `CLOUDFLARE_ACCOUNT_ID`.

## Ajouter une image

Les images vont dans `src/assets/`, un dossier par sujet. Astro en tire au build des versions légères à plusieurs tailles : l'original doit donc rester **net**, deux fois plus large que son affichage et peu compressé.

**Toujours retirer les métadonnées avant de commiter** : le dépôt est public, et une photo de téléphone peut contenir sa position GPS. Ces commandes le font :

```bash
# une photo
vipsthumbnail photo.jpg --size "1200x>" --output-profile srgb -o "photo.webp[Q=90,keep=none]"
# une capture d'écran, sans perte
vipsthumbnail capture.png --size "2400x>" -o "capture.webp[lossless,keep=none]"
```

Les dessins et icônes sont en SVG. L'image de partage des réseaux sociaux reste en JPEG ou PNG.
