# Dates de modification du contenu public

Le registre `src/data/publicContentUpdates.json` alimente les balises `lastmod`
des deux sitemaps. Il est lu pendant le pré-rendu et n'est pas importé dans le
JavaScript du navigateur. Les dates ne sont pas des dates de publication initiale.

La première série contient 18 dates de changements significatifs vérifiés dans
l'historique Git : contenus, descriptions et liens contextuels. La référence
`sourceCommit` permet de retrouver la modification correspondante. Les autres
pages restent dans le sitemap sans date, faute de vérification aussi précise.

## Lors d'une prochaine modification

1. Après une modification significative du contenu principal, des liens ou des
   données structurées, mettre à jour uniquement l'entrée de la page concernée.
   Utiliser la date réelle de cette modification au format `YYYY-MM-DD`.
2. Mettre à jour aussi les pages dont le contenu visible a effectivement changé
   par dépendance, par exemple le journal lorsqu'un titre ou un extrait change.
   Ne pas étendre automatiquement une date à toutes les pages partageant un fichier.
3. La référence Git est facultative pendant la préparation du changement. Retirer
   une ancienne référence devenue inexacte ; renseigner le nouveau SHA complet
   lorsqu'il est disponible. Ne pas inscrire de référence fictive.
4. Si la date ne peut pas être établie, omettre l'entrée. Le générateur n'invente
   aucune valeur à partir de la date de compilation ou de la date du jour.
5. Exécuter `npm run build` puis `npm run test:seo` et vérifier les deux XML.

Une recompilation, une compression ou une modification du seul copyright ne
justifient pas de renouveler ces dates. Les corrections de démarrage du 28 décembre
n'ont donc pas remplacé les dates éditoriales précédemment vérifiées.

Le contrôle de compilation refuse les dates invalides ou futures, les références
Git mal formées et les entrées ne correspondant pas à une URL indexable du
catalogue. Les pages CRM, les URL inconnues et les paramètres de suivi sont exclus.
Les mêmes dates sont utilisées dans le sitemap global et le sitemap du journal.

Google considère le sitemap comme une indication ; il ne garantit ni exploration,
ni indexation, ni position. Les valeurs `priority` et `changefreq` ne sont pas
ajoutées : Google indique les ignorer.

Source : [Google Search Central — Construire et envoyer un sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap#additional-notes-about-xml-sitemaps).
