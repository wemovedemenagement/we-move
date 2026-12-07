# Veille temporaire du site et du CRM

La variable d’exécution App Hosting `SITE_MAINTENANCE=true` active une réponse
HTTP 503 avant le parseur des formulaires, les routes API et les fichiers statiques.
Le site public et le CRM présentent une page autonome sans script ni formulaire.
Les API refusent les lectures et écritures applicatives avec un message JSON 503.

Aucune suppression de base, compte, document, fichier ou secret n’est effectuée.
Les règles IAM et les réglages de facturation sont conservés. Les services cloud
restent provisionnés : cette veille ne constitue pas un arrêt de facturation cloud.

Pour remettre en ligne : changer `SITE_MAINTENANCE` en `"false"` dans
`apphosting.yaml`, valider et publier ce changement sur le backend WE MOVE.
Ne pas activer `CRM_BILLING_LIVE_ENABLED` à cette occasion.

Contrôles : `node scripts/test-maintenance.mjs`, puis `npm run validate:release`.
Après publication, vérifier les réponses 503 de `/`, `/crm/` et `/api/quotes`,
le commutateur de veille, le commit servi et les protections du stockage.
