# Maquette : les pages de services

Ouvrir `index.html` dans un navigateur. Le bouton en haut à droite change de thème. La page montrée est « Outils métier sur mesure » ; le modèle vaut pour les trois.

- `page.css` : la mise en page, seule partie nouvelle à intégrer.
- `composants.css` : copie des composants du site, pour que la maquette s'affiche. À ne pas intégrer.
- `page.js` : les réglages du mouvement sont en haut du fichier. Le reste imite les scripts du site.

Les couleurs, les tailles et les images viennent directement de `src/`.

## Les réglages

| Élément | Réglage |
|---|---|
| Écriture | 80 caractères par seconde pour les titres, 140 pour les textes (accueil : 70 et 120) |
| Sans écriture animée | Prix et délais (titre compris), questions et réponses : on y cherche une information précise |
| Dessin du haut | Se joue une fois en 3,6 s, quand 60 % du dessin est visible. Il est à l'écran dès l'ouverture : lié au défilement, il serait presque fini avant d'être vu |
| Fil | Tout droit, de la première étape à la lampe. Une boule par étape, aucune ensuite. Il se redessine quand une question s'ouvre |
| Étapes et questions | En nombre libre, sans rien changer au style |
| Sans animation | Textes complets, dessin dans son état final, fil et lampe allumés |
| Sans JavaScript | Textes complets, ni fil ni lampe ; les questions s'ouvrent quand même |

## Ce qui change pour les deux autres pages

| Bloc | Renfort Symfony pour agences | Maintenance et migration |
|---|---|---|
| Dessin du haut | `Ticket` | `Migration` |
| Ce que je prends en charge | Chaque point est une seule phrase : début en gras, pas de titre à part. La phrase qui renvoie vers la maintenance vient sous la liste | Même présentation. « Je ne fais pas de dépannage d'urgence » vient sous la liste |
| Un exemple réel | Pas de capture : l'intranet est privé. Le portrait de l'accueil la remplace | Pareil |
| Prix mis en avant | « 300 € par jour de 7 heures », avec le rythme juste en dessous | « 300 € », sous le libellé « Diagnostic » |
| Objet de l'email | Renfort Symfony | Maintenance et migration |

## Les liens

- **Depuis l'accueil :** un lien sous le résumé de chaque service, dans le bloc de texte qui reste à l'écran. C'est un bouton discret (`variant="quiet"`), pour garder un seul bouton orange. Il se branche sur le même nœud du fil que le résumé.

  | Service | Destination |
  |---|---|
  | Outils métier sur mesure | `/services/outil-metier-sur-mesure/` |
  | Renfort Symfony pour agences | `/services/renfort-symfony-agence/` |
  | Maintenance et migration | `/services/maintenance-migration-symfony/` |

  Libellé proposé : « Voir le déroulement et les prix », complété pour les lecteurs d'écran par le nom du service.
- **Menu d'une page de service :** « Services » est souligné et mène à `/#services` ; « Contact » descend au contact de la page, sans renvoyer à l'accueil.
- **« Parlons-en » :** en haut, il descend au contact ; en bas, il ouvre un email. L'adresse est écrite à côté, pour qui n'a pas de logiciel de messagerie.
