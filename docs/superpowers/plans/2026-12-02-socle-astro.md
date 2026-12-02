# Socle Astro : plan de la PR 1

> **Exécution :** skill superpowers:executing-plans, tâche par tâche, dans une seule session.

**But :** remplacer l'ancien site Vite + React par un projet Astro vide, outillé et contrôlé par une CI.

**Architecture :** Astro génère des pages statiques dans `dist/`. Les contrôles rapides (style, types, images, tests unitaires, build) et les tests navigateur tournent dans deux jobs séparés.

**Outils :** Astro 7, pnpm 12, Node 24, TypeScript 6, Biome 2, Vitest, Playwright, axe, sharp.

**Design :** [refonte du portfolio](../specs/2026-12-02-refonte-portfolio-design.md), §6 à §9

## Contraintes

- Node 24 et version de pnpm fixée dans `package.json`.
- TypeScript reste en version 6 : `@astrojs/check` n'accepte pas encore la 7.
- Biome : mêmes réglages que La Recette du Rythme (tabulations, guillemets doubles).
- Images sous `src/assets/` : WebP, 1600 px de large et 200 Ko au maximum, sans métadonnées. Exceptions : SVG, et JPEG ou PNG dans `src/assets/partage/`.
- Largeurs contrôlées : 360, 390, 768, 1024, 1280, 1440, 1920 et 2560 px.
- L'ancien site reste en ligne : on supprime son workflow, pas la branche `gh-pages`.

## Cas à ne pas rater

1. Un JPEG renommé en `.webp` : refusé, le contenu compte et non l'extension.
2. Une extension en majuscules (`.JPG`) : refusée comme les autres.
3. Une photo avec sa position GPS : refusée.
4. Un fichier illisible : une erreur claire, pas un plantage.
5. Pas encore de dossier `src/assets/` : le contrôle réussit.

## Tâche 1 : le projet Astro vide

**Fichiers :** supprimer `src/`, `public/`, `index.html`, `vite.config.ts`, `eslint.config.js`, `tsconfig.*.json`, les deux lockfiles et `.github/workflows/deploy.yml`. Créer `package.json`, `pnpm-lock.yaml`, `.nvmrc`, `astro.config.ts`, `tsconfig.json`, `biome.json`, `src/pages/index.astro`.

- [x] Page d'attente en français, avec un titre, un `h1` et `noindex`.
- [x] `pnpm lint`, `pnpm check` et `pnpm build` réussissent.

## Tâche 2 : le contrôle des images

**Fichiers :** `scripts/check-images.ts`, `tests/unit/check-images.test.ts`

**Interfaces :** `checkImage(path: string, content: Buffer): Promise<string[]>` renvoie les problèmes trouvés, `checkDirectory(directory: string): Promise<string[]>` parcourt un dossier.

- [x] Tests d'abord : image valide, chaque limite dépassée, chaque exception, et les cinq cas ci-dessus. Ils échouent.
- [x] Écrire le script. Les tests passent, et `pnpm check:images` sort en erreur si un problème existe.

## Tâche 3 : les tests navigateur

**Fichiers :** `playwright.config.ts`, `tests/e2e/home.spec.ts`

- [x] Sur le site construit, avec Chromium, Firefox et WebKit : langue, titre, un seul `h1`, aucun problème axe, aucun défilement horizontal aux huit largeurs.

## Tâche 4 : la CI, Renovate et le README

**Fichiers :** `.github/workflows/ci.yml`, `renovate.json`, `README.md`

- [x] Jobs `security`, `quality` et `browsers` sur PR et `main` ; l'audit seul le vendredi à 11:00 UTC.
- [x] Renovate le vendredi après-midi, PR groupées, TypeScript bloqué sous la version 7.
- [ ] La CI est verte sur la PR.
