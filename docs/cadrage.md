# Cadrage du portfolio

À lire avant de travailler. Ce fichier ne contient que ce qu'Antony a validé. Il l'emporte sur le [document de design](superpowers/specs/2026-12-02-refonte-portfolio-design.md) s'ils se contredisent.

Le dépôt est public : rien de confidentiel ici.

## Objectif

Donner confiance et amener des demandes de projet. Action principale de chaque page : prendre contact.

## Cible, par priorité

1. **TPE et PME** qui gèrent leur activité avec Excel, du papier ou des messages.
2. **Agences web** qui veulent déléguer une partie d'un projet Symfony.
3. **Équipes** qui ont une application PHP ou Symfony à maintenir ou à migrer.

Les recruteurs trouvent ce qu'il leur faut sur la page CV.

## Offre

Trois services, une page pour chacun :

1. **Outils métier sur mesure** : Symfony pour le web, Flutter pour le mobile (Android). À partir de 1 500 €, prix fixe sur devis.
2. **Renfort Symfony pour agences** : 300 € par jour de 7 heures.
3. **Maintenance et migration** : toutes les versions de PHP et de Symfony. Diagnostic à 300 €, puis devis. Pas de dépannage d'urgence.

**Diagnostic :** une journée au maximum, payée à la commande, avec un court compte rendu écrit. Il n'est pas déduit du devis et peut conclure qu'une reprise n'est pas raisonnable.

**Agences :** la marque blanche est acceptée.

**Après la livraison d'un outil :** l'hébergement est au nom du client et payé par lui, Antony l'installe. Le code appartient au client une fois tout payé. Les défauts sont corrigés gratuitement pendant 3 mois ; les nouveautés sont sur devis.

Pour un prix fixe, le périmètre est écrit et tout ajout fait l'objet d'un nouveau devis. Paiement pour les trois services, hors diagnostic : 30 % à la commande, le reste à la livraison. Micro-entreprise : afficher « TVA non applicable ».

Pas de vente de sites vitrines.

**Disponibilité :** 10 à 15 heures par semaine, le soir et le week-end, un seul projet à la fois. Ce rythme est indiqué partout où le tarif journalier apparaît.

**Délais :** au cas par cas, fixés dans le devis avec la date de démarrage, et calculés sur 10 heures par semaine. Repères : environ 1 mois pour un petit outil, 2 mois pour un outil plus complet. Un grand projet est découpé en étapes, chacune avec son devis et une version utilisable.

## Ton

- Direct, à la première personne, sans jargon. L'accroche parle d'abord du client.
- « Je prends en charge », pas « j'aide les agences » : aucun client, avis ou résultat inventé.
- TLD : dire ce qui a été fait pour montrer les compétences, sans détail interne.
- Formules refusées : « Réponse sous 48 h », « premier échange gratuit », « je peux commencer dès maintenant ».

## Design

Le style Circuit, ses couleurs et sa maquette sont conservés. Les espacements, la vitesse d'écriture et la lampe ont été réglés par Antony : ne pas les changer sans son accord.

Sur téléphone, seuls le titre et le texte du haut de page s'écrivent. Tous les autres textes sont affichés directement, sur toutes les pages.

Les textes y sont aussi un peu plus petits que sur ordinateur : 16 px pour les textes courants, 17 px pour les introductions et les résumés. Les titres gardent leur taille.

Sur l'accueil, le bouton de chaque service est orange.

### Les pages de services

Le même modèle pour les trois, dans cet ordre :

1. promesse et bouton « Parlons-en » ;
2. ce que je prends en charge ;
3. un exemple réel ;
4. le déroulement ;
5. prix et délais, visibles sans clic ;
6. questions fréquentes ;
7. contact.

La [maquette](maquette/services/index.html) est validée. Sur les pages intérieures :

- le fil est discret : il part du déroulement, relie les étapes et finit sur la lampe du contact ;
- l'écriture animée est conservée, un tout petit peu plus rapide que sur l'accueil (80 caractères par seconde pour les titres, 140 pour les textes) ; un texte commence quand son titre est entièrement écrit ;
- le dessin du service est repris en haut de sa page et se joue seul, une fois ;
- l'exemple réel est illustré par Cadence, avec une légende, pour les outils métier, et par le portrait d'Antony pour les deux autres services ;
- un seul bouton orange est visible à la fois ;
- le contact se fait par email jusqu'au lot 2.

## Qui fait quoi

| Rôle | Livre | Ne fait pas |
|---|---|---|
| Chef de projet | Cadrage, répartition, contrôle final, mise à jour de ce fichier | Code, textes, maquettes |
| Designer | Structure des pages et maquettes | Code du site |
| Rédacteur | Textes, titres et descriptions Google | Code du site |
| Développeur | Code, tests, intégration des maquettes et des textes, commits après validation d'Antony | Textes et choix visuels définitifs |
| Antony | Validation, merges | |

Ordre de travail : structure, textes, maquette, intégration, contrôle. Antony valide chaque étape.

Seul le Développeur modifie le code et lance les tests ou le build. Toute nouvelle décision est transmise au Chef de projet, qui la note ici.

## Plan

1. **Services** : les trois pages, et l'accueil ajusté (TPE et PME d'abord, tarifs, rythme).
2. **Contact et pages légales** : formulaire, mentions légales, confidentialité.
3. **Projets et CV** : les pages projets, le CV et son PDF.
4. **Mise en ligne** : relecture, SEO, performance, nom de domaine.

Si le temps manque, le site peut ouvrir sans les pages détaillées des projets.

## Mise en ligne

Le jour de la création de l'entreprise, avec les mentions légales complètes. D'ici là, les textes sont écrits comme si elle existait, sans inventer d'information légale.
