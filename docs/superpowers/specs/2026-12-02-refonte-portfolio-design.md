# Refonte du portfolio : design

Statut : à valider dans la PR. Aucun code du site n'est écrit avant.

## 1. Pourquoi

Le site actuel présente un profil junior, sans lien vers les projets, dans une page vide pour Google tant que le JavaScript n'a pas tourné. Le nouveau doit **amener des demandes de mission** et rassurer les personnes qui le consultent après un premier contact.

Visiteurs, par ordre de priorité :

1. **Une agence web** qui cherche un renfort Symfony pour une mission courte.
2. **Une entreprise ou un artisan** qui gère son activité avec Excel, du papier ou des messages, et a besoin d'un outil à sa mesure.
3. **Une équipe** qui a une application PHP ou Symfony à maintenir ou à migrer.
4. **Un recruteur**, qui trouve tout sur la page CV.

### Le site est réussi si
- un visiteur comprend en un écran ce que je fais et pour qui ;
- il peut me contacter depuis n'importe quelle page ;
- « Antony Huart » mène au site en première position sur Google, et les pages de services sont indexées sur leurs requêtes locales (« développeur Symfony Tours ») ;
- il ne coûte rien à héberger.

### Hors périmètre
Blog, version anglaise, espace client, administration, vente de sites vitrines.

### À éviter absolument
- inventer un client, un avis ou une expérience ;
- des pages creuses écrites seulement pour Google ;
- une animation qui bloque le défilement ou retarde la lecture ;
- publier une adresse personnelle ou les coordonnées d'un tiers.

## 2. Les choix retenus

| Sujet | Choix |
|---|---|
| Base de code | Repartir de zéro dans ce dépôt, en gardant l'historique |
| Framework | Astro, pages générées au build, sans React ni SSR : le contenu est le même pour tous |
| Hébergement | Cloudflare Workers, fichiers statiques : gratuit, et le DNS y est déjà |
| Style | Circuit : un fil électrique guide la lecture |
| Formulaire | Cloudflare Email, vers une seule adresse vérifiée. Le service est en bêta ; Resend est le plan B |

## 3. L'accueil

Référence visuelle : [la maquette](../../maquette/index.html), à ouvrir dans un navigateur.

![Aperçu en thème clair](../../maquette/apercu-clair.webp)
![Aperçu en thème sombre](../../maquette/apercu-sombre.webp)

Elle fixe la structure et le mouvement. Ses textes, ses tailles et son code sont provisoires.

```text
 titre, accroche, boutons              interrupteur + lampe
 ┌───────────────────────────────────────────┘
 ●── Renfort Symfony pour agences       [ visuel ]
 ●── Outils métier sur mesure           [ visuel ]
 ●── Maintenance et migration           [ visuel ]
 └──────────────── Projets ──────────────────┐
   [ image ]                        résumé ──●   (4 projets)
 ┌───────────────────────────────────────────┘
 ●── Parcours, photo, lien vers le CV
 ●── Contact : email, formulaire ── lampe
```

### L'interrupteur
- Il change le thème : circuit fermé en clair, ouvert en sombre. Le bouton du menu fait la même chose.
- Premier passage : le thème suit le système. Ensuite, le choix est mémorisé. En dehors de l'allumage voulu, aucun changement de thème visible au chargement.
- Pas de phrase d'explication : l'allumage à l'ouverture (ci-dessous) montre à quoi il sert. Le levier bouge aussi au survol.

### L'allumage à l'ouverture
1. L'accueil s'ouvre dans le noir, circuit ouvert.
2. Le levier descend, le courant passe, la lampe s'allume.
3. La page passe en clair, en un seul fondu.

Le tout dure environ 1,2 seconde. Le texte s'écrit pendant ce temps, sans attendre la fin, et les boutons sont utilisables dès le départ.

Ce n'est pas un problème d'accessibilité tant que ces règles sont tenues :
- **un seul passage du sombre au clair**, sans clignotement ni retour en arrière. Les règles WCAG visent les éclairs répétés et les animations de plus de 5 secondes ;
- **jamais pour un visiteur dont le système est en sombre**, ou qui a déjà choisi ce thème : sa page reste sombre ;
- **jamais si les animations sont désactivées** : la page s'ouvre directement en clair ;
- **une seule fois par visite**, et seulement sur l'accueil ;
- si le visiteur touche à l'interrupteur pendant l'animation, son choix l'emporte aussitôt.

Sans JavaScript, la page s'affiche en clair. Si l'animation fait passer la performance sous le seuil du §8, elle est raccourcie ou retirée.

### Le fil
- Il est gris devant le lecteur et s'allume jusqu'à sa position : orange en clair, gris clair en sombre.
- Chaque section s'y branche par une boule qui s'allume à son passage.
- La lampe au bout du fil s'allume quand le courant l'atteint.
- Il suit les vraies positions des blocs et se recalcule quand la page change de taille.
- En dessous de 820 px, il reste à gauche du début à la fin.

### Les façons de travailler
- Sur grand écran, le texte s'arrête pendant que son visuel défile. Le défilement garde sa vitesse normale.
- Trois visuels avancent avec le défilement :
  1. un ticket passe de « À faire » à « Livré » ;
  2. **une feuille Excel, une note manuscrite et un message de téléphone** se rangent dans une seule application, montrée sur ordinateur et sur téléphone ;
  3. du PHP ancien devient du Symfony.
- Le deuxième visuel change par rapport à la maquette : avec Excel seul, quelqu'un qui travaille sur papier ne se reconnaîtrait pas. Le texte nomme aussi les trois cas, et parle du travail sur le terrain, même sans réseau.
- Un halo orange entoure chaque cadre, réglé séparément pour chaque thème.

### L'écriture rapide
- Titres et textes s'écrivent une seule fois, à leur arrivée à l'écran.
- Vitesse : **70 caractères par seconde** pour les titres et **120** pour les textes. Un texte commence quand son titre est écrit, et un bloc branché sur le fil quand le courant l'atteint.
- Le texte complet est toujours dans la page. Seule sa couleur est masquée (CSS Custom Highlight). Si le navigateur ne sait pas le faire, le texte s'affiche directement.

### Sans animation
Si le visiteur a désactivé les animations, tout est affiché d'emblée : textes complets, visuels dans leur état final.

## 4. L'affichage selon les écrans

Point à mieux calibrer que dans la maquette.

- Largeurs contrôlées : 360, 390, 768, 1024, 1280, 1440, 1920 et 2560 px. Hauteurs courtes comprises (1366 × 768).
- Sur l'accueil, le titre, l'accroche et les deux boutons sont visibles sans défiler dès 1280 × 720.
- Un texte arrêté doit tenir en entier dans la fenêtre. Sinon, il défile normalement.
- Au-delà de 1440 px, le contenu grandit un peu au lieu de flotter au milieu du vide.
- Aucun défilement horizontal, zones tactiles d'au moins 44 px, page utilisable avec un zoom de 200 %.

## 5. Les pages

| Adresse | Rôle |
|---|---|
| `/` | Accueil |
| `/services/renfort-symfony-agence/` | Mission courte, périmètre clair, 300 €/jour |
| `/services/outil-metier-sur-mesure/` | Remplacer Excel, le papier ou les messages, sur ordinateur et sur téléphone Android ; sur devis |
| `/services/maintenance-migration-symfony/` | Montées de version, corrections, PHP historique |
| `/projets/` | Liste |
| `/projets/gameguesser/`, `/projets/cadence/`, `/projets/dimanche-batch/`, `/projets/la-recette-du-rythme/` | Le besoin, ce que j'ai construit, un choix technique expliqué, les liens |
| `/cv/` | Le CV en page web, avec téléchargement en PDF |
| `/contact/` | Le même formulaire que l'accueil |
| `/mentions-legales/`, `/confidentialite/` | Obligatoires |
| `404` | Retour vers l'accueil et les services |

- **Menu :** Services, Projets, CV, Contact. « Contact » reste visible en mobile ; les autres liens sont dans un menu dépliable.
- **Deux technologies, Symfony et Flutter :** Symfony reste la compétence principale. Flutter apparaît dans l'offre « outil métier », avec Cadence comme preuve. Pas de quatrième offre « application mobile ». Le titre de l'accueil parle du web et du mobile dès le lancement : « Développeur Symfony à Tours. Des applications web et mobiles pensées pour votre métier. »
- **Les technologies, sans mur de logos :** aucune liste sur l'accueil ; une ligne précise sur la page agences ; celles du projet, avec la raison d'un choix, sur chaque page projet ; la liste complète sur le CV.
- **Projets évolutifs :** chaque projet est un fichier de contenu. Les refontes prévues de Cadence (visuel, fonctionnalités) et de Dimanche Batch (passage de React Native à Flutter) mettront leur page à jour sans toucher au code, et le lancement ne les attend pas.
- **CV :** il dit « Ouvert à un CDI à partir de l'été 2027 », seule page à en parler. L'alternance y est indiquée telle quelle, comme dans le parcours de l'accueil. Aucun référent nommé.
- **PDF :** généré depuis la page `/cv/`, pour n'avoir qu'un texte à tenir à jour.
- **Disponibilité :** missions à distance, échanges le vendredi après-midi, en soirée ou le week-end. Aucune date de début sur le site : elle serait vite périmée.
- **Textes :** écrits ensemble, page par page, dans la PR de chaque page. Ton direct, à la première personne, avec des faits vérifiables.
- **Pas encore de client :** les textes décrivent ce que je propose (« je prends en charge »), jamais une habitude (« j'aide les agences »). Les projets sont présentés comme personnels.
- **Appel à l'action :** l'accroche de l'accueil pose deux questions, une pour les agences et une pour les entreprises. Le bouton « Parlons-en » y répond et mène à la section contact, dont le titre est « Vous avez l'idée ? Je la développe. »

## 6. L'identité visuelle

| Rôle | Clair | Sombre |
|---|---|---|
| Texte | `#2f313c` | `#9fa1ad` |
| Titres | `#2f313c` | `#dfe0e6` (ajout) |
| Fond | `#ebeef2` | `#0c0f13` |
| Vert | `#566645` | `#8d9f79` (éclairci, d'origine `#6c7b5b`) |
| Beige, brun | `#ebd8c1` | `#3e362e` |
| Orange | `#f69b5f` | `#ffa265` |

- L'orange sert aux boutons (avec un texte foncé) et au circuit, **jamais à du texte en clair** : son contraste y est de 1,85 pour 4,5 exigés.
- Titres en Space Grotesk, textes en Inter. Les polices sont servies par le site, sans appel à Google.
- CSS natif avec des variables, sans Tailwind : la page est très sur mesure et contient peu de composants répétés.

### Les images
- **Rangement :** dans le dépôt, sous `src/assets/`, dans un dossier par sujet (`projets/cadence/`, `portrait/`…). Pas dans `public/`, qu'Astro copie sans optimiser. Aucun service d'images externe.
- **Originaux du dépôt :** les plus nets possible, deux fois la taille affichée, en WebP peu compressé et sans métadonnées. C'est Astro qui réduit, pas nous : compresser deux fois abîme l'image. La commande est dans le README.
- **Images servies :** Astro crée au build des versions AVIF et WebP à plusieurs largeurs ; le navigateur choisit la plus adaptée. Objectif : 150 Ko au maximum par image affichée.
- **Chargement :** dès l'ouverture, mais après tout le reste (priorité basse), pour ne pas attendre en descendant. Dimensions fixées, pour que rien ne saute.
- **Captures de téléphone :** montrées à la taille d'un téléphone, côte à côte, jamais étirées sur toute la largeur.
- **Dessins et icônes :** en SVG. Seule exception au WebP : l'image de partage, en JPEG ou PNG, mieux acceptée par les réseaux sociaux.

## 7. La technique

```text
src/
  assets/        images d'origine, optimisées au build
  content/       services, projets et CV, validés par un schéma
  components/    circuit, visuels, formulaire, en-tête, pied de page
  layouts/       squelette commun : SEO, thème
  pages/         une page par adresse
  scripts/       fil, écriture, thème (TypeScript sans dépendance)
  styles/        variables et styles de base
worker/          réception du formulaire
tests/           unitaires et navigateur
```

- **Outils :** Node 24, pnpm (version fixée dans `package.json`), TypeScript strict, `astro check`.
- **Biome** pour le lint et le format. Son support des fichiers `.astro` est expérimental : s'il produit des faux positifs, les règles concernées sont coupées pour ces fichiers, comme dans La Recette du Rythme.
- **Le calcul du tracé est séparé du dessin**, pour pouvoir le tester sans navigateur.

### Le formulaire
1. Le visiteur remplit son nom, son email et son projet. Turnstile ne se charge qu'à ce moment-là.
2. `POST /api/contact` arrive au Worker. Les autres adresses sont servies directement comme fichiers.
3. Le Worker vérifie la taille, les champs, le champ piège puis Turnstile.
4. Il envoie l'email à `contact@antonyhuart.fr`, seule destination autorisée. « Répondre » s'adresse au visiteur.
5. Une animation, à concevoir, et un message confirment l'envoi. **Jamais si l'envoi a échoué** : le texte saisi est conservé et l'adresse email est proposée.

Rien n'est stocké. Sans JavaScript, l'adresse email reste utilisable.

### Le SEO
- Titre, description et adresse canonique propres à chaque page ; plan du site ; `robots.txt` ; image de partage.
- Données structurées `Person` au lancement. Celles d'une entreprise seulement quand elle existera.
- L'adresse `workers.dev` est exclue de l'indexation.

## 8. Les contrôles

| Contrôle | Ce qu'il vérifie |
|---|---|
| Biome, `astro check`, build | Style, types, contenu |
| Vitest, à partir de la PR 4 | Calcul du tracé, validation du formulaire, échecs d'envoi |
| Playwright (Chromium, Firefox, WebKit) | Navigation, liens internes, thème mémorisé, allumage et ses exceptions, formulaire, largeurs du §4, absence d'animation si demandée |
| axe, dans Playwright | Accessibilité de chaque page, dans les deux thèmes |
| Lighthouse CI (mobile) | Poids des images servies, performance ≥ 95, accessibilité 100, bonnes pratiques ≥ 95, SEO 100 |
| `pnpm audit` | Failles connues |

Budget de l'accueil : moins de 15 Ko de JavaScript compressé, hors Turnstile.

**CI**, sur le modèle de GameGuesser :
- contrôles rapides à chaque PR ; tests navigateur en local avant la PR, puis sur `main` avant la mise en ligne, et sur les PR de Renovate ; audit le vendredi à 11:00 UTC ;
- à la demande, avec l'étiquette `preview`, une copie temporaire du site pour une PR (*Previews* de Cloudflare) ;
- déploiement à chaque merge sur `main`, seulement si tout est vert, sans jamais interrompre un déploiement ;
- release-please après le déploiement, Renovate le vendredi après-midi.

## 9. Le découpage en PR

Les étapes 3 à 10 sont regroupées en quelques gros lots. Le code se relit en local, commit par commit ; une PR est ouverte à la fin d'un lot et laisse `main` dans un état sain.

| # | Étape | Terminé quand |
|---|---|---|
| 0 | Ce document | Il est validé |
| 1 | **Socle** : Astro, pnpm, Biome, tests, CI, Renovate ; suppression de l'ancien code et de son déploiement | La CI est verte sur une page vide et le README est à jour |
| 2 | **Déploiement** : Worker, mise en ligne depuis `main` | Un merge met la page d'attente en ligne |
| 3 | **Base visuelle** : couleurs, polices, thème, en-tête, pied de page, 404 | Les deux thèmes passent axe |
| 4 | **Accueil, le circuit** : interrupteur, allumage, fil, écriture | Le fil est juste à toutes les largeurs du §4 |
| 5 | **Services** : trois visuels, trois pages | Textes validés |
| 6 | **Projets** : accueil, liste, quatre pages | Textes et captures validés |
| 7 | **Parcours et CV** : page et PDF | Le PDF est propre à l'impression |
| 8 | **Contact** : formulaire, Worker, mentions légales, confidentialité | Un vrai message arrive dans la boîte |
| 9 | **SEO et performance** : partage, données structurées, Lighthouse CI, release-please | Les seuils du §8 sont tenus |
| 10 | **Mise en ligne** : domaine, redirections, suppression de la maquette | `https://antonyhuart.fr` répond |
| 11 | **Ménage après la v1.0.0** : suppression de ce qui ne servait qu'à la construction | Il ne reste que les outils utiles à l'entretien |

Pendant les travaux, l'ancien site reste en ligne tel quel : la branche `gh-pages` n'est plus modifiée avant la PR 10.

### La mise en ligne (PR 10)
- `antonyhuart.fr` est rattaché au Worker, à la place de l'enregistrement A actuel d'OVH.
- `www.` et `portfolio.` redirigent vers `antonyhuart.fr` (301).
- **Les enregistrements MX et le SPF d'OVH ne changent pas.** Réception et envoi sont testés avant et après.
- L'ancienne adresse GitHub Pages renvoie vers le nouveau site, et le lien du profil GitHub est mis à jour.
- Les décisions durables (Astro, Workers, formulaire) sont notées dans le coffre Brain.

### Le ménage après la v1.0.0 (PR 11)
Le site évoluera peu ensuite : on vérifie en local, et on n'entretient pas d'outil inutile.
- **Supprimé :** les aperçus en ligne par PR (`preview.yml`, réglages `previews` et `preview_urls`). La recette est gardée dans le coffre Brain pour de futurs projets.
- **Réexaminé, outil par outil :** toute dépendance qui ne sert ni à construire, ni à déployer, ni à vérifier une mise à jour est retirée.
- **Gardé :** `wrangler`, qui met le site en ligne et fait tourner le formulaire en local.

## 10. Ce qui dépend d'Antony

| Pour la PR | Action |
|---|---|
| 2 | Créer un jeton Cloudflare (modèle « Edit Cloudflare Workers ») et l'ajouter aux secrets GitHub avec l'identifiant du compte |
| 6 | Fournir une ou deux captures de Dimanche Batch |
| 8 | Vérifier l'adresse `contact@antonyhuart.fr` chez Cloudflare et créer le widget Turnstile |
| 9 | Autoriser GitHub Actions à créer des PR |
| 10 | Valider les changements DNS ; déclarer le site dans Google Search Console |
| Création de l'entreprise | Choisir une domiciliation, puis compléter les mentions légales (adresse, téléphone, numéro RNE) |

## 11. Laissé à la construction

Réglage fin du halo, de l'allumage, de la vitesse et de la forme du curseur ; textes définitifs ; dessin du menu mobile et des pages intérieures, dans l'esprit de l'accueil.

## Sources

- [Fichiers statiques Workers : facturation](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), [routage](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/), [en-têtes](https://developers.cloudflare.com/workers/static-assets/headers/)
- [Domaines personnalisés](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) et [déploiement par GitHub Actions](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/)
- [Envoi d'emails : tarifs](https://developers.cloudflare.com/email-service/platform/pricing/) et [restriction du destinataire](https://developers.cloudflare.com/email-service/configuration/send-bindings/)
- [Clés de test Turnstile](https://developers.cloudflare.com/turnstile/troubleshooting/testing/)
- [Support d'Astro dans Biome](https://biomejs.dev/internals/language-support/)
- [Mentions obligatoires d'un site d'entreprise](https://entreprendre.service-public.gouv.fr/vosdroits/F37351)
- WCAG : [éclairs](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html) et [animations automatiques](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)
- [Images dans Astro](https://docs.astro.build/en/guides/images/)
