# Performance du site public — 7 décembre 2026

## Mesures et limites

Un audit Lighthouse 13.7.0 a été lancé sur l’accueil public, en simulation mobile,
sans connexion au CRM ni soumission de formulaire. Le rapport indique un chargement
incomplet et un processeur plus lent que la calibration attendue. Il contient aussi
des scripts et styles injectés par le logiciel de sécurité local, absents du code
WE MOVE. Son score n’est donc pas utilisé comme référence fiable de performance du
site. Aucune protection de l’ordinateur n’a été désactivée ou contournée.

Le rapport brut reste local : `output/performance-mobile/accueil-avant.report.html`.
Il ne représente pas des Core Web Vitals terrain ni une prévision de classement.

## Corrections locales

### Polices servies depuis le site

Outfit, Plus Jakarta Sans et Roboto Slab sont désormais fournies par des fichiers
WOFF2 locaux, avec leurs licences et empreintes SHA-256. Les fichiers de polices
ne sont pas modifiés. Les familles, plages de graisses et 13 sous-ensembles Unicode
sont conservés ; `font-display: swap` reste actif. Les trois fichiers Latin utilisés
dès l’en-tête et le titre sont préchargés, soit 93 876 octets au total. Les autres
sous-ensembles ne se chargent que si le texte les nécessite.

La feuille Google Fonts externe et les deux connexions anticipées vers ses domaines
sont retirées du modèle HTML. Cela supprime une dépendance externe du chemin de
rendu, sans ajouter de service tiers ni de dépendance npm au projet.

### Compression des réponses publiques

La compilation génère des versions Brotli et gzip des fichiers texte statiques.
Le serveur choisit une représentation selon `Accept-Encoding`, conserve le type
MIME et ajoute `Vary: Accept-Encoding`. Les fichiers d’assets nommés par leur hash
conservent leur cache immuable ; les pages HTML conservent leur revalidation.

Mesures des fichiers de la compilation validée, hors en-têtes HTTP :

| Ressource | Sans compression | Brotli | gzip |
| --- | ---: | ---: | ---: |
| HTML d’accueil | 68 560 octets | 10 538 octets | 12 175 octets |
| CSS principal | 266 426 octets | 40 109 octets | 44 735 octets |
| JavaScript principal | 323 278 octets | 91 907 octets | 99 054 octets |

Ces chiffres comparent les représentations d’un fichier ; ils ne sont pas un gain
mesuré de temps de chargement, de trafic ou de classement. Ils n’incluent pas les
photos ni les polices et ne signifient pas que chaque navigation télécharge tout.

Les API et le HTML des routes `/crm` et `/demandes` sont exclus. Aucun traitement
métier, droit, donnée client ou réglage de facturation n’est modifié.

### Garde-fou du pré-rendu

Le script refuse de reprendre un `dist/index.html` déjà rempli. Auparavant, le lancer
seul une seconde fois pouvait recopier le contenu de l’accueil dans les autres pages.
Le refus intervient désormais avant toute réécriture. La commande correcte reste
`npm run build`, qui régénère d’abord le modèle vide avec Vite.

## Contrôles

- TypeScript et compilation complète, terminés avec succès.
- 65 suites de livraison sur données temporaires isolées, aucun envoi réel.
- Après le garde-fou et la compilation finale : nouveaux contrôles SEO et performance,
  dont refus d’un second pré-rendu sans modification du HTML existant.
- Tests HTTP synthétiques : Brotli, gzip, identité, encodages refusés par `q=0`,
  HEAD, types MIME, cache, fichiers absents et exclusions privées.
- Contrôle navigateur local à 390 et 1440 px sur accueil, services et particuliers :
  polices effectivement chargées, aucune requête Google Fonts, CSS reçu compressé
  en gzip dans ce navigateur, revalidation des polices acceptée (304), aucun
  débordement horizontal ni erreur JavaScript. Le serveur de contrôle ne charge
  pas le CRM et refuse les appels API.

Preuves : `output/performance-mobile/validation.log`, `controle-navigateur.json`
et les captures du sous-dossier `visuels`.

## Publication et suivi

Corrections préparées et validées localement, pas encore déployées à la rédaction
de ce bilan. Après publication, contrôler les en-têtes et les fichiers sur le site
public. Pour un bilan mobile représentatif, utiliser ensuite une mesure externe
ou les données terrain disponibles, en conservant la distinction entre laboratoire
et utilisateurs réels.

## Références

- [Lighthouse, outil officiel](https://github.com/GoogleChrome/lighthouse)
- [web.dev : chargement des polices](https://web.dev/articles/optimize-webfont-loading)
- Licences : dépôt officiel [google/fonts](https://github.com/google/fonts),
  copies conservées dans `public/fonts`.
