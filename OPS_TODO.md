# OPS_TODO — Zabelie

## Fiches préparées par un assistant (11 novembre 2026) — ce qui attend le porteur

Lot 3b, demandé par le porteur le 2026-11-11 (« go lot 3b »). Détail : `docs/24`
(section « Fiche préparée par un assistant »), migration
`0171_zabelie_fiches_preparees.sql`. PR marquée À ARBITRER : les trois décisions
ouvertes ont été prises dans le sens recommandé par l'agent.

1. ⏳ **Arbitrer** : un assistant dépose une fiche préparée et ne coche jamais
   la politique des produits interdits ; le vendeur relit, accepte et envoie.
2. ⏳ **Appliquer `0171` AVANT de fusionner le code.** Sans elle, créer une clé
   qui prépare rend 503 (la contrainte de `0121` refuse la portée) ; les clés
   ordinaires et tout le reste continuent de marcher. `0171` ne dépend pas de
   `0170` (que le registre de production porte comme appliquée le 2026-11-08,
   lu le 2026-11-11 : la ligne « Appliquer `0170` » ci-dessous est périmée).
3. ⏳ **Faire relire les textes kreyòl** (`prepared.*`, `apikeys.prepare*`, la
   mention de l'outil dans le contrat de l'API vendeur) : ils sont de l'agent.

## Rapprochement des paiements par pg_cron (7 novembre 2026) — ce qui attend le porteur

Décision du porteur le 2026-11-07 (« pg_cron Supabase »), après mesure : GitHub
ne lançait le rapprochement que 3 à 8 fois par jour au lieu de 288 (écart
médian 4 h 30, maximum 10 h). MonCash n'a pas de webhook. Détail : `docs/04` §3,
migration `0170_zabelie_rapprochement_pg_cron.sql`.

1. ⏳ **Appliquer `0170`** après fusion et CI verte. Sans le secret, elle est
   inerte : chaque passage note `secret_absent` et n'appelle rien.
2. ⛔ **Poser le secret dans Vault, geste du porteur** (secret = arrêt ferme),
   dans l'éditeur SQL Supabase, avec la valeur de `RECONCILE_SECRET` :
   `select vault.create_secret('<valeur>', 'zabelie_reconcile_secret');`
   Vercel la garde en « sensible » et ne la rend pas : si elle est perdue, en
   générer une nouvelle et la poser aux trois endroits (`docs/11` §2.1).
3. ⏳ **Contrôler dix minutes après** :
   `select dernier_passage, derniere_issue from zabelie_rapprochement_config;`
   doit dire `appel_envoye` il y a moins de 5 minutes.

## Chantier design et typographie (7 novembre 2026) — ce qui attend le porteur

Audit : `docs/design/AUDIT-0.md`. Phase 1 : `docs/design/PHASE-1.md`. Phase 2 :
`docs/design/PHASE-2.md`. Phase 3 : `docs/design/PHASE-3.md`. Phase 4 :
`docs/design/PHASE-4.md`. Phase 5 et bilan : `docs/design/RAPPORT-FINAL.md` ;
référence durable : `docs/design/DESIGN-SYSTEM.md`. Décisions prises : V-25 à V-29
(`docs/02-DECISIONS.md`). Aucune écriture en production, aucune variable posée.
Une phase ne démarre qu'après la validation de la précédente.

1. ✅ **Fusion des trois premières PR**, sur « fusion » du porteur le
   2026-11-07 : audit (#473) et Phase 1 (#474) fusionnés en squash et
   vérifiés en ligne ; Phase 2 (#475) fusionnée par la fusion automatique
   demandée. Phase 3 (#476) fusionnée de même, sur « Fusionne et Phase 4 ».
   Phase 4 (#477) validée le 2026-11-07 (« Je valide tel quel ») et fusionnée.
   Phase 5 (#478) validée le 2026-11-07 (« Fusionne »), fusionnée et vérifiée
   en ligne. Le chantier est clos ; les points ouverts ci-dessous restent.
2. ✅ **A12, badges** : tranché le 2026-11-07 (V-26), recommandation acceptée.
3. ⛔ **A11, arrêt ferme** : `NEXT_PUBLIC_SUPABASE_IMAGE_TRANSFORM` n'est pas
   active. Vérifier le plan Supabase puis activer, ou laisser éteint. Variable
   d'environnement, peut-être une dépense : geste du porteur, ou autorisation
   expresse.
4. ⛔ **A13, arrêt ferme** : la phrase de promesse de paiement. « Versement
   automatique à J+7 » est inexact. Texte déjà en ligne soumis : « Vandè a pa
   touche anvan li remèt li » / « Le vendeur n'est payé qu'après la remise ».
5. ⏳ **Chemin de l'argent** : les `h1` du paiement, de la facture et de la
   recharge restent à 24 px, contre 28 px ailleurs, parce que le brief interdit
   d'y toucher. Dire si l'on retire ces deux classes. Même raison en Phase 2 :
   leurs boutons gardent leur écriture à la main, et « Mande yon retrè » reste
   à 38 px. La Phase 4 n'y a pas touché non plus (V-28) : il faut une réponse
   explicite avant toute retouche de présentation de ces fichiers. Phase 5 :
   la mention légale de la recharge (`app/rechaj/page.tsx`) rend 4,0:1 en
   clair ; c'est la seule exception nommée du script de contraste.
6. ⏳ **TBT de la connexion**, mesuré en Phase 2 : 64 → environ 130 ms, sans
   code ajouté (le build a changé l'ordre d'exécution de deux fichiers). À
   suivre en Phase 5.
7. ✅ **LCP de l'accueil**, Phase 3 : 2 909 → 3 009 ms (4G lent simulé), la
   police d'accent coûtant ~100 ms ; la cible de 2,5 s n'était déjà pas tenue.
   Tranché le 2026-11-07 : « Garder l'accent » (V-27). Reste à viser 2,5 s en
   Phase 5, sur le chargement des polices du titre.
8. ⏳ **A14, ordre mobile** : attend A13 (la promesse passerait dans le
   sous-titre du hero). L'ordre actuel est conservé.
9. ✅ **A19, barre inférieure : quatre entrées** (accueil, rayons, panier,
   compte), sans « recherche ». Tranché le 2026-11-07 : « Je valide tel quel »
   (V-28).
10. ⏸ **A17 et A18**, Phase 4 : pas de connexion par téléphone (aucun
    fournisseur SMS admis) ; indicateur d'étapes et résumé collant reportés
    à l'ouverture d'une page de commande et du paiement groupé.
11. ✅ **LCP de la connexion**, Phase 4 : 2 876 → 3 302 ms (4G lent simulé),
    dû à la police du mot d'accent. Tranché le 2026-11-07 : l'accent est
    gardé (V-28). Reste à viser en Phase 5, avec les polices du titre de
    l'accueil (point 7).
12. ✅ **« Èd sou WhatsApp »** dans la barre de confiance de l'accueil : reste
    un texte ; le menu du compte est le seul accès à WhatsApp. Tranché le
    2026-11-07 (V-28).
13. ✅ **« pwodwi »**, tranché le 2026-11-07 (V-29) : 125 occurrences de
    « pwodui » remplacées dans `app/`, `components/` et `lib/`, garde
    `tests/kreyol-graphie.test.ts`. Restent 9 « pwodui » dans les conditions
    d'utilisation et la politique de confidentialité, versionnées : à reprendre
    à leur prochaine version. La base écrit déjà « pwodwi » (7 libellés de
    rayons, lus le 2026-11-07).
14. ⏳ **Formulaire vendeur physique** (`components/physical-product-form.tsx`) :
    une trentaine de textes en dur, français et kreyòl mêlés, contre la règle
    kreyòl d'abord. Lot dédié, avec relecture native.
15. ⏳ **Libellés de rayons non traduits** : ils viennent de
    `zabelie_categories`, donc d'une écriture en base de production.

## Notifications de vente, page fermée — niveau 2 (31 octobre 2026) — ALLUMÉ le 2 novembre

Décision du porteur : « go niveau 2 » (services de notification des
navigateurs validés, politique mise à jour). Construit : abonnement par
appareil dans « Mes ventes », envoi à chaque confirmation de paiement
(`notifyOrderPaid`), signal SANS contenu (le service worker écrit le texte),
politique `confidentialite-v6` (migration `0169`, **APPLIQUÉE en production le
2026-10-31 17:26:40Z** avant la fusion de #468 — autorisation permanente du
2026-08-17, SQL reçu == fichier, md5 `60e51ac7…`, sha256 `971c4d4a…`, registre
à 169 lignes) — chaque compte ré-accepte une fois. Vérifié en ligne :
`/confidentialite` porte `confidentialite-v6`.

1. ✅ Paire générée par l'agent le 2026-10-31 (`scripts/generer-cles-vapid.mjs`),
   remise au porteur en fichier ; la clé PRIVÉE n'a été écrite ni dans le dépôt,
   ni dans le Google Doc « Zabelie », ni en clair dans la conversation.
2. ✅ **Posées par le porteur dans Vercel et redéployées** (signalé le
   2026-11-02). Vérifié en ligne le 2026-11-02 01:31Z : `POST /api/seller/push`
   sans session répond **401** « Authentification requise » au lieu de 404
   « pas encore activée » — `lireClesVapid()` rend donc une paire VALIDE (les
   trois variables présentes, la clé privée engendre bien la clé publique,
   sujet `https://zabelie.com`). Le service worker en ligne porte les écouteurs
   `push` et `notificationclick`.
3. ⏳ Reste au porteur — l'essai de bout en bout, que l'agent ne peut pas faire
   (il faut un vrai téléphone et un compte vendeur) : « Mes ventes » →
   « Recevoir une notification à chaque vente » → autoriser ; puis une vente.
   Sur iPhone, ajouter d'abord Zabelie à l'écran d'accueil. Preuve en base :
   une ligne dans `zabelie_push_abonnements` à l'activation, une dans
   `zabelie_push_ventes` (avec `appareils` ≥ 1) à la vente.

Limites dites : un navigateur web ne peut pas imposer un son « cha-ching »
(c'est la sonnerie de notification du téléphone) ; une vente gratuite (0 HTG)
ne passe pas par `notifyOrderPaid` et ne notifie pas.

## Litige du 22 août — CLOS (30 octobre 2026)

Instruction directe : « clôture le litige ». Écriture en production le
**2026-10-30**, par l'agent via MCP, sur ce signal explicite (hors autorisation
permanente : écriture sur une commande et le grand livre). Commande `c797080d…`
(« fxccxfdf », service, **0 HTG**, rail `gratis`, pas en mode réel) close **en
faveur de l'acheteur** par la voie officielle, `refund_order` — l'équivalent de
`POST /api/admin/refund` : trace d'audit n° 140 (`order.refund`) écrite AVANT
l'acte, escrow `reversed`, écriture compensatoire de 0 HTG, commande `refunded`.
Pourquoi l'acheteur : le vendeur n'a jamais déclaré d'envoi (`shipped_at` nul)
et l'acheteur a signalé la non-réception ; `zabelie_mark_received`, seule voie
« vendeur », exige un envoi déclaré. Vérifié : invariant 0033 tenu (0 = 0 + 0),
file d'opérations vide, 0 commande `disputed`, aucun justificatif de
remboursement dû (montant nul), aucun webhook. Le suivi de remise reste
`action_required` (`refund_order` n'y touche pas) : aucun balayage ne le relit.

✅ **Garde serveur — décidé par le porteur le 2026-10-31 (« go »), migration
`0168`, APPLIQUÉE en production le 2026-10-31 01:05:23Z** (autorisation
permanente du 2026-08-17 ; SQL reçu == fichier, md5 `7ea3cc9f…`, sha256
`3ab98cb4…` ; registre à 168 lignes, `journal_supabase`). Première tentative
abandonnée sans effet : le MCP exige une confirmation pour un `drop trigger`,
inrépondable depuis une session d'agent ; fichier passé en `create or replace
trigger` (choix porteur « Option 2 »). Les fonctions de remise ne lisaient que l'état de remise : une
commande remboursée AVANT l'envoi restait déclarable par le vendeur. Mécanisme
retenu, plus petit que celui proposé : un déclencheur sur `orders` qui, au
passage EN `refunded`, met la remise encore ouverte (`awaiting_shipment`,
`shipped`) en `action_required` — l'état que ni la déclaration d'envoi, ni le
code de remise, ni la réception n'acceptent. **Aucune fonction d'argent
touchée** (ni `refund_order`, ni `zabelie_mark_received`, ni l'escrow).
Éprouvé : `supabase/tests/remise_remboursement.test.sql`, rouge sans la
migration et sur quatre mutations. ⚠️ **Reste ouvert** : les avis déjà
programmés (`shipped_buyer`, `reminder_buyer`) d'une commande remboursée
partiraient quand Resend sera branché — même décision que `reminder_buyer`
après réception (`docs/77` §12.8 n° 2), gelée par D-10→D-14.

## E-mails du 22 août — annulés (30 octobre 2026)

Instruction directe : « annule les 2 mails du 22 ». Écriture en production le
**2026-10-30 04:08:38Z**, par l'agent via MCP, sur ce signal explicite (hors
autorisation permanente : écriture sur des données réelles). Les deux reçus
`order_paid_buyer` et `order_paid_seller` de la commande `c797080d…` (en litige)
n'étaient jamais partis faute de `RESEND_API_KEY`, et la file n'a aucune limite
d'âge : ils seraient partis au branchement de Resend. Lignes **conservées**,
marquées `abandonne_a` avec le motif dans `last_error` ; trace d'audit n° 139
(`outbox.annuler`). File d'envoi : 0 message en attente. Resend peut être
branché sans envoi rétroactif.

## Salle d'essayage — activation (29 octobre 2026, soir)

Instruction directe : « Active la salle d'essayage ». Choix : Genlook, et le
compte du porteur (`eliezer`) comme premier vendeur pilote — **activé**
(trace d'audit n° 138). Politique passée en `confidentialite-v5` (migration
`0167`) : chaque compte ré-accepte une fois. Reste au porteur, dans l'ordre
(`tasks/essayage-todo.md` §6.3) :

1. Créer le compte Genlook et sa clé API (10 essais offerts, puis 0,04 $).
2. Vercel → Production : `GENLOOK_API_KEY`, `ZABELIE_ESSAYAGE_FOURNISSEUR=genlook`,
   `ZABELIE_ESSAYAGE_ENABLED=true`, puis redéployer.
3. Publier un vêtement depuis le compte pilote, et l'essayer depuis le compte
   acheteur (un vendeur ne peut pas essayer sa propre fiche).

⚠️ Le test à l'aveugle (20 photos de clientes haïtiennes) a été sauté sur
décision du porteur : la qualité du rendu sur peau foncée n'est pas mesurée.

## Audit pré-lancement — décisions rendues (29 octobre 2026)

Constat complet : [docs/78](docs/78-AUDIT-PRELANCEMENT-2026-10-29.md). Aucune
faille critique ; ce qui bloque l'ouverture n'est pas le code. À trancher par
le porteur, dans cet ordre :

1. MonCash en production (`docs/56`), puis première transaction réelle
   (`docs/76`, `docs/22`) — 14 sessions sandbox, aucune payée.
2. Catalogue : 1 produit publié sur 11 ; recruter et photographier avant toute
   promotion.
3. `RESEND_API_KEY` : file vide depuis l'annulation des 2 reçus du 22 août (audit n° 139).
4. ~~Litige du 2026-08-22 (commande `c797080d…`) à clore.~~ Clos le 2026-10-30 (audit n° 140).
5. Mots de passe divulgués : contrôle HIBP fait dans le code (`docs/78` §7) ;
   la protection native, non contournable, exige le plan Pro.
6. Règles d'argent M1 (prix flash et variantes) et M2 (facture d'un pro
   suspendu, crédit sans maturation — avec conseil, `docs/17`).
7. M3 (pixels vendeurs et cookie lisible).
8. L1 : plafond d'un code promo ou usages gelés par les sessions abandonnées
   (BL-133) — `docs/78` §7.

Correctifs appliqués le même jour (`docs/78` §7) : L2-L10, M1, et le volet
sûr de M2 (facture d'un pro suspendu non payable).

Sonde publique rejouée chaque jour (12 contrôles) : un échec du workflow
« Vérification après déploiement » hors push = une protection tombée sans
déploiement.

## Reprise Storage — objets historiques et limite de bucket (23 octobre 2026)

Lot P1 local sur `fix/storage-restore-historical-limit`, base main `c15ebce66`.
Le script existant refusait un objet exporté avant une baisse de limite du
bucket : la contrepreuve synthétique mesure 20 octets pour une limite de 8.
Réutiliser export, manifeste, empreintes et restauration locale existants ;
aucune nouvelle route, table, migration ou procédure de sauvegarde parallèle.
Inventaire et preuves : [docs/67 §32](docs/67-AUDIT-ARCHITECTURE-2026-10-04.md#32-reprise-storage--objets-historiques-plus-grands-que-la-limite-du-bucket-23-octobre-2026).

Créer le bucket avec ses restrictions sauvegardées, confirmer cette création,
puis élargir seulement sa limite de taille au maximum vérifié pendant la copie
et la relecture SHA-256. Le bloc `finally` réapplique les réglages exacts,
même après erreur ; un échec de rétablissement interdit toute réussite.
Visibilité, MIME et plafond global restent inchangés ; aucun écrasement.
Une création concurrente ou non confirmée ne déclenche aucune mise à jour.
Après interruption, repartir sur une nouvelle instance locale vide.

Preuves locales : contrepreuve initiale 5/13, puis 13/13 ; revue indépendante
et cas de réponses perdues : 11/16 avant correction, puis 16/16 ciblés,
sans échec ni saut. ESLint ciblé et contrôle de diff réussissent.
Préflight 21/21 et TypeScript complet réussissent ; lint complet sans erreur,
dix avertissements dans des fichiers inchangés. Suite complète sous
restrictions Windows : 2 378 tests, 2 375 réussites, un échec du test existant
ESLint Next (zéro diagnostic au lieu d’un), deux sauts de jonctions `EPERM`.
Le fichier concerné passe ensuite 19/19 sans saut avec les permissions de
fichiers nécessaires, environnement assaini et garde réseau identiques.
Le premier bilan reste un échec ; il n’est pas remplacé par ce contrôle ciblé.
La CI de la tête exacte reste à consigner.

Répétition réelle locale du 23 octobre (America/Toronto) : cinq buckets et
un objet copiés dans une instance isolée neuve, empreinte SHA-256 relue et
réglages sauvegardés exacts vérifiés. La preuve privée est distincte des tests
synthétiques. Les parcours Auth/applicatifs, l’automatisation et les autres
réserves opérationnelles restent ouverts ; aucune fusion, publication ou
clôture globale n’est annoncée.

## Clôture technique bornée et dernier lot admin (23 octobre 2026)

Référence publiée : #415, main cdef62f, arbre 389aace53951174808d0fe7433a98857ece74710.
La [CI main 39950553886](https://github.com/eliezerphilippe0-spec/Zabelie-Digi/actions/runs/39950553886)
réussit en tentative 1 : 2 351 unités et 468 E2E en 468 tentatives initiales,
sans retry/flaky/échec/saut. Les 47 étapes des trois jobs, SQL isolé et
restauration passent. Le [workflow public 39950553889](https://github.com/eliezerphilippe0-spec/Zabelie-Digi/actions/runs/39950553889)
réussit ; commit attendu, readyz et six protections vérifiés. ClamAV reste
distinct des E2E. Les anciens états d'attente et retries restent historiques.

[docs/67 §30](docs/67-AUDIT-ARCHITECTURE-2026-10-04.md#30-réconciliation-des-livraisons-et-frontière-de-clôture-23-octobre-2026)
réconcilie les constats et livraisons sans reconstruire l'existant.
Sept opportunités facultatives, deux décisions métier et neuf réserves
d'exploitation restent hors clôture : aucune activation 0151/0152, recette
financière réelle ou décision juridique n'est déduite des validations.
Le contrôle 0152 du 20 octobre reste daté ; 0056 demeure gelée en production.

Dernier correctif local sur fix/admin-statut-verifie : product-status valide
objet/UUID avant UPDATE et exige une ligne retournée avant succès/audit,
sinon 404 pour le produit absent.
Une route modifiée (14 ajouts/5 suppressions), harnais réutilisé et quinze
nouveaux contrats ; avant patch 5 verts/10 rouges, après patch 47 ciblés verts.
Suite locale 2 366/2 366 sans échec/saut ; lint zéro erreur et dix avertissements
Windows existants, audit production zéro vulnérabilité et revue favorable.
Build puis types réussis ; douze parcours MFA en douze tentatives initiales,
sans retry/flaky/échec/saut. Les 468 E2E de la nouvelle tête, la PR et sa CI
exacte restent à consigner. Détails au §31. Clôture finale
préparée sous ces réserves, sans fusion ou publication annoncée de cette branche.
Aucun nouveau chantier au-delà de ce périmètre.

## Pixels vendeur — identité du formulaire (23 octobre 2026)

Objectif P2 sur fix/pixels-identite-formulaire, base main f83c1d63 : un écran
A sous session B reçoit 403 avant toute requête pixels, et un refresh RSC B
remonte les champs et messages liés à B. UUID attendu obligatoire : 422
invalid_body s'il manque ou est malformé. Le propriétaire reste user.id.
Inventaire et preuves détaillés dans docs/67, §29 ; aucun doublon avec #392.

Périmètre : trois fichiers applicatifs existants, contrats du vrai handler,
six parcours navigateur, fixture Supabase optionnelle, trois PUT directs du
parcours clés API adaptés et documentation. Upsert, table/RLS 0123,
consentement et scripts inchangés ; anciens écrans à recharger. Aucun incident,
fuite ou contournement RLS allégué ; aucun accès aux paiements ou données réels.

Contrepreuves : handler 10 verts/3 rouges ; A/B écrit B dans les quatre langues.
Navigateur : six essais sans retry, cinq rouges métier/un nominal vert ; RSC
lit B sans remplacer le document, mais conserve A et son erreur. Le lancement
préalable avec six redirections légales est un raté de fixture distinct.
Après correction : 21/21 ciblés passent (13 handler + 8 pixels existants).
Validation locale : 2 351 unités sans échec ni saut dans le contexte autorisé,
build puis types réussis, revue favorable et 21 parcours en 21 tentatives,
sans retry. Le raté ESLint sous restrictions de fichiers et son contraste
19/19 sont conservés séparément. Reste la CI exacte, 468 E2E attendus sans
retry avant fusion ; aucun vert anticipé.
Deux passes utilisées, dont le raté de fixture ; arrêt ferme à cinq tours.

## Codes promo — identité du formulaire (23 octobre 2026)

Objectif vérifiable sur fix/coupons-identite-formulaire, base main b14e40fb :
un formulaire rendu pour A sous une session devenue B reçoit 403 avant toute
requête sur zabelie_coupons. Le rafraîchissement RSC B remonte un formulaire
vide lié à B ; sa création utilise toujours user.id vérifié par Auth.
L'identifiant attendu reste une précondition, jamais un propriétaire fourni.

Inventaire : POST et montage uniques, aucun correctif ou PR équivalent.
La RLS 0012 protège le propriétaire courant, mais une remise active sans
product_id s'applique à tous ses produits ; elle ne connaît pas l'intention
d'un écran A conservé. Aucun incident réel allégué. Réutiliser UUID_RE,
erreurTraduite, le harnais du vrai handler et le faux Supabase navigateur.

Périmètre : route coupons, gestionnaire et son montage, contrats du handler,
parcours navigateur et extension optionnelle de la fixture existante, ce
journal et docs/67. Arrêt ferme : cinq tours de correction au plus.
Contrepreuves sur l'ancien comportement, refus sans écriture A/B, formats,
anonymat, succès A/A et B/B, règles existantes et vrai refresh dans les quatre
langues à 360 px. Revue indépendante, suite unitaire, lint, build puis types,
parcours complets et CI de tête exacte sans retry avant livraison.
Les anciens corps sans identité seront refusés ; aucun autre appelant trouvé.
PATCH, calculs/remises, panier, consommation, SQL et paiements hors périmètre.
Aucune donnée de production, migration distante, secret ou livraison manuelle.
Vendredi : préparer la PR vérifiable ; aucune fusion sans exception explicite
à la règle PRE-DEPLOY de la skill zabelie-maintenance.

Contrepreuves acquises avant patch : quatre rouges du vrai handler (200 et
INSERT B au lieu de 403), plus vrai formulaire navigateur A sous cookies B
et vrai refresh RSC B dans le même document conservant saisie et erreur A.
Après patch : 17/17 contrats et 2 334/2 334 unités, build Next 16.4.2 puis
types, contraste 88/88, audit complet zéro vulnérabilité. Lint zéro erreur,
dix avertissements existants. Revue indépendante favorable ; GET/PATCH et
suffixe métier depuis normalizeCouponCode identiques à la base. Les doubles
ne prouvent pas la RLS ; les SQL existants couvrent la consommation. La suite
navigateur complète et la CI de tête exacte restent à consigner dans la PR.

## Demande de retrait — identité du formulaire (22 octobre 2026)

Objectif vérifiable sur fix/retrait-identite-formulaire, base main 247fc659 :
un formulaire rendu pour A sous une session désormais B reçoit 403 avant
création du client administratif et avant tout appel zabelie_request_payout.
Après rechargement du tableau de bord B, un nouveau formulaire vide transmet
l'identité B et la demande rejoint la RPC existante, avec user.id de session.
L'identifiant attendu est une précondition, jamais une identité de confiance.

Inventaire : un seul appelant PayoutRequest, monté sur le tableau de bord ;
aucune précondition d'identité dans la route actuelle ni écoute globale Auth
qui retire ce formulaire après un changement de cookies. La dernière RPC
métier, 0079, contrôle minimum/plafond, KYC, suspension, unicité, délai et solde
sous verrou ; elle peut immobiliser le solde et recouvrer les frais IA avant
le versement externe manuel. Les tests SQL payout_requests, ai_surplus et kyc
existent et seront conservés. Les gardes UUID, traductions et harnais de tests
Auth/PostgREST existent aussi : les réutiliser. Aucun incident réel allégué.

Périmètre : route payouts, composant payout-request et son unique montage,
contrats du vrai handler, parcours navigateur et extension du faux Supabase
existant, ce journal et docs/67. Arrêt ferme : cinq tours de correction au
plus. D'abord contrepreuves locales sur l'ancien comportement ; ensuite
refus sans effet A/B, absence/format invalide, anonymat, succès même compte,
refus métier et rafraîchissement B, dans les quatre langues à 360 px.
Revue indépendante, tests complets, lint, build puis types, CI exacte sans
retry, fusion normale et vérification du commit servi et protections publiques.
Les anciens corps sans identité seront refusés ; aucun autre appelant trouvé.
Aucun changement de montant, règle financière, RPC, table, migration, paiement
réel, donnée de production, secret ou déploiement manuel.

Deux contrepreuves navigateur causales avant patch : POST montant seul sous
session B accepté pour B ; puis vrai refresh RSC B dans le même document qui
conserve le montant 100 et l'erreur A. Le premier lancement sans headless shell
est un échec d'instrument distinct, remplacé par Chrome déjà installé sans
nouvelle dépendance. Quatre rouges API et six témoins verts sont conservés.
Après patch : 16/16 contrats du vrai handler et 2 317/2 317 unités passent,
build Next 16.4.2 puis types, contraste 88/88, audit npm complet zéro alerte.
Lint zéro erreur, dix avertissements existants et aucun nouveau. Deux revues
indépendantes favorables ; suffixe métier depuis la normalisation du montant
comparé à la base et identique. Les 352 parcours locaux de la configuration
principale et la CI de tête restent à consigner dans la PR avant fusion.

## Outillage ESLint — cinq alertes liées à braces (22 octobre 2026)

Objectif vérifiable sur fix/outillage-braces-securite, base main f2b9f401 :
retirer la chaîne vulnérable plugin Next → fast-glob → micromatch → braces,
obtenir zéro alerte npm complète et conserver les règles applicatives et Next.
Les cinq alertes sont la propagation d'un seul avis GHSA-vfj7-8cjw-p6xm ;
braces 3.0.3 reste la dernière version publiée et aucun correctif n'est annoncé.
Les PR 386/387 gardent cette chaîne ; 341 traitait brace-expansion, autre paquet.

Réutiliser tinyglobby 0.2.17 et picomatch 4.0.7, déjà présents dans l'outillage,
par un adaptateur local privé limité à globSync pour les racines Next. Override
limité au plugin Next 16.4.2 ; aucun changement de règle, de Next ou de version
majeure. Préserver les racines littérales/absolues, la normalisation Windows et
la sélection par motifs. Les formes hors contrat doivent échouer explicitement
plutôt que réduire silencieusement la couverture ; pas d'alias nu, car ses
valeurs par défaut changeraient les racines. Préserver la forme des chemins
littéraux par stat ; compléter les dossiers liés omis par fdir via son
adaptateur fs, sans modifier sa résolution ou ses protections de cycles.
La dépendance locale directe fast-glob et la référence $fast-glob évitent
le désaccord des chemins file relatifs entre installation et npm ls.
Quatre exceptions locales de style no-require-imports sont nécessaires aux
imports CommonJS synchrones du plugin ; aucune règle Next désactivée.
Aucun fork ou patch de braces.
Retirer cet adaptateur lorsque le plugin Next amont éliminera cette chaîne,
après audit complet et passage des mêmes contrats sur une installation propre.

Périmètre : package.json et lock, deux fichiers de l'adaptateur sous scripts/,
un test d'intégration, ce journal et docs/67, sept fichiers. Arrêt ferme : cinq
tours au plus ; contrepreuve sur l'ancien graphe, installation npm ci isolée
puis réelle, audit complet/production, tests du vrai getRootDirs et diagnostic
réel de la règle Next, suite unitaire, lint, build puis types et CI exacte.
Revue indépendante, fusion normale, comparaison d'arbre et sondes publiques.
Aucune exclusion d'avis, rétrogradation, nouvelle règle métier, donnée réelle,
paiement, migration distante, changement de secret ou déploiement manuel.

Validation locale finale : npm ci et npm ls --all sortent en zéro ; audits
complet et production zéro vulnérabilité. Dix-neuf contrats du vrai plugin
et de no-html-link-for-pages passent, y compris junctions et chemins Windows ;
2 301/2 301 tests unitaires, zéro échec/ignoré. Build Next 16.4.2, types après
build, contraste 88/88 et lint sans erreur ni nouvelle alerte (dix existantes
Windows). Deux contrepreuves rouges sur les accolades et une sur le filtrage
des liens sont conservées ; le code correct a été restauré avant validation.
Un dernier témoin EACCES a démontré l'erreur de lecture masquée par fdir :
les trois opérations fs synchrones sont observées, et toute erreur autre
qu'ENOENT est propagée après le parcours. Ce témoin passe après correction.
Revue logique indépendante favorable. Installation du montage npm 10.9.9 et
11.13.0 prouvée en fixtures Windows/Node 24, sans option de structure cachée ;
CI exacte Linux/Node 22, fusion normale et sondes publiques à consigner en PR.
La CI verte de 6241e51 (2 300 unités, 450 parcours sans retry) est historique ;
elle précède ce dernier garde et ne valide pas la nouvelle tête.

## Dépendances — correctif de sécurité dans la PR 385 (22 octobre 2026)

Objectif vérifiable : réutiliser la PR 385 existante pour corriger l'alerte
critique Next.js qui arrête l'audit de production sur main be890065 après
#409. Intégrer ce main dans sa branche par fusion normale, conserver Next.js
et eslint-config-next 16.4.2 ainsi que Supabase JS 2.118.0 déjà proposés,
puis obtenir audit de production, tests et compilation verts sur la tête
exacte. Les cinq lots 405–409 restent intégralement présents.

Inventaire : deux fichiers de dépendances dans #385 ; #386 (ESLint majeur),
#387 (TypeScript majeur) et #402 (skill) sont des sujets distincts. Les avis
GHSA-2464-fhr4-w9xw et GHSA-p3m5-59mp-jv5r concernent Next 16.4.0 ; aucun
incident ou exploit production n'est démontré. sharp 0.35.5 est déjà verrouillé.
Les tests Auth/PostgREST/Storage, identité Compte et KYC existent et sont
réutilisés. Aucune route, table, migration ou nouvelle infrastructure.

Périmètre : package.json, package-lock.json, ce journal et docs/67, quatre
fichiers. Arrêt ferme : cinq tours au plus ; installation reproductible,
audit au seuil CI sans affaiblissement, suite unitaire existante, lint,
contraste, build puis types, parcours navigateur existants, revue indépendante
et CI complète sans retry/flaky sur le SHA final. Fusion normale puis commit
servi, readyz et six protections publiques. Pas de force push, mise à jour
majeure, npm audit fix --force, changement de secret/configuration, donnée
réelle, paiement, migration distante ou déploiement manuel.

Validation locale du groupe intégré : npm ci reproductible ; audit de
production zéro vulnérabilité, audit complet cinq alertes hautes d'outillage
distinctes. Les 2 282 tests unitaires existants passent en 54,7 s, puis build
Next 16.4.2, types après build, contraste 88/88 et lint sans erreur ni nouvelle
alerte (dix existantes Windows). Les 30 parcours d'identité Compte/KYC passent
directement, sans nouveau test ni configuration. Revue du diff indépendante
favorable ; CI du SHA final, fusion et sondes publiques à consigner dans la PR.

## Information KYC — conservation annoncée (22 octobre 2026)

Lot autonome sur fix/kyc-information-conservation, base main f307396c,
après #408 fusionnée, arbre testé identique, livraison publique et six
protections vérifiées. Inventaire : clé kyc.why dans les quatre dictionnaires,
unique montage Compte/KycForm, confidentialité §9, migration0131 et ses tests
SQL, tests de politique et six parcours KYC existants. Le texte affiche une
suppression après décision ; la règle existante part de la clôture du compte.
Ce constat porte sur la cohérence de l'information, sans conclusion juridique
ni relecture de la configuration ou des fichiers de production.

Objectif vérifiable : les quatre notices affichées expliquent la conservation
pendant la relation de compte, puis cinq ans après sa fermeture, avec décision
KYC sans effet sur le départ du délai ; les parcours existants restent verts.
Réutiliser les clés et tests existants, sans nouveau test qui recopierait ces
phrases. Périmètre : lib/i18n.ts, docs/35, docs/67 et ce journal, quatre fichiers.
Aucune durée, policy, version légale, purge, route, composant ou table changé.

Arrêt ferme : cinq tours au plus ; relecture sémantique contre la politique
et0131, tests ciblés existants, types/build/lint, six parcours KYC/rendu,
revue indépendante, PR et CI exacte sans retry, fusion normale puis sondes
publiques. Aucun vrai document, donnée de production, paiement, migration
distante ou déploiement manuel.

Validation locale :81/81 tests ciblés existants, zéro échec/ignoré. Six parcours
KYC existants, six tentatives, zéro retry/flaky/échec/ignoré en31,7 s dans les
quatre langues. Types après build, build, contraste88/88 et lint passent,
sans nouvelle alerte (dix existantes Windows). La revue confirme que seul le
contenu des quatre clés change dans i18n ; reste du fichier strictement
identique. Aucun nouveau test ni aucune modification des tests/stubs/configs.
Revue finale et CI exacte puis fusion/sondes publiques à consigner.

Diagnostics des six cas : aucun défaut JS, avertissement ou console inattendue,
overlay ou débordement ; quatre403 attendus. Captures FR360/HT1280 relues,
nouvelle information lisible ; EN/ES couverts par les parcours. Le diagnostic
initial de filtre vide compte zéro test exécuté et reste archivé séparément.

## Pièces KYC privées — identité de l'écran (22 octobre 2026)

Lot autonome sur `fix/kyc-identite-session`, base `main 28d1b2ff`, après #407
fusionnée sur sa CI2 complète sans retry et vérifiée publiquement. Inventaire
lecture seule : docs/26 §0, docs/35 V-6, docs/67 §22, unique POST /api/kyc,
unique KycForm et montage Compte, bucket privé, RPC0130 et rétention0131,
harnais23cas existant et tests SQL de dépôt/concurrence/restrict/rétention.
Les PR325/396 protègent concurrence/conservation, sans identité de l'écran ;
aucun contrat externe de multipart sans identité n'est identifié.

Objectif : confirmer sur vrai écran/handler local qu'un écran A
sous cookies B peut déposer un fichier entièrement fictif dans le chemin
privé B et l'enregistrer dans le dossier pending B. Observer fichier/digest,
chemin, propriétaire RPC, snapshot et métadonnées, sans prétendre approbation,
lecture par tiers, perte ou fuite réelle. Prouver aussi les pièces A conservées
après vrai refresh RSC B dans le même document, via LangToggle existant.

Confirmé par les deux contrepreuves avant patch : expectedActorId UUID
obligatoire dans le multipart (absence/
format422, divergence403), actorId/key SSR. Préserver Auth et compte actif/
accord légal avant parsing ; refuser avant lecture dossier, stockage et RPC.
Le garde de compte garde ses lectures internes ; ne pas promettre zéro E/S
de cette étape. Garder types/signatures/tailles, bucket privé, chemin serveur,
locks/snapshot, refus approved, pending, purge/conservation et nettoyage
prudent des réponses ambiguës. Anciens écrans sans identité à recharger.

Périmètre : trois sources existantes, tests/kyc.test.ts, fichier navigateur
et stub A/B existants, docs/35, docs/67 et ce journal. Aucun nouvel endpoint,
fournisseur KYC, table, policy, RPC, migration, harnais ou règle de retrait.
Arrêt par lot : cinq tours au plus ; contrepreuves avant correction, tests
ciblés/globaux, revue indépendante, PR, CI exacte sans retry, fusion normale
puis sondes publiques. Aucun vrai document d'identité, compte, paiement,
écriture de données production, migration distante ou déploiement manuel.

Le navigateur avant patch observe le vrai dépôt200 des1065octets PNG fictifs
A sous le chemin privé B, RPCownerB/snapshotB, document et dossierpending B,
A inchangé, avant l'attente403 rouge. Le vrai refresh RSC B dans le même
document conserve la CIN A au lieu du passeport B avant l'attente rouge.
L'unitaire observe aussi l'attribution B (59octets synthétiques). Les23anciens
tests passent ; trois rouges sur29 incluent deux refus du nouveau protocole,
sans présenter ces derniers comme deux incidents métier indépendants. Les
preuves et le diagnostic CDP initial sont conservés. Les trois sources sont
corrigées ;88/88 tests ciblés passent, dont29KYC. Types, build et contraste
88/88 passent ; lint sans erreur ni nouvelle alerte (dix existantes Windows).
Trente parcours,30tentatives, zéro retry/flaky/échec/ignoré en66,3 s ; les
24anciens restent verts. Treize POST KYC : quatre403 et six422 sans effet,
trois200 avec exactement trois fichiers fictifs privés et trois RPC ; compte
A inchangé après refresh B et dépôt B. Aucun défaut JS, console inattendue,
overlay ou débordement ; captures360/1280 relues. Revue logique favorable ;
suite globale2 282/2 282, sans échec/ignoré/annulé en303,7 s. CI exacte puis
fusion et sondes restent à consigner. L'écart de texte « suppression après
décision » observé dans kyc.why est un candidat distinct du présent lot.

CI initiale39813807287, tête d613ea1d : le journal complet révèle450tests
uniques mais451tentatives, un flaky ancien de repli du bandeau. La lecture
large de header voit deux éléments ; le retry passe. Les30cas d'identité
passent directement. Cette CI ne satisfait pas la porte zéro retry : aucune
fusion. Logs conservés ; périmètre étendu au seul test existant du bandeau,
sans source applicative, CSS, configuration, timeout ou retries modifiés.
Vérifier un unique en-tête accessible avant défilement et ses attributs réels,
puis répétitions ciblées et nouvelle CI normale sur la tête modifiée.

Après synchronisation du témoin : les cinq cas bandeau passent chacun trois
fois,15exécutions et15tentatives, zéro retry/flaky/échec/ignoré en39,8 s. Les
huit unités bandeau, les types et le lint ciblé passent ; les quatre autres
cas et assertions CSS sont conservés. Sources applicatives et build identiques.
La nouvelle tête doit encore obtenir sa CI complète ; aucun vert initial ne
remplace cette exigence. Première preuve avec flaky conservée.

## Coordonnées privées — identité du formulaire (22 octobre 2026)

Lot autonome sur `fix/livraison-identite-session`, base `main e764547`, après
#406, sa CI complète, sa revue et sa mise en ligne vérifiée en lecture seule.
Inventaire : docs/26 §0, docs/67 §21, unique POST /api/delivery-info, unique
DeliveryInfoForm et montage Compte, table/policies0076 et tests existants.
Les PR de dépendances et le skill distinct restent hors périmètre.

Objectif : reproduire avec deux comptes fictifs l'écran A sous cookies B,
observer le vrai upsert et les deux lignes privées ; puis refuser l'écrasement
par une identité d'écran obligatoire avant écriture. Prouver aussi le vrai
refresh RSC B dans le même document via LangToggle : l'actorId et la clé SSR
doivent remplacer les états de formulaire A par les coordonnées B.

Préserver Auth avant lecture JSON,400 JSON invalide,422 formes/types,
normalisation120/30/240, champs facultatifs et remplacement par null,
erreurs503/422 et client de SESSION soumis à la RLS. Aucun contrat externe
sans identité identifié ; les anciens écrans devront se recharger. Pas de
changement de règle Auth, de lecture vendeur, de conservation ou de livraison.

Périmètre : trois sources existantes, tests/delivery-info.test.ts, parcours
profil-identite et stub A/B existants, docs/35, docs/67 et ce journal.
Aucune nouvelle route, table, policy, RPC, migration, dépendance ou harnais.
Arrêt par lot : cinq tours au plus ; contrepreuves avant correction, tests
ciblés/globaux, revue indépendante, PR, CI du SHA exact, fusion normale puis
sondes publiques. Aucune donnée réelle, paiement ou migration distante ;
aucun déploiement manuel. La lecture vendeur réelle n'est pas déduite du stub.

Validation locale finale :2 276/2 276 unitaires,61/61 ciblés ;19 cas livraison
dont14 anciens préservés. Vingt-quatre parcours,24 tentatives, deux workers,
zéro retry en59,8 s. Quatre403 et six422 sans écriture ; cinq upserts autorisés
incluent deux sauvegardes, deux effacements et B après vrai refresh RSC dans
le même document, sans altérer A. Aucun défaut JS, console inattendue, overlay
ou débordement ; captures360/1280 relues. Types, build, contraste88/88 et lint
ciblé sans alerte ; lint global sans erreur ni nouvelle alerte (dix existantes
Windows). Revue indépendante favorable ; contrepreuves et diagnostic CDP
initial conservés. CI exacte, fusion et sondes seront consignées dans la PR.

La première CI de la tête3bc43eda est officiellement verte, mais comporte
un flaky ancien du bandeau :444 tests uniques,445 tentatives. Le refus de
fusion est maintenu. Périmètre de validation étendu au seul fichier existant
e2e/barre-annonce.spec.ts : lectures CSS ponctuelles remplacées par les
assertions Playwright qui attendent les mêmes valeurs exactes, sans changer
composant, CSS, configuration, timeout ou nombre de retries. Une chaîne vide
est compatible avec un nœud remplacé pendant le montage ; aucune cause produit
n'est démontrée. Logs initiaux conservés, essais répétés ciblés puis nouvelle
CI normale sur la tête modifiée avant toute fusion.

Après synchronisation CSS : les cinq cas existants passent chacun trois fois,
quinze exécutions et tentatives, zéro retry/flaky/échec/ignoré en52,9 s. Les
huit unités bandeau, types et lint ciblé passent. Le build applicatif reste
identique ; seule la nouvelle CI doit confirmer la tête supplémentaire.

## Fermeture de compte — identité de l'écran (22 octobre 2026)

Lot autonome sur `fix/fermeture-identite-session`, base `main da18726`, après
#405, sa CI complète et la santé publique du commit fusionné vérifiées. Le
suivi du workflow postdéploiement reste archivé séparément ; aucun signal de
régression. L'inventaire lecture seule des routes, appelants, tables, tests et
PR place la fermeture du mauvais compte avant le durcissement P2 des quantités.

Objectif : reproduire avec comptes fictifs le véritable écran Compte ouvert
sous A, cookies devenus B, dialogue confirmé, puis observer le vrai DELETE et
ses effets Auth/PostgREST. Si confirmé, lier l'action à l'utilisateur affiché
par la précondition `expectedActorId`, déjà éprouvée pour profil et quartier,
rendue obligatoire ici pour cette action irréversible. La session vérifiée
reste seule autorité pour le compte cible.

Préserver les deux branches : suppression Auth si quatre compteurs exacts à
zéro, sinon fermeture/anonymisation avec reçus et pièces conservés. Maintenir
les erreurs fiables, protection KYC/comptabilité, ordre de fermeture, purges,
métadonnées et déconnexion globale. Aucune réauthentification ou règle de
conservation nouvelle. Aucun contrat externe sans corps n'a été trouvé : les
anciens écrans sans identité sont refusés avec 400 avant tout effet et doivent
être rechargés. La revue indépendante écarte la variante facultative, qui
laisserait le vieux JavaScript exposé au même défaut.

Périmètre : DELETE existant, AccountActions et son unique page appelante,
tests/backend-account-guards.test.ts et deconnexion.test.ts, parcours
profil-identite et stub locaux existants, docs/67 et ce journal.
Aucun nouvel endpoint, table, RPC, migration,
dépendance ou infrastructure parallèle. Les coordonnées privées restent dans
un lot distinct. Aucune donnée réelle ni paiement ; aucun déploiement manuel.

Arrêt par lot : cinq tours au plus ; contrepreuves avant correction, vrais
handler/écran, tests ciblés/globaux, revue indépendante, PR, CI du SHA final,
fusion normale avec SHA attendu puis sondes publiques en lecture seule.

Un succès réel du premier run corrigé a révélé un renvoi 303 suivi par fetch
avant la navigation déjà effectuée par le routeur. Le composant ne suivra plus
ce renvoi ; le vrai POST serveur, révocation et cookies restent exercés. Revue
indépendante favorable ; les témoins UI devront observer ce POST 303, l'accueil
et l'absence des cookies Auth. Aucun changement au serveur signout ou à la CSP.

Validation locale finale : 2 271/2 271 unitaires, 59/59 ciblés métier voisins
et 31/31 compte/déconnexion. Les dix-huit parcours passent en 40,6 s, dix-huit
tentatives, deux workers, zéro retry : quatre divergences403 et quatre corps
sans identité400 sans effet, quatre succès UI complets (deux de chaque mode),
annulation sans DELETE et les onze anciens parcours conservés. Aucun défaut
JS, console inattendue, overlay ou débordement ; captures360/1280 relues.
Types, build et contraste88/88 réussis ; lint sans erreur ni nouvelle alerte
(dix existantes sous Windows), ciblé sans avertissement. Les runs15/18 puis
16/18 sont conservés ; le dernier écart était le PNG fictif HTTP de l'accueil,
remplacé par le même PNG dataURI déjà utilisé dans le stub, sans exception CSP.
Revue indépendante, CI du SHA exact et sondes publiques seront liées dans la PR.

## Demande de quartier — identité du formulaire (22 octobre 2026)

Lot autonome sur `fix/quartier-identite-session`, base `main 8a6cbd5`, après
#404 et sa CI main verte. Philippe autorise désormais les petits lots successifs
avec validation technique autonome et fusion après revue/CI, sans attente de
confirmation ; les données réelles et paiements réels restent exclus.

Objectif : reproduire le vrai formulaire du compte A sous session B, puis
refuser sa demande avant INSERT avec une précondition facultative
`expectedActorId`, déjà employée par la sauvegarde du même profil. La propriété
reste issue de `auth.getUser()`. Préserver succès A/A et B/B, clients anciens,
RLS, ZB070, anti-doublon et modération humaine existants de la migration0070.
L'éventuel défaut concerne l'attribution d'une proposition modérée, pas un
contournement RLS ni une création automatique de quartier.

Périmètre : route vendeur, unique appelant ProfileForm, tests existants et
observabilité minimale du stub local si nécessaire, docs/67 et ce journal.
Valider les corps non objets et l'identité sans nouvelle règle de zone ni
nouvelle traduction. Aucune table, migration, dépendance ou fonction parallèle.
Arrêt par lot : cinq tours au plus ; vrais handler/formulaire, contrepreuve,
tests globaux, revue séparée, PR, CI exacte, fusion normale puis sondes publiques.
Le lot suivant ne sera implémenté qu'après cette clôture ; les pistes de types
JSON des quantités physiques peuvent être inventoriées en lecture seule.

Validation locale finale : 2 263/2 263 unitaires, sans échec, ignoré ou annulé ;
50/50 ciblés. Onze parcours profil, onze tentatives, deux workers, zéro retry
en 43,6 s : quatre refus quartier sans INSERT et trois demandes autorisées,
puis les six anciens cas profil passent. Aucune erreur JS, console inattendue,
surcouche framework ou débordement. Types, build et contraste 88/88 réussis ;
lint sans erreur (dix avertissements existants sous Windows), ciblé sans alerte.
Contrepreuves avant correction : cinq tests de route rouges et un vrai POST
200 avec attribution B au lieu du refus403. Revue indépendante sans blocage.
La CI globale du SHA final et les sondes après fusion seront liées dans la PR.

## Création physique — type JSON des prix (22 octobre 2026)

Petit lot sur `fix/physique-prix-json`, base `main 6477600`, après #403.
Inventaire : docs/26 §0, docs/67, POST `/api/products/physical`, formulaire,
tables produit/extension/variantes/stock, tests de route et parcours physiques.
Les PR ouvertes #385–#387 concernent les dépendances et #402 un skill distinct.

Objectif vérifiable : les prix JSON non numériques du produit et des variantes
doivent être refusés par les réponses existantes, avant toute INSERT de fiche,
extension, variante ou stock. Reproduire d'abord le vrai POST avec `true`
converti en 1 HTG. Une fiche créée reste en brouillon pour revue humaine ;
aucune vente ni perte réelle n'est déduite du constat de code.

Conserver nombres entiers, minimum 1 HTG, prix sauvegardés, stocks, propriété
de session et ordre des gardes. Le refus produit conserve Auth, compte et
cadence ; le refus variante conserve aussi attestation et lecture catégorie.
Ne pas déplacer ces opérations ni créer de règle de prix parallèle.

Arrêt : PR de validation humaine après contrepreuves, tests réels du handler,
fichier navigateur existant et CI du SHA final ; cinq tours au plus. Périmètre :
une route, ses deux fichiers de tests existants, docs/67 et ce journal.
Quantités, dimensions, compatibilité véhicule, demandes de quartier, prix
numériques/digitaux et politique d'arrondi restent hors portée. Aucune nouvelle
route, table, migration, fixture, configuration, dépendance ou traduction.
Aucune fusion ni action de production, donnée réelle ou paiement réel.

Validation locale : 2 252/2 252 unitaires sans échec, ignoré ou annulé,
dont huit nouveaux cas ; 46/46 ciblés. Avant correction, trois tests de route
échouent et les deux vrais POST navigateur obtiennent 200/prix 1 HTG en draft.
Après correction, 12/12 parcours passent en 50,4 s à deux workers sans retry :
18 refus sans INSERT et six témoins numériques, puis neuf anciens parcours.
Types, build et contraste 88/88 réussis ; lint sans erreur ni nouvelle alerte
(dix existantes sous Windows), lint ciblé sans avertissement. Relectures
indépendantes sans blocage. Le premier typecheck a eu TS6053 sur `.next/types`
pendant un build concurrent ; le contrôle séquentiel après génération passe,
sans modification du code ou de la configuration. Le journal initial reste
conservé ; la CI globale exacte du SHA final est à consigner dans la PR.

## Création numérique — type du prix JSON (21 octobre 2026)

Petit lot sur `fix/creation-prix-json`, base `main 9574764`, après #401.
Inventaire : `docs/26` §0, `docs/67`, POST `/api/products`, helper partagé
`creerBrouillonProduit`, soumission Studio, formulaires et tables existants,
tests d'extraction et de mise en ligne. Les clients inventoriés envoient un
nombre JSON ; aucune exigence de chaîne numérique. #402 ajoute un skill
distinct ; les autres PR ouvertes sont les dépendances #385–#387.

P1 de validation monétaire reproduit localement avec le vrai POST et le vrai
helper : `false`, `null` ou `[]` deviennent zéro via `Number(priceHTG)` et
créent une fiche à zéro HTG. La fiche reste en brouillon pour revue humaine ;
aucune mise en vente ou perte réelle n'est déduite de cette contrepreuve.

Objectif : exiger un prix JSON de type nombre avant normalisation de catégorie,
attestation, cadence, promotion du profil et INSERT. Conserver exactement le
gratuit numérique explicite, les arrondis numériques et la borne integer
après arrondi. Réutiliser le helper commun ; ne pas ajouter une seconde règle
dans la route ni un nouveau moteur de prix. Physique, stocks, délai de service
et proposition de quartier restent hors portée.

Arrêt : PR de validation humaine après contrepreuves, tests du vrai helper,
parcours navigateur existants et CI du SHA final ; cinq tours de correction
au plus. Aucune nouvelle route, table, migration, dépendance ou traduction.
L'autorisation de fusion #401 ne concerne que cette PR ; aucune fusion,
production, donnée métier réelle ou paiement réel dans le présent lot.

Validation locale : 2 244/2 244 unitaires sans échec, ignoré ou annulé,
dont dix nouveaux tests du vrai helper ; 31/31 ciblés. Le fichier navigateur
complet passe : six tests, six tentatives, un worker, aucun retry, en 27,6 s.
Les douze POST invalides ne créent aucune fiche ; les six témoins numériques
conservent gratuité, arrondi et borne, et les trois parcours antérieurs passent.
Avant correction, le vrai POST accepte `false` et crée un brouillon à zéro ;
six tests unitaires ajoutés échouent comme attendu. Types, build et contraste
88/88 réussis ; lint sans erreur ni nouvelle alerte (dix existantes sous
Windows), lint ciblé sans avertissement. Relectures indépendantes runtime,
tests et documentation sans blocage. CI exacte du SHA final à porter dans la PR.

## Profil public — identité du formulaire (21 octobre 2026)

Petit lot sur `fix/profil-identite-session`, base `main d9b8e52`, après #400.
Inventaire : `docs/26` §0 et `docs/67`, unique appelant Ma boutique,
`ProfileForm`, POST `/api/profile`, `profiles`, attribution de slug et
géographie existantes, tests de profils/zones/slug et PR ouvertes. Seules
#385–#387 de dépendances sont ouvertes ; aucun correctif profil équivalent.

P1 reproduit localement : formulaire initial du compte A, session vérifiée B,
POST200 puis UPDATE du profil B et attribution de slug B avec les champs A.
Le filtre RLS sur l'utilisateur de session est conservé ; le défaut concerne
l'intention du formulaire après changement de compte, pas un contournement RLS.

Objectif vérifiable : envoyer `expectedActorId` depuis le compte de la page,
remonter le formulaire par identité et refuser un compte différent avant toute
UPDATE ou attribution de slug. Précondition facultative pour conserver les
anciens clients ; UUID validé avec `UUID_RE`, refus avec les traductions
existantes, propriété toujours issue de `auth.getUser()`.

Arrêt : PR de validation humaine, cinq tours de correction au plus. Tests
réels du handler avec E/S doublées, contrepreuve avant/après, parcours
navigateur mobile/desktop et suites existantes. Garder validations de nom,
géographie et slug best-effort. Aucun brouillon, nouvelle route, objet SQL,
migration ou dépendance. La proposition de zone du même composant reste hors
de ce lot ; aucune extension aux autres formulaires.

Aucune fusion ni mise en production dans ce lot, aucun accès aux données
réelles ni paiement réel. L'autorisation de fusion #400 concernait cette PR.

Validation locale : 2 234/2 234 unitaires sans échec/ignoré/annulé, dont 15
nouveaux cas du vrai handler ; 52/52 ciblés avec profils/zones/slug existants.
Types et build final réussis, contraste 88/88, lint sans erreur ni nouvel
avertissement (10 existants sous Windows), lint ciblé sans avertissement.
Les six parcours navigateur passent sur build final restauré : 29,3 s,
deux workers, zéro retry ; refus traduit FR/HT/EN/ES à 360 px sans UPDATE ni
slug, profils A/B inchangés, succès A/A et B/B, client ancien à 1 280 px et
remontage après vrai refresh SSR dans le même document.

Contrepreuves : avant correction, 11/15 nouveaux tests passent et le vrai
POST navigateur obtient 200 en écrasant B avec les champs A ; retirer ensuite
seulement la clé de remontage laisse les champs A après le refresh B et fait
échouer le test dédié. Clé restaurée et empreintes des trois sources runtime
identiques à celles des 2 234 unitaires avant reconstruction finale. Relectures
indépendantes runtime/harnais sans blocage. CI du SHA final à porter dans la PR.

## Rabais — validation des prix JSON (21 octobre 2026)

Lot sur `fix/rabais-prix-json`, depuis `main` `762b496`, après lecture de
`docs/26` §0, `docs/67`, de la route, de son appelant, des quatre RPC et des
tests existants. À l'inventaire, seules #385–#387 de dépendances restent
ouvertes ; aucun lot de rabais équivalent. #399 est fusionnée et en ligne.

P1 reproduit avec le vrai handler et des E/S simulées : `true`, `[1]` et
`[[1]]` deviennent le nombre 1 via `Number(newPriceHTG)` ; les chemins produit
et variante appellent leur RPC avec un prix de 1 HTG. La propriété reste
contrôlée en SQL, mais la forme JSON invalide a déjà été perdue. Le gestionnaire
vendeur existant envoie un nombre JSON ; aucun contrat inventorié ne réclame
une chaîne numérique.

Objectif : exiger un nombre entier positif dans la capacité existante,
valider le corps objet et les UUID avant le client métier et les RPC. Garder
Auth et les contrôles de compte prioritaires, les quatre RPC, les prix barrés,
la baisse stricte, les refus de flash et les réponses métier existantes.
Réutiliser `UUID_RE` ; aucune nouvelle couche de tarification, interface,
table, migration, dépendance ou route applicative.

Validation visée : contrepreuve rouge avant le correctif, tests du vrai
handler avec absence de RPC sur refus et témoins valides produit/variante,
parcours navigateur rabais existants, suite unitaire, build et CI du SHA final.
Les preuves utilisent des E/S locales simulées ; les règles SQL sont celles
des migrations existantes et de leurs tests isolés.

Validation locale ciblée : 27/27 cas passent (18 nouveaux du vrai handler,
quatre rabais existants et cinq cliquet i18n). Les quatre E2E rabais passent
sans retry, dont le nouveau refus HTTP avec lecture du prix inchangé et les
trois parcours existants à 390/1 280 px. Avant correction, ce même test
constatait HTTP 200 et une variante passée de 2 000 à 1 HTG. Compilation avec
TypeScript et 88 paires de contraste réussies ; lint sans erreur ni nouvel
avertissement (10 préexistants sous Windows). Relecture indépendante sans
blocage. Les suites unitaires et CI globales du SHA final sont portées dans
la PR. Arrêt visé : PR prête à relire après validation, cinq tours de
correction au plus ; aucun élargissement aux autres formulaires.

La première CI passe build/SQL mais échoue dans le helper d'attente du
parcours physique antérieur, avant la configuration rabais. Une sonde DOM
déterministe reproduit la course : après une lecture d'alerte négative,
l'hydratation retire le champ ; son `isEditable` attend alors ce champ et
bloque la relecture de l'alerte désormais visible. Le helper utilise une
union de locators dans une seule attente, avec titre activé et non readonly.
Même délai et mêmes assertions métier, sans retry ajouté ni changement du
formulaire. Les témoins et les neuf cas physiques doivent être revérifiés
avant la nouvelle CI du SHA final.

Validation de cette stabilisation : la sonde refuse toujours les états
désactivé et readonly ; les neuf parcours physiques passent en 38,3 s,
deux workers et zéro retry. Types, lint ciblé et 29 cas ciblés (rabais,
cliquet i18n et harnais existant) passent aussi. Le runtime et le build
applicatif sont inchangés ; seule la CI du nouveau SHA reste requise.

PR de validation humaine uniquement : aucune fusion, mise en production,
migration de production, donnée réelle ou paiement. L'autorisation de fusion
#399 était spécifique à cette PR. Résultats définitifs à porter dans la PR.

## Création physique — réponse perdue (21 octobre 2026)

Lot sur `fix/physique-reprise-creation`, depuis `main` `a5a5001`, après
inventaire de `docs/26`, `docs/67`, des fonctions, routes, tables, tests et PR.
Seules les PR de dépendances #385–#387 sont ouvertes ; aucun lot physique
équivalent en attente. La création physique et le retry de photo existent.

P1 confirmé : le POST peut créer la fiche, puis sa réponse se perdre. Sans
identifiant confirmé côté formulaire, le clic suivant crée une seconde fiche.
Objectif : marquer l'envoi avant le POST, bloquer une nouvelle création après
réponse indécidable et rechargement, permettre la vérification de Mes produits
puis un acquittement explicite avec nouvelle attestation. Ce marqueur ne
prétend pas apporter une idempotence SQL ni une coordination entre onglets.

Réutiliser `useSessionDraft`, le marqueur `publishReviewKey` et ses traductions,
la création `draft`, les variantes/stock/compatibilités et `retryPhoto` sur
l'identifiant confirmé. Aucun brouillon de champs physiques ou de photo,
nouvelle route, table, migration, dépendance ou couche de support.

Garde d'identité facultative `expectedActorId` dans le POST existant : après
authentification et suspension/acceptation légale, avant les effets métier
de création (client métier, cadence, attestation, lecture produit, INSERT).
Les lectures internes de contrôle du compte restent prioritaires. Les anciens
clients sans précondition restent compatibles, l'auteur vient de la session.

Seuls les refus 400/401/403/429, avant INSERT dans cette route, libèrent la
création. Un 422 peut venir du fitment après INSERT et compensation non
confirmée : il demeure indécidable, comme les 5xx, erreurs réseau et succès
mal formés. Préserver le retry de photo et ignorer les callbacks après démontage.

Arrêt visé : tests positifs/négatifs, contrepreuve avant/après, compilation,
relecture indépendante et CI verte sur une PR de validation humaine. Bilan
après cinq tours de correction au plus. L'autorisation de fusion #398 était
spécifique : aucune fusion, mise en production, action sur les données réelles
ou paiement dans ce nouveau lot. Résultats définitifs à porter dans la PR.

Validation locale : 2 201 tests unitaires passants, dont les 10 nouveaux cas
du vrai handler ; 42 cas ciblés physiques et 13 du pipeline image revérifiés.
Compilation TypeScript réussie, lint sans erreur ni nouvel avertissement
(10 préexistants sous Windows), 88 paires de contraste conformes. Les neuf
nouveaux scénarios navigateur passent avec les trois parcours vendeurs par
type et les dix parcours de confiance existants, deux workers, zéro retry
(22/22). Les deux mocks de succès photo existants portent le contrat complet
de la vraie API (`ok`, `productId`, `slug`) ; leurs assertions sont conservées.
Le POST réellement terminé
et perdu ne laisse qu'un produit après rechargement, contre deux avant.
Relectures croisées runtime/tests sans blocage ; la fixture est isolée des
anciens comptes et des réessais. Les preuves utilisent Auth/REST/Storage
simulés et ne remplacent pas les tests SQL existants. CI finale du SHA dans
la PR avant mise en relecture, aucune fusion dans ce lot.

## Support — identité du formulaire (21 octobre 2026)

Lot sur `fix/support-identite-formulaire`, depuis `main` `e9812ac`, après
inventaire de `docs/26`, `docs/67`, des formulaires, des routes, des RPC et des
tests existants. Seules les PR de dépendances #385–#387 étaient ouvertes ;
aucun lot de support équivalent n'était en attente.

Objectif vérifiable : un formulaire affiché pour A, envoyé après passage de la
session à B pourtant participant légitime ou administrateur, est refusé avant
tout client privilégié, limiteur, audit ou mutation de support. Le texte privé
reste dans le brouillon de A. Les appels correspondant à la session et les
anciens clients omettant la précondition continuent de fonctionner.

Le lot étend les deux schémas, les deux routes et le formulaire existants ;
son montage est isolé par acteur, commande et mode. L'authentification, la
participation à la commande, le contrôle admin/MFA et l'idempotence SQL de
`0113` restent les sources d'autorité. La clé de stockage et les requestId
sont conservés ; aucune seconde couche d'authentification ou de support.

Périmètre : cinq fichiers runtime, tests ciblés et navigateur, documentation.
Arrêt visé : validations vertes et PR de relecture humaine, avec bilan après
cinq tours de correction au plus. Aucune fusion, migration, modification
d'environnement, donnée de production ou paiement réel dans ce lot.
Contrepreuves sur le build de `e9812ac` : HTTP 200 et texte de A enregistré
sous B pour un participant et un administrateur ; après une navigation React,
une ancienne réponse efface aussi le nouveau brouillon de la même commande.
Les tests exécutent le vrai composant et les handlers avec Auth/REST/RPC
simulés en boucle locale. La réponse tardive retient seulement la résolution
JavaScript après la fin de la requête réseau, afin de vérifier le démontage.
Les résultats définitifs et les limites de ces preuves sont consignés dans
la PR ; son SHA reste la référence pour la validation globale.

Validation locale : 2 191 tests unitaires passants, puis 19 cas de routes
support revérifiés sur leur état final ; compilation avec TypeScript réussie,
lint sans erreur ni nouvel avertissement (10 avertissements préexistants sous
Windows), 88 paires de contraste conformes. Les 11 parcours support passent
sans retry, dont les cinq changements de compte en FR/HT/EN/ES à 360 px ou
en administration à 1 280 px, le rejeu et la réponse tardive. Relecture
indépendante du runtime et des tests sans blocage. La CI globale reste à
contrôler sur le commit de la PR avant sa mise en relecture.

## Pixels vendeur — refus des requêtes invalides (20 octobre 2026)

Lot proposé sur `fix/pixels-corps-invalide`, depuis `main` `68c191e`, après
lecture de `docs/26`, `docs/67` et des cinq PR ouvertes : aucun chevauchement
avec #390 (inscription/médias), #391 (litiges Stripe) ou #385–#387 (dépendances).
`PUT /api/account/pixels` transformait un JSON illisible, un tableau ou un
identifiant numérique en trois pixels nuls, puis annonçait un succès.
La route refuse désormais ces entrées avant tout upsert : 400 si JSON illisible,
422 si forme ou type invalide, avec les messages déjà traduits. L'enregistrement
valide, l'effacement volontaire par chaîne vide et la sémantique existante des
champs omis (remis à null dans ce PUT de remplacement) sont conservés.

`tests/pixels-route.test.ts` exécute la vraie route avec E/S simulées, contrôle
l'absence d'écriture sur refus et conserve les cas positifs, les gardes de compte
et le client de session. Réutilisation de `idValide`, des trois contraintes et de
la RLS de `0123` ; aucun nouveau compteur, objet SQL, route ou formulaire.
PR de validation humaine uniquement : aucun merge, déploiement, accès aux données
de production ou paiement réel. Les résultats de CI seront portés dans la PR.

## Création éditoriale (Zabelie Studio) — décisions (15 octobre 2026)

Lot 0 fait, en lecture seule : `docs/70-CHANTIER-CREATION-EDITORIALE.md`
(matrice existant → extension, chemin `/tableau-de-bord/creation`, stratégie
PDF, orchestration). Plan : `tasks/plan.md`, tâches : `tasks/todo.md`.

✅ **Tranché le 2026-10-15** (« oui valide les six et lance »), comme
recommandé dans `docs/70` §9 : **C1-A** service role confiné au stockage, au
limiteur et au contrat système ; **C2-A** « oui » explicite à chaque migration
et chaque fusion de ce chantier (l'autorisation permanente du 2026-08-17 ne s'y
applique pas) ; **C4-A** brouillon produit créé au geste « Soumettre à la
revue » ; **D1-A** moteur PDF interne, confirmé après l'essai de la tâche 4.1 ;
**D2-A** colonne additive unique sur `products` ; **D6** brouillon local par
utilisateur et projet, purgé à la déconnexion. Phase 1 lancée.

| Décision encore ouverte | Depuis | Ce qu'elle bloque |
|---|---|---|
| D3 — fournisseur et modèle texte réels | 2026-10-15 | IA réelle (lot 9). L'adaptateur est prêt et éteint (tâche 3.4) : `openai` ou `gemini`, mêmes clés et modèles que les descriptions produit (`OPENAI_API_KEY`/`OPENAI_MODEL`, `GEMINI_API_KEY`/`GEMINI_MODEL`) |
| D4 — budget, plafonds, unité d'usage | 2026-10-15 | IA réelle (lot 9). En base aujourd'hui : 10 suggestions par vendeur et par jour, 100 pour tout Zabelie, 2 en cours par vendeur, liste pilote exigée (`0142`). Aucun plafond en argent : celui de la console du fournisseur, partagé avec les descriptions produit |
| D5 — conservation des brouillons, révisions, exports non acquis | 2026-10-15 | Purge automatique, pilote réel |
| D7 — liste pilote (5 à 10 créateurs) et support | 2026-10-15 | Accès de vrais utilisateurs |
| D8 — libellés publics (« Zabelie Studio », « Créer un produit numérique ») | 2026-10-15 | Ouverture publique. Avant l'IA réelle, le texte affiché avant l'envoi doit aussi nommer le fournisseur externe (OpenAI ou Google) |

### Séquence du Studio exécutée le 2026-10-16

« oui » du porteur le 2026-10-16 pour la séquence complète, dans cet ordre : `0141` → `0142` → fusion de #361 →
rebase de #362 sur `main`, CI verte → `0143` → fusion de #362 ; seuils des opportunités confirmés tels que proposés.
Le porteur a choisi d'attendre le connecteur plutôt que fusionner avant les migrations. Le connecteur était autorisé
sur la mauvaise organisation Supabase (« eliezerphilippe0-1474's projects », vide) ; rebranché par le porteur sur
« eliezerphilippe0@gmail.com », qui contient `ddditxykopuxxqzgkqwy`.

| Étape | Heure (UTC) | Preuve |
|---|---|---|
| `0141` appliquée | 12:27:34 | journal `20261016122734` ; SQL reçu = fichier de `main` (`a1add473…42b9`, 37 382 car.) ; ZB141 passées ; registre 141 lignes = 141 fichiers |
| `0142` appliquée | 12:30:58 | journal `20261016123058` ; SQL reçu = fichier de #361 (`25d3d3ba…ac93`, 49 550 car.) ; ZB142 passées ; 5 vérifications vertes |
| #361 fusionnée | 12:31:55 | `913e7c8` ; CI et vérification après déploiement de `main` vertes |
| `0143` appliquée | 12:41:10 | journal `20261016124110` ; SQL reçu = fichier de #362 (`e7a28205…5267`, 32 608 car.) ; ZB143 passées ; 4 vérifications vertes |

Avant chaque application, la sonde de la migration a été comparée à celle de la base : elle n'a fait qu'ajouter
(138 → 141 → 147 → 148 objets), rien de perdu. Le Studio et l'IA restent éteints en production.

### Migration `0141_zabelie_authoring_projects.sql` — protocole d'application (PR de la phase 2)

✅ **APPLIQUÉE le 2026-10-16 à 12:27:34 UTC** (voir la séquence ci-dessus), après la fusion de #360 par le porteur à
04:38 UTC. Les quatre vérifications ci-dessous sont vertes : registre, `ZB141`, trois fonctions présentes, ligne de
configuration 160 / 6000 / 12 / 12000 / 120000 / 10.

Elle est additive et isolée : deux tables neuves (`zabelie_authoring_config`, `zabelie_authoring_projects`), trois
fonctions sous `auth.uid()`, et la sonde `zabelie_objets_requis()` redéfinie à l'identique de `0139` plus ces trois
fonctions. Aucune table existante n'est modifiée.

Ordre proposé : CI verte sur la tête de la PR → application de `0141` → vérifications ci-dessous → fusion. Le Studio
reste éteint après la fusion (`ZABELIE_AUTHORING_ENABLED` absent) : aucune page ni route n'est atteignable.

Vérifications après application, en lecture :
1. Registre : `select filename from zabelie_schema_migrations where filename = '0141_zabelie_authoring_projects.sql'`, puis
   le décompte du registre égal au nombre de fichiers du dépôt.
2. Post-conditions `ZB141` passées (la migration lève sinon) : RLS active, `anon` sans droit, colonnes calculées non
   modifiables par `authenticated`, trois fonctions non exécutables par `anon`, sonde à jour.
3. `select objet, present from zabelie_objets_requis() where objet like 'zabelie_authoring_%'` : trois lignes, `present`
   vrai.
4. `select * from zabelie_authoring_config` : une ligne (160 / 6000 / 12 / 12000 / 120000 / 10).

Retour arrière : le Studio étant éteint, aucun retour n'est nécessaire pour la marketplace. Ne pas supprimer les
tables d'un projet déjà utilisé : les données additives restent (PRD §20.3).

### Migration `0142_zabelie_authoring_operations.sql` — protocole d'application (PR de la phase 3)

✅ **APPLIQUÉE le 2026-10-16 à 12:30:58 UTC**, avant la fusion de #361 ; cinq vérifications vertes (registre, `ZB142`,
neuf fonctions présentes, configuration 10 / 100 / 2 / 60 / vrai, liste pilote vide). Additive : trois tables neuves (`zabelie_authoring_pilotes`, `zabelie_authoring_revisions`,
`zabelie_authoring_operations`), cinq colonnes ajoutées à `zabelie_authoring_config` avec leurs valeurs par défaut, trois
fonctions vendeur sous `auth.uid()` (`demander`, `annuler`, `quota`), trois fonctions système réservées au
`service_role` (`prendre_bail`, `marquer_soumis`, `conclure`), et la sonde redéfinie (neuf entrées `zabelie_authoring_%`).

Vérifications après application, en lecture :
1. Registre : la ligne `0142_zabelie_authoring_operations.sql`, et le décompte égal au nombre de fichiers du dépôt.
2. Post-conditions `ZB142` passées (la migration lève sinon).
3. `select objet, present from zabelie_objets_requis() where objet like 'zabelie_authoring_%'` : neuf lignes, `present`
   vrai.
4. `select suggestions_vendeur_jour, suggestions_global_jour, operations_simultanees, bail_secondes, pilote_requis from
   zabelie_authoring_config` : 10 / 100 / 2 / 60 / vrai.
5. `select count(*) from zabelie_authoring_pilotes` : 0 — personne n'a accès aux suggestions tant que D7 n'est pas
   tranchée.

L'IA reste coupée après la fusion (`ZABELIE_AUTHORING_AI_ENABLED` absent) : aucune demande ne peut partir.

### Migration `0143_zabelie_authoring_opportunites.sql` — protocole d'application (PR du tableau, phase T)

✅ **APPLIQUÉE le 2026-10-16 à 12:41:10 UTC**, avant la fusion de #362 ; quatre vérifications vertes (registre, `ZB143`,
dix fonctions présentes, seuils 30 / 5 / 3 / 2). Constaté ce jour-là, en nombres seulement : 22 recherches sans
résultat en 30 jours, dont UN terme au-dessus des seuils, et zéro vente de produit digital. Additive et en LECTURE : six colonnes de seuils ajoutées à `zabelie_authoring_config`, une table d'exclusion vide
(`zabelie_authoring_termes_exclus`, administration seule), une fonction `zabelie_authoring_opportunites()` sous
`auth.uid()` qui agrège les recherches sans résultat (`0047`) et les ventes réelles de produits digitaux (même
définition que `zabelie_market_metrics`, `0113`), et la sonde redéfinie (dix entrées `zabelie_authoring_%`).

**Seuils confirmés par le porteur le 2026-10-16** (modifiables en base, bornés par des contraintes) :

| Seuil | Valeur | Rôle |
|---|---|---|
| `opportunites_jours` | 30 | fenêtre d'observation |
| `opportunites_personnes_min` | 5 (au moins 3) | personnes distinctes avant qu'un terme apparaisse |
| `opportunites_jours_distincts_min` | 2 | une seule soirée ne fait pas une tendance |
| `opportunites_ventes_min` | 3 | ventes avant qu'un rayon apparaisse |
| `opportunites_vendeurs_min` | 2 (au moins 2) | le chiffre d'UN vendeur ne se lit jamais |
| `opportunites_max` | 10 | longueur de chaque liste |

Toujours exclus : un terme avec trois chiffres d'affilée (téléphone, pièce), une adresse, un lien. Retirer un terme à
la main : `insert into zabelie_authoring_termes_exclus (term, raison) values (zabelie_search_normalize('…'), '…')`.

Vérifications après application, en lecture :
1. Registre : la ligne `0143_zabelie_authoring_opportunites.sql`, et le décompte égal au nombre de fichiers du dépôt.
2. Post-conditions `ZB143` passées (la migration lève sinon).
3. `select objet, present from zabelie_objets_requis() where objet like 'zabelie_authoring_%'` : dix lignes, `present`
   vrai.
4. `select opportunites_jours, opportunites_personnes_min, opportunites_ventes_min, opportunites_vendeurs_min from
   zabelie_authoring_config` : 30 / 5 / 3 / 2.

Au lancement, les listes seront très probablement vides : peu de recherches atteignent cinq personnes distinctes en
trente jours. L'écran le dit (« pas encore assez de données ») ; il n'affiche jamais un chiffre complété.
## Commission au lancement — sept décisions à trancher (14 octobre 2026)

Note de décision : `docs/71-DECISION-COMMISSIONS-2026-10-14.md`. Rien n'est
codé avant arbitrage. À trancher par le porteur : (1) le modèle de référence,
deux niveaux ou le modèle dormant de `0108` ; (2) une commission minimum par
commande, en HTG ; (3) qui paie les frais MonCash, après avoir obtenu la
grille de Digicel ; (4) l'offre fondateur, taux, borne et éligibilité ; (5) la
porte du niveau Elite ; (6) paiement complet ou acompte pour les services ;
(7) qui paie une promotion financée par Zabelie (D-6). Préalables hors code :
la grille marchande MonCash, et les taux des concurrents vérifiés sur leurs
pages.

### Migration `0146_zabelie_authoring_approbation.sql` — protocole d'application (PR 4, relecture)

✅ **APPLIQUÉE le 2026-10-18 à 12:05:54 UTC** sur « oui » du porteur (C2-A), avant la fusion de la PR 4 (#363, tête
`6d71224`, main fusionnée, CI verte). Preuves : journal `20261018120554` ; SQL reçu = fichier (méthode 0086,
`cff6f512…41d0`, 31 453 car.) ; ZB146 passées ; sonde 148 → 149 objets, aucun perdu (comparée avant) ; 11 objets
`zabelie_authoring_%` présents ; 0 projet approuvé d'office ; registre 146 lignes, 144 appliquées (empreinte
canonique `f32e438a…5758`). Le premier essai a été refusé par le classifieur du mode auto ; le porteur a autorisé
l'outil, rien n'avait été écrit entre-temps.

Avant application : « oui » du porteur requis, puis un autre avant la fusion de la PR 4 (C2-A),
même CI verte. Additive : deux colonnes nullables sur `zabelie_authoring_projects` (`revision_approuvee`,
`revision_approuvee_le`, jamais accordées en écriture à un rôle client), une contrainte d'ensemble, la garde de `0141`
redéfinie à l'identique plus deux lignes (une création ne naît jamais approuvée), une fonction
`zabelie_authoring_approuver_revision(uuid, integer, boolean)` sous `auth.uid()`, et la sonde redéfinie (onze entrées
`zabelie_authoring_%`). Aucune table d'argent, de commande ni de produit n'est touchée.

Ordre proposé : CI verte sur la tête de la PR 4 → comparaison de la sonde (elle ne fait qu'ajouter) → application de
`0146` → vérifications ci-dessous → fusion. Le Studio reste éteint en production pendant tout ce temps.

Vérifications après application, en lecture :
1. Registre : la ligne `0146_zabelie_authoring_approbation.sql`, et le décompte égal au nombre de fichiers du dépôt.
2. Post-conditions `ZB146` passées (la migration lève sinon).
3. `select objet, present from zabelie_objets_requis() where objet like 'zabelie_authoring_%'` : onze lignes, `present`
   vrai.
4. `select count(*) from zabelie_authoring_projects where revision_approuvee is not null` : 0 (rien n'est approuvé
   d'office).

Retour arrière : le Studio étant éteint, aucun n'est nécessaire. Ne pas supprimer les colonnes à la main.

### Migration `0147_zabelie_authoring_exports.sql` — protocole d'application (PR 4, export PDF)

✅ **APPLIQUÉE le 2026-10-18 à 12:19:11 UTC** sur « oui » du porteur (C2-A), avant la fusion de la PR 4 (#363, tête
`be3c90c`, CI verte). Preuves : journal `20261018121911` ; SQL reçu = fichier (méthode 0086, `fa1c9e17…2ccc`,
36 753 car.) ; ZB147 passées ; bucket `false` / 20971520 / `{application/pdf}` ; sonde 149 → 151 objets, aucun perdu
(comparée avant) ; 13 objets `zabelie_authoring_%` présents ; RLS active, 0 export, 0 fichier ; registre 147 lignes
(empreinte canonique `48c8c4eb…2d48`).

Avant application : exige `0146`. « oui » du porteur requis avant l'application (C2-A). Additive : un bucket PRIVÉ
`authoring-exports` (PDF seulement, 20 Mo, aucune policy), une table `zabelie_authoring_exports` (le vendeur lit les
siens, n'en écrit aucun), une garde d'immuabilité, `zabelie_authoring_enregistrer_export(…)` exécutable par le
**service role seul**, `zabelie_authoring_approuver_export(uuid, text)` sous `auth.uid()`, et la sonde redéfinie
(treize entrées `zabelie_authoring_%`). Aucune table d'argent, de commande ni de produit n'est touchée.

Ordre proposé, avec `0146` : CI verte sur la tête de la PR 4 → comparaison de la sonde → `0146` → vérifications →
`0147` → vérifications → fusion de la PR 4. Le Studio reste éteint en production.

Vérifications après application, en lecture :
1. Registre : la ligne `0147_zabelie_authoring_exports.sql`, et le décompte égal au nombre de fichiers du dépôt.
2. Post-conditions `ZB147` passées (la migration lève sinon).
3. `select id, public, file_size_limit, allowed_mime_types from storage.buckets where id = 'authoring-exports'` :
   `false`, 20971520, `{application/pdf}`.
4. `select objet, present from zabelie_objets_requis() where objet like 'zabelie_authoring_%'` : treize lignes,
   `present` vrai.

Connu, à traiter en 5.3 : la fermeture de compte garde projets et exports ; une suppression complète laisserait les
fichiers du bucket (même situation que les pièces KYC). Conservation des exports non acquis : décision D5, ouverte.

### Migration `0148_zabelie_authoring_product_link.sql` — protocole d'application (PR 5, « Soumettre à la revue »)

✅ **APPLIQUÉE le 2026-10-18 à 22:10:16 UTC** sur « oui » du porteur (C2-A), avant la fusion de la PR 5 (#382, tête
`4e4e445`, CI verte). Preuves : journal `20261018221016` ; SQL reçu = fichier (méthode 0086, `52531030…a93d`,
28 949 car., aucun antislash) ; ZB148 passées ; sonde 151 → 153 objets, aucun perdu (comparée avant), seule absence
toujours `zabelie_purge_sent_notices(integer)` ; 0 fiche rattachée, 10 fiches intactes, aucun rôle client n'écrit
`products` ; registre 148 lignes, 146 appliquées (empreinte canonique `926938b6…f5e3`). La fusion de #382 demande
encore son « oui ».

Avant application : « oui » du porteur requis, puis un autre avant la fusion de la PR 5 (C2-A), même CI verte.
Exige `0141`.

C'est la première migration du Studio qui touche une table existante : `products`. Additive : une colonne nullable
`zabelie_authoring_project_id` (clé étrangère vers `zabelie_authoring_projects`, `on delete set null`), un index unique
partiel (un projet, une fiche), une garde `zabelie_products_projet_garde` (même vendeur que le projet, lien immuable une
fois posé, pour tout rôle) et la sonde redéfinie (la garde et la colonne en plus). Aucune écriture accordée à un rôle
client : `products` reste écrit par le service role seul (0024). Aucune table d'argent ni de commande n'est touchée,
aucune ligne existante n'est modifiée. L'index se construit sous verrou d'écriture sur `products` : la table est petite,
c'est l'affaire d'un instant, mais mieux vaut appliquer hors d'une heure de publication.

Ordre proposé : CI verte sur la tête de la PR 5 (dont `sql-tests` : `authoring_product_link.test.sql` et
`authoring_submit_concurrent.sh`, dix soumissions simultanées pour une seule fiche) → comparaison de la sonde (elle ne
fait qu'ajouter) → application de `0148` → vérifications ci-dessous → registre interne inscrit à la main (empreinte
canonique par `node scripts/zabelie-migration-hash.mjs`) → fusion. Le Studio reste éteint en production.

Vérifications après application, en lecture :
1. Registre : la ligne `0148_zabelie_authoring_product_link.sql`, et le décompte égal au nombre de fichiers du dépôt.
2. Post-conditions `ZB148` passées (la migration lève sinon).
3. `select count(*) from products where zabelie_authoring_project_id is not null` : 0 (aucune fiche rattachée d'office).
4. `select objet, present from zabelie_objets_requis() where objet in ('zabelie_products_projet_garde',
   'products.zabelie_authoring_project_id')` : deux lignes, `present` vrai ; sonde 151 → 153 objets, aucun perdu.

Retour arrière : le Studio étant éteint, aucun n'est nécessaire. Ne pas supprimer la colonne à la main : la route
classique de publication ne la nomme pas et fonctionne avec ou sans elle.

### Migration `0149_zabelie_authoring_suppression.sql` — protocole d'application (PR 5, suppression et purge)

✅ **APPLIQUÉE le 2026-10-18 à 22:15:32 UTC** sur « oui » du porteur (C2-A), après `0148`, avant la fusion de la PR 5
(#382, tête `e73e71c` : migration et code identiques à `4e4e445`, CI verte ; `sql-tests` vert sur `e73e71c`). Preuves :
journal `20261018221532` ; SQL reçu = fichier (méthode 0086, `73631fd5…52d9`, 34 041 car., aucun antislash) ; ZB149
passées ; sonde 153 → 156 objets, aucun perdu (comparée avant), seule absence toujours
`zabelie_purge_sent_notices(integer)` ; droits vérifiés (suppression : `authenticated` oui, `anon` non ; purge : service
role seul) ; 0 projet, 10 fiches intactes ; `zabelie_authoring_purge_candidats(10)` répond, 0 candidat ; registre
149 lignes, 147 appliquées (empreinte canonique `0f7e2c5d…2a06`). Le cron part avec la fusion de #382.

Avant application : « oui » du porteur requis (C2-A). Exige `0141`, `0142`, `0147` ; à appliquer après `0148`.

Additive : quatre fonctions, aucune table ni colonne. `zabelie_authoring_supprimer_projet(uuid, boolean)` sous
`auth.uid()` (projet archivé du vendeur, qui n'a pas servi aujourd'hui), `zabelie_authoring_purge_candidats(integer)` et
`zabelie_authoring_purge_comptes_fermes(uuid[])` réservées au service role (projets des comptes `account_closed`), et une
règle interne `zabelie_authoring_projet_utilise(uuid)` exécutable par aucun rôle client. La sonde est redéfinie avec les
trois premières.

Le cron `/api/digital-authoring/purge` (15 h 45 UTC) part avec la fusion. Tant que `0149` manque, il journalise
`0149_absente` et ne fait rien. Il tourne même Studio éteint : un compte fermé se purge quand même.

Vérifications après application, en lecture :
1. Registre : la ligne `0149_zabelie_authoring_suppression.sql`, et le décompte égal au nombre de fichiers du dépôt.
2. Post-conditions `ZB149` passées (la migration lève sinon).
3. Sonde : 153 → 156 objets, aucun perdu.
4. Premier passage du cron dans les journaux Vercel : une ligne `[authoring/purge]`, `purges: 0` attendu (aucun compte
   fermé n'a de projet du Studio aujourd'hui).

## Audit face à une place de marché mondiale de l'artisanat, lots 1 et 2 — en ligne le 14 octobre 2026

Instruction directe : « fusionne ». Sont fusionnées, dans cet ordre : #347
(`/ouvrir-ma-boutique`), #348 (audit `docs/69`), #349 (moyenne affichée à
partir de 3 avis), #350 (synonymes kreyòl et français), #351 (vie privée,
0137), #352 (badge « Identité vérifiée », 0138), #353 (réponse du vendeur,
0139) et #354 (correctif de 0139). CI de `main` et vérification après
déploiement vertes sur `b2d302d`.

**Applications vérifiées** (méthode 0086 : SHA-256 du fichier de `main` sans
saut de ligne final = `statements[1]` du journal Supabase) :

| Migration | Journal | SQL reçu = fichier | Empreinte canonique |
|---|---|---|---|
| `0137_zabelie_vie_privee_comptes_avis.sql` | `20261014113409` | `f46c3633…d9ae`, 30 749 car. | `ae3bc764…a47d` |
| `0138_zabelie_identite_verifiee.sql` | `20261014113721` | `c8842534…e1e8`, 25 556 car. | `6b8af881…68c1` |
| `0139_zabelie_reponse_vendeur_avis.sql` | `20261014115413` | `c285d660…f8c6`, 28 948 car. | `5d7acb5e…25d6` |

Les trois sont au registre en `appliquee`/`journal_supabase`, avec
`applied_by` portant le signal « fusionne ». Registre : 139 lignes, 137
`appliquee`.

⚠️ **0139 a d'abord été REFUSÉE en production par sa propre post-condition**
(« anon peut ecrire une reponse »), après une CI verte. Supabase accorde
EXECUTE sur toute nouvelle fonction directement à `anon`, et le fichier ne
révoquait que PUBLIC. La migration s'est annulée en bloc (vérifié : ni
colonne, ni fonction, ni journal, ni registre). Correctif #354 : révocation
`from public, anon, authenticated`, et le harnais SQL reproduit désormais
les droits par défaut des fonctions (`supabase/tests/_bootstrap.sql`). La CI
a rougi sur l'ancien fichier avec l'erreur exacte de la production, puis
elle est repassée au vert sur le nouveau.

Sondes après application : un visiteur voit 2 profils sur 4 (les deux
marchands) ; `zabelie_repondre_avis` refusée à `anon`, ouverte à
`authenticated` ; les fonctions `security definer` ouvertes à `anon` sont
exactement les 11 de la liste revue ; seule absence de la sonde
`zabelie_objets_requis()` : `zabelie_purge_sent_notices`, attendue (0056
gelée). Au moment des applications : 0 avis, 0 produit publié, 0 dossier KYC.

**Reste au porteur :** relecture du kreyòl des nouveaux libellés par un
locuteur natif ; les décisions de l'audit (`docs/69`) : MonCash en
production, les 20 premiers vendeurs, mentions légales, clé e-mail et
WhatsApp, positionnement prix, libellé « Protection Zabelie », affichage USD.
`0136`, appliquée le 2026-10-13, a rejoint `main` avec la PR #335
(fusionnée sur « Fusionne la 335 » du 2026-10-14) ; `TROUS_ADMIS[136]` est
retiré de `tests/migrations-suite.test.ts` dans la même fusion.

## Accueil vivant — ce qui reste au porteur (12 octobre 2026)

V-22 (`docs/02-DECISIONS.md`) : décor illustré et apparitions légères sur
l'accueil. ✅ **Tranché le 2026-10-12** : l'orange du décor est gardé
(« garde l'orange »). **Toujours
attendu** : une vraie photo de vendeur·se (V-21). ⚠️ Posée en
`public/brand/hero-accueil.jpg` (1600 × 900, ≤ 120 Ko), elle n'est rendue
qu'APRÈS le lancement (`heroImage && !opening`, `app/page.tsx`) : la mettre à
la place de la vitrine demandera un petit changement de code, pas seulement le
fichier.
## TypeSafe — la clé bloque TROIS chantiers, et le §6 bloquait l'activation (10 octobre 2026)

⚠️ **Mesuré** : le proxy des sessions agent refuse `actions/secrets` et `actions/variables` en **403**.
Je ne peux poser aucune de ces valeurs — les trois gestes ci-dessous sont les tiens, et c'est
**la même clé renouvelée** à trois endroits différents :

| Chantier | Où poser la clé | Plus |
|---|---|---|
| Supervision (en veille depuis le 25/09) | GitHub → Settings → Secrets and variables → **Actions** | variable `JEV_SUPERVISION_ENABLED=true` + rétablir le `schedule` commenté |
| Triage support (livré, drapeau fermé) | **Vercel** → projet zabelie → Environment Variables | `ZABELIE_JEV_TRIAGE_ENABLED=true` |
| Éval kreyòl (harnais local) | ta machine, `.env.local` | + le CSV de messages réels anonymisés |

⚠️ **La clé collée dans la conversation du 21 septembre est COMPROMISE** — à révoquer, pas à
réutiliser (`docs/JEV-INTEGRATION.md:17`, et `tests/secrets-hors-depot.test.ts:23` : « la seule
réponse à une clé exposée est de la FAIRE TOURNER »).

### Le vrai blocage n'était pas la clé

**TypeSafe n'était pas déclaré au §6** de la politique de confidentialité, alors que
`lib/jev.ts` envoie `untrusted_customer_message` — les mots mêmes du client — à
`api.typesafe.ai`. Allumer le triage dans cet état aurait transmis des messages clients à un
tiers non déclaré. Corrigé dans les quatre langues, avec le croisement qui empêche l'oubli de
revenir (`tests/politique-confidentialite.test.ts`, dans les deux sens).

⛔ **Conséquence, et elle demande ton geste** : changer le texte impose `confidentialite-v2`.
Tout compte existant devra repasser **une fois** par `/connexion?mode=legal` avant de payer,
déposer un KYC ou créer un produit. La surface et la RPC existent — ce n'est pas un mur.
Décision assumée ici : au `docs/49`, 2 produits publiés et 14 paiements tous échoués, donc
**le moment le moins coûteux pour imposer une ré-acceptation, c'est maintenant.**

⚠️ **ORDRE OBLIGATOIRE** (`docs/25` §7.2) : **appliquer `0136` AVANT de fusionner la PR.**
L'inverse laisse l'application exiger un reçu que la RPC ne sait pas écrire — ré-acceptation
en boucle, paiement bloqué. `0136` accepte v1 ET v2 pendant la fenêtre de déploiement et
enregistre la version réellement déclarée, donc **l'appliquer seule ne change rien et ne casse
rien** : le coût ne commence qu'à la mise en ligne du code.

✅ **`v3` GROUPÉ PRÉPARÉ le 10 octobre** (décision porteur) — une seule ré-acceptation au lieu
de deux. `0136` réécrite et renommée en `_v3` (elle n’était pas appliquée, donc son fichier
pouvait encore bouger). Le §6 est coupé en deux : sept sous-traitants qui reçoivent ce que NOUS
leur transmettons, et trois services de paiement où l’utilisateur saisit lui-même.
⚖️ **MonCash change de rubrique** — qualification, pas formulation : à valider par le conseil
avant mise en ligne. Croisement des neuf tiers posé dans les deux sens.

⚠️ **Relevé fait le 10 octobre — ils ne sont pas quatre, mais HUIT** : Resend, Reloadly,
OpenAI/Gemini (×2 usages), Higgsfield, Stripe, Kobara, TypeSafe. `Reloadly` et `Kobara`
n’étaient dans aucune liste. **Aucun des huit n’est déclaré.** Et le relevé coupe en deux :
Resend envoie l’adresse e-mail, Reloadly le téléphone du bénéficiaire, le Shopping AI la phrase
libre de l’acheteur — sous-traitants pleins ; **Stripe et Kobara ne reçoivent de Zabelie aucune
donnée personnelle** (montant, order_id, titre produit), l’utilisateur saisit chez eux. Les
nommer à l’identique serait inexact. Qualifications à trancher avec le conseil, y compris le
déplacement de MonCash. Voir [le relevé](docs/69-SOUS-TRAITANTS-RELEVE-2026-10-10.md).
Chacun demande de constater d'abord s'il traite réellement des données aujourd'hui —
déclarer un sous-traitant inactif est aussi faux que d'en taire un actif. Les regrouper dans
un même `v3` éviterait une seconde ré-acceptation. À arbitrer avec le conseil.


## Fonctions `SECURITY DEFINER` exposées — revue du 8 octobre 2026

Instruction directe : « pousse et mets les en lignes » (troisième point
proposé : la revue des fonctions publiques). Rapport :
`docs/REVUE-2026-10-08-fonctions-definer.md`. En production, lecture seule :
99 fonctions `security definer`, toutes avec un `search_path` fixé ; 12
exécutables par un client (7 par `anon`, 5 par `authenticated`), toutes
saines — identité par `auth.uid()` ou par jeton secret, jamais par paramètre.
Aucun droit retiré : quatre sont des aides de politiques RLS qui doivent
rester ouvertes. Garde permanent : `supabase/tests/definer_exposition.test.sql`
(liste revue figée, `search_path` obligatoire, deux cas connus-négatifs).

**✅ Tranché le 2026-10-09 — SEC-D1 : ouvrir `zabelie_commission_taux()` aux
visiteurs.** Réponse du porteur : « Oui ouvre le aux visiteurs » → migration
`0135_zabelie_commission_taux_visiteurs.sql`. Constat d'origine : `/vendre` est publique et annonce la commission au futur
vendeur avant l'inscription, mais `0066` a fermé cette fonction à `anon`
(« le jour où une page publique en aura besoin, ce sera une décision »).
Aujourd'hui, chaque visite non connectée retombe sur la constante et
journalise une erreur ; rien de visible tant que la base vaut 1000/600. Le
jour où un taux change en base, le prospect lirait l'ancien. Proposition :
une migration `grant execute … to anon`, avec la liste du garde mise à jour
(le fichier de `0066`, appliqué, ne bouge pas).

**Application vérifiée :** `0135_zabelie_commission_taux_visiteurs.sql`
appliquée le 9 octobre 2026 à 03:20:15Z (journal Supabase `20261009032015`),
après la CI verte de `6b85cee` (PR
[#333](https://github.com/eliezerphilippe0-spec/Zabelie-Digi/pull/333)). SQL
reçu identique au fichier : SHA-256 `d2096446…707b` des deux côtés, 3 043
caractères. Empreinte canonique au registre : `a68d61b1…b61c`, en
`appliquee`/`journal_supabase`, `applied_by` : autorisation permanente du
2026-08-17, sur la décision du porteur citée plus haut. Vérifié après
application, sous le rôle `anon` : la fonction rend standard 1000 / elite 600
(elle rendait `permission denied`) ; la table reste fermée ; aucun droit
`PUBLIC`. Registre croisé avec le disque : 135 lignes pour 135 fichiers.
**Non vérifié :** l'appel HTTP réel d'un visiteur — l'hôte Supabase est
bloqué par la politique réseau de la session.

## Photos de `/vendre` et migration 0134 — 8 octobre 2026

Instruction directe : « pousse et mets les en lignes », après la revue de
`/vendre` (`docs/REVUE-2026-10-08-vendre.md`). Corrigés : UX-01, SEC-02,
SEC-05, RES-01 (galerie), UX-06 pour les routes `products/cover`,
`products/media` et `products/media/video` — PR
[#330](https://github.com/eliezerphilippe0-spec/Zabelie-Digi/pull/330).

**Application vérifiée :** `0134_zabelie_product_covers_types.sql` appliquée
le 8 octobre 2026 à 19:17:23Z (journal Supabase `20261008191723`), après la
CI verte de `35914e1` ; `b330571` ne change qu'un commentaire. SQL reçu
identique au fichier : SHA-256 `b5ad8826…e815` des deux côtés, 2 113
caractères. Empreinte canonique au registre : `e5ee68cf…4f28`, en
`appliquee`/`journal_supabase`, `applied_by` : autorisation permanente du
2026-08-17. Registre croisé avec le disque : 134 lignes pour 134 fichiers.

`product-covers` accepte désormais `image/jpeg`, `image/png` et `image/webp`
seulement, sous 1 536 000 octets — le même plafond que `COVER_MAX_OCTETS`,
jusqu'ici posé à la main hors migrations. L'unique objet existant
(`image/png`) est intact : le réglage ne vaut que pour les envois futurs.

**Non vérifié :** un envoi réel de photo par un compte vendeur en production
(aucun compte vendeur de test, écriture de données exclue). Le chemin est
prouvé dans Chromium sur les doublures (`e2e/parcours-physique-galerie.spec.ts`)
et par les routes exécutées (`tests/galerie-photos.test.ts`).

## Contrôle avant fusion — 7 octobre 2026

Instruction : « Fusionner et déployer ». CI navigateur : 150 tests passent,
le parcours assistant échoue. Reproduction HTTP : l'origine 127.0.0.1 est
refusée car Next.js normalise `req.url` vers localhost. Le contrôle utilise
désormais l'autorité Host de la requête ; une origine étrangère reste refusée.
Le test navigateur vérifie explicitement la réponse 200 et le refus 403.
La suite money-path passe ensuite ses 152 tests. Le lien assistant de boutique
est déplacé dans l'en-tête : la région des offres contient uniquement ses
produits, comme le garantit le parcours d'achat digital. Fusion et déploiement
attendent la CI du correctif.

## Dossier de clés API et secret OpenAI — 7 octobre 2026

Instruction directe : clé fournie et « créer un dossier pour les clés API ».
`cles-api/` créé localement, ignoré par Git, permissions 700 ; fichier
`openai.env` en permissions 600. Aucune valeur dans les fichiers versionnés.
Secret Vercel `OPENAI_API_KEY` ajouté en production et preview sur instruction
du porteur. Présence vérifiée sans lire sa valeur ; aucun appel facturable
effectué. La clé a été partagée dans le chat : rotation recommandée.
La PR #327 reste à fusionner/déployer avant activation en production.

## Configuration OpenAI — 6 octobre 2026

Instruction directe du porteur : « Installe le », après recommandation
OpenAI API / GPT-4.1 mini. Modèle par défaut de l'assistant et exemple de
configuration mis à jour. Variable Vercel `OPENAI_MODEL=gpt-4.1-mini` ajoutée
en production, preview et développement, avec cette instruction comme
autorisation. Clé `OPENAI_API_KEY` absente : activation et appel réel OpenAI
non vérifiés. La clé existante Gemini est conservée. Voir `docs/68`.

## Assistant d’achat — 6 octobre 2026

Demande directe : « Implémenté ». V1 sur `/assistant` et mode boutique,
comparaison de zéro à trois offres réelles, budget HTG et stock physique
vérifiés, panier/fiche/checkout existants. Documentation : `docs/68`.
Aucune migration ni variable d’environnement modifiée. Le dialogue IA
dépend du fournisseur déjà configuré ; formulaire guidé sans appel IA.
WhatsApp et les configurations vendeur avancées ne font pas partie de la V1.


## Compléments techniques avant lancement — 5 octobre 2026

Instruction du porteur : « Profitez en pour pouvoir implémenté tous,
n'attend pas le lancement ». Le présent état remplace les points techniques
encore ouverts dans les comptes rendus historiques ci-dessous ; le dépôt
annoncé pour la semaine prochaine reste une démarche à effectuer.

- Les CGU présentent capacité, suspension motivée avec recours et droit
  haïtien, avec respect des droits impératifs applicables à la diaspora.
  Les formalités professionnelles visent les vendeurs concernés. L'identité,
  l'adresse et le statut réel de l'exploitant restent à fournir.
- `0131` conserve les pièces KYC durant la relation, puis cinq années
  calendaires depuis la clôture. Une décision KYC, une suspension temporaire
  ou une date de clôture inconnue ne déclenchent pas la purge. La clôture
  anonymisée est terminale et son premier horodatage est conservé.
- `0132` refuse l'auto-achat dans les deux checkouts et en base, conserve
  la méthode du paiement après purge du payload, et impose cette méthode
  pour la preuve du retour effectif. Le bouton administratif dit « annuler
  comptablement » ; l'écriture au ledger ne prétend pas transférer des fonds.
- `0133` enregistre l'acceptation explicite des CGU et la lecture de la
  confidentialité dans le registre immuable existant. La création email
  conserve les deux traces même sans session de confirmation. Le parcours
  OAuth réutilise les mêmes documents et une RPC réservée à l'appelant.
- Un ordonnanceur GitHub facultatif appelle le rapprochement existant
  toutes les cinq minutes avec le même bail. Son activation demande le
  choix du plan et la configuration autorisée de la variable et du secret ;
  elle n'est pas acquise par la présence du workflow. Le cron quotidien
  reste le secours. GitHub ne garantit pas une exécution à la minute exacte.

**Application vérifiée :** `0128`, `0129`, `0131`, `0132` et `0133` sont
appliquées le 5 octobre 2026, de 18:11:50Z à 18:12:53Z, après la CI verte
du commit `25e440f`. SQL reçu identique aux fichiers, registre en
`appliquee`/`journal_supabase`. Dates et empreintes complètes : `docs/67` §10.
Le panier conserve l'ouverture
automatique autorisée après la première vente réelle entre acteurs distincts,
hors comptes test ; aucune ouverture manuelle ni mode marchand n'est ajouté.
Les fichiers `0128`/`0129` sont identiques aux sources déjà fusionnées.
La vérification de production confirme le panier fermé, le réglage KYC à
cinq ans, le trigger Auth actif et la RPC juridique interdite à anon.
La seule absence historique de la sonde reste `0056`, volontairement gelée
par la décision antérieure du porteur pour préserver les preuves de litige
jusqu'aux arbitrages D-10 à D-14 ; elle n'est pas réappliquée.

**Validation :** 1 564 tests unitaires et 185 tests navigateur, zéro échec ;
PostgreSQL 17, confirmations simultanées, courses KYC, restauration synthétique,
TypeScript, build, lint sans erreur, contraste et scanner Linux réussis.
QA FR/HT/EN/ES à 360 px ; opérateurs simulés, aucun débit réel.
Statut de publication et vérification du domaine :
[PR #325](https://github.com/eliezerphilippe0-spec/Zabelie-Digi/pull/325).

**Limites factuelles :** `docs/17` porte le dossier des fonds et `docs/22`
le protocole de première commande et remboursement. Une simulation ne
remplace ni l'opinion juridique, ni les contrats opérateurs, ni le dépôt,
ni un débit et un retour effectifs entre personnes réelles. Aucun secret,
plan payant, encaissement ou versement réel n'est créé par ce lot.
Validation, trace de migration et publication : `docs/67` §10.

## Corrections après l'audit en ligne — 5 octobre 2026

Instruction du porteur : « implémenté », après le compte rendu des cinq
défauts. Le checkout, les boutons et les dossiers existants sont corrigés,
sans nouveau rail, portefeuille, registre financier ni service de livraison.

- Une commande numérique sans paiement peut être préparée de nouveau avec
  le même identifiant, après validation du même montant et du même coupon.
  L'unicité du paiement arbitre les préparations concurrentes ; aucun ordre
  ou snapshot acquis n'est supprimé en cas de panne.
  Une ancienne commande physique sans paiement dont la variante/quantité
  ne peut être prouvée reste en vérification ; aucun opérateur n'est appelé.
- Une issue opérateur incertaine conserve sa réservation. Une reprise refuse
  d'exposer une ancienne session physique sans stock encore réservé.
- La vérification/reprise est accessible depuis la fiche, Mes achats et la
  page d'attente. La clé d'une tentative incertaine ne disparaît pas par un
  simple délai ; les saisies privées restent limitées à 30 minutes.
- Le dépôt KYC enregistre pièce et dossier dans une transaction protégeant
  la décision administrative et la fermeture du profil.
- Les adresses IPv4 privées mappées en IPv6 sont refusées à la connexion
  des webhooks, y compris leurs formes hexadécimales et développées.

**Déploiement KYC :** `0130_zabelie_kyc_depot_atomique.sql` a été appliquée
le 5 octobre 2026 à 14:54:29Z, après CI/Postgres, puis publiée par la PR #324.
Elle ne dépend pas de `0128`/`0129` et n'ouvre pas le panier groupé.
Résultats et limites de ce lot : `docs/67` §9.

**Validation locale :** 1 528 tests unitaires, zéro échec ; compilation et
TypeScript réussis ; lint sans erreur (10 avertissements existants),
contraste et audit des dépendances de production réussis. Les régressions
ont aussi été éprouvées sur les versions défectueuses chargées en mémoire.
Les 22 tests navigateur ciblés passent sur le build final : reprise,
rechargement, clés conservées, conflits et attente dans les quatre langues
à 360 px, avec un contrôle à 1 440 px. Les opérateurs et données sont simulés.
Les cinq parcours collections/destinataire passent également. Leur panne
API est répétée deux fois sur le même serveur fictif : le journal reste
isolé par tentative, sans suppression, seconde préparation ou session.
PostgreSQL 17, les courses KYC entre sessions et le scanner Linux ont également
réussi en CI avant application de `0130` et fusion.
Empreinte canonique de `0130` :
`d449c17185ebc5f700a64c93c55f493de362d9179c1a9a4266ac553e4e6e596c`.

**Préparation commerciale encore ouverte :** les faits et décisions juridiques
manquants restent ceux du registre ci-dessous ; le dépôt annoncé pour la
semaine suivante ne constitue pas une immatriculation obtenue. Aucun mode
marchand réel, secret ou plan payant n'est activé par ces corrections.
La cadence du rapprochement reste quotidienne ; le choix Pro/cron externe
et le premier achat réel autorisé restent à réaliser avant l'encaissement.

## Corrections e-commerce, périmètre haïtien — 5 octobre 2026

Instruction « implémenté, tout en restant focus sur la loi haïtienne sur le
ecommerce ». Lot local dans le checkout/panier/téléchargement existants :
tentative de commande dédupliquée par la clé primaire, persistance commune
des sessions des trois rails, rejeu Stripe idempotent, trace digitale obligatoire.
Les quatre versions des CGU et de la confidentialité décrivent la remise vendeur,
le registre comptable et l'absence de Pay autonome sans affirmer un agrément BRH.
Inventaire et limites : `docs/67` §8 ; contrat unique : `docs/26` §0.

**Validation terminée : 1 502 tests unitaires, zéro échec ; 24 tests navigateur
ciblés, zéro échec ; build et TypeScript réussis ; lint sans erreur (10
avertissements) ; diffcheck propre.** Les deux documents légaux sont parcourus
dans les quatre langues à 360 px, avec refus des traceurs et accès par l'accordéon
du pied de page. Les opérateurs sont simulés : aucun paiement réel n'est testé.
Relecture indépendante terminée, sans bloqueur statique restant sur ce lot.

Les défauts des sondes Windows (chemins et CRLF) sont corrigés dans les tests,
sans modifier les composants ni les skills.
`validation/` est exclu de TypeScript comme il l'était déjà d'ESLint : une
ancienne copie locale de l'application empêchait la compilation.

Instruments éprouvés : l'ancien checkout chargé en mémoire fait échouer huit
des dix nouveaux cas ; le checkout corrigé passe les dix. Les mutants de
persistance, journal d'accès, contenu de skill et donnée kreyòl manquante sont
également détectés. Les premiers tests navigateur supposaient à tort des URL
légales préfixées et un pied de page déjà déplié : corrigés pour parcourir les
URL, le cookie de langue et l'accordéon existants, sans nouveau routage.

Restent à renseigner/valider : identité légale, adresse et statut de l'exploitant,
immatriculations applicables, capacité/âge, suspension/préavis, juridiction et
qualification financière BRH. **Aucun de ces points n'est déclaré conforme.**
Au stade de cette validation locale : aucune migration, activation, écriture
de données réelles ou publication.

**Publication autorisée le 5 octobre 2026** : instruction du porteur « pousse
et met le en ligne ». Passage par la PR et ses contrôles CI, puis déploiement
Vercel du code fusionné. La lecture d'une commande rejouée reste compatible
avec le schéma sans 0128 ; les anciens clients sans clé reçoivent une invitation
à actualiser, dans les quatre langues, sans création de commande.
Le porteur prévoit le dépôt la semaine prochaine, avant le lancement : c'est
une échéance annoncée, pas une immatriculation obtenue ni une validation BRH.

## Panier multi-vendeurs, un seul paiement — 5 octobre 2026

Demande porteur (« Passe au panier multi vendeurs »). Arbitrages du 2026-10-04 :
- construit maintenant, mais **désactivé** ;
- MonCash, NatCash (Kobara) et Stripe ensemble, Zelle plus tard ;
- **zéro frais plateforme** ;
- un code promo ne vaut que pour les articles de son vendeur.

Code fusionné : PR #318 (`e5651263`) et PR #319 (`c2c4ffaf`). **En ligne, 55 contrôles sur 55 :** la route `/api/panier/payer` refuse sans session, et le bouton est absent. Le code fonctionne SANS les migrations, et c'est voulu : panier article par article comme avant, route en 409 « fermé ».

**`0128` et `0129` sont appliquées le 5 octobre 2026** : trace complète au §10
de `docs/67`. Historique des essais antérieurs : `apply_migration` (MCP Supabase)
avait expiré **trois fois** les 2026-10-04 et 2026-10-05 :
- deux fois sur 0128 d'un seul tenant (41,7 Ko) ;
- une fois sur 0128 scindée (20 Ko, PR #319).

Après chaque tentative, on a vérifié qu'il n'y avait aucun objet créé, aucune ligne au journal des migrations, aucune trace au journal Postgres, aucun verrou et aucune session active : **rien n'a atteint la base**, et rien n'est à moitié appliqué. La taille n'était donc pas la cause, contrairement à ma première hypothèse. Je me suis arrêté à trois tentatives plutôt que de m'acharner sur un outil d'écriture en production qui dysfonctionne.

✅ **Ouverture tranchée par le porteur le 2026-10-05** : « Tu peux l'activer dès la première vente ».
   - C'est **automatique** : `zabelie_panier_groupe_ouvert()` (0128) ouvre le panier groupé dès qu'existe une vente réelle, c'est-à-dire mode production, montant > 0, commande payée ou remise.
   - Une vente d'essai, une auto-vente ou un acteur test ne compte pas (0132). Si l'unique vente réelle est remboursée, le panier se referme.
   - Personne n'a rien à lever.
   - Désarmer : `update zabelie_panier_config set ouvrir_apres_premiere_vente = false`.

Preuves avant fusion :
- SQL G1 à G10, mutations tuées, dont le trigger d'échec de meneuse et le vidage du panier ;
- route PG1 à PG10, 13 mutations TS sur 13 tuées ;
- 1464 tests unitaires, 58 e2e `physique`, CI verte.

J'ai aussi corrigé un défaut de mon outil de mutation SQL : un mutant mal nommé passait sans avoir été chargé.

## Fichiers d'identité orphelins corrigés — 4 octobre 2026

✅ **`0127` APPLIQUÉE le 2026-10-04 à 21:54:08Z** (version `20261004215408`), instruction « Corrige les fichiers orphelins » + autorisation permanente du 2026-08-17. SQL reçu identique au fichier (sha256 brut `dc4ab75f…` des deux côtés), empreinte canonique `1c079e53…`, inscrite au registre (`journal_supabase`). Constaté : `zabelie_kyc_documents_user_id_fkey` en RESTRICT, 0 pièce stockée. PR #315 fusionnée : un compte qui a des pièces d'identité est anonymisé, jamais supprimé ; la politique §7 l'annonce. En ligne : 52 contrôles sur 52. Limite connue : un dossier KYC encore en attente au moment de la fermeture n'est purgé qu'après une décision admin.

## Pièces d'identité 5 ans, région d'hébergement — 4 octobre 2026

✅ **`0126` APPLIQUÉE le 2026-10-04 à 20:55:38Z** (version `20261004205538`), décision porteur « 5 ans » + autorisation permanente du 2026-08-17. SQL reçu identique au fichier (sha256 brut `686567c6…` des deux côtés), empreinte canonique `c128cbfe…`, inscrite au registre (`journal_supabase`). Constaté : `retention_jours = 1825`, 0 pièce stockée. PR #313 fusionnée. Champ vide restant dans la politique de confidentialité : **l'entité juridique** (porteur). Écart et défaut consignés dans `docs/67` §4.1 (purge depuis la décision ; fichiers KYC orphelins à la suppression d'un compte sans vente).

## Domaine personnalisé des boutiques — 4 octobre 2026

Demande porteur (« Passe au nom de domaine personnalisé »). Arbitrages du même jour : **branchement manuel** (aucun jeton Vercel) et **réservé aux vendeurs vérifiés** (KYC approuvé). Migration `0125`. Le vendeur demande son domaine dans `/tableau-de-bord/api#domaine` et reçoit ses réglages DNS (A `@` → `76.76.21.21`, CNAME `www` → `cname.vercel-dns.com`). **Geste porteur/admin par demande** : Vercel → projet → Settings → Domains → ajouter le domaine ET `www.` ; puis `/admin/domaines` → « Vérifier et activer » (le site contrôle que le domaine atteint bien Zabelie avant d'activer). Seule la racine du domaine sert la boutique ; tout autre chemin repart vers zabelie.com (compte, paiement, escrow). Un vendeur suspendu ou dont la vérification est retirée perd son domaine immédiatement. ⚠️ À vérifier par le porteur : le nombre de domaines admis par projet sur votre plan Vercel, et l'usage commercial sur le plan Hobby (conditions Vercel).

✅ **`0125` APPLIQUÉE le 2026-10-04 à 14:07:16Z** (version `20261004140716`), autorisation permanente du 2026-08-17 + instruction « Passe au nom de domaine personnalisé ». SQL reçu identique au fichier (sha256 brut `3794422e…` des deux côtés), empreinte canonique `994fe97a…`, inscrite au registre (`journal_supabase`). PR #309 fusionnée ; en ligne : 44 contrôles sur 44.

## Relances de paiement abandonné — 4 octobre 2026

Demande porteur (« Vas-y », après la comparaison avec une plateforme africaine de produits numériques ; commission inchangée à 10 %). Migration `0124` + cron quotidien `/api/relances` (15:30 UTC) : **un seul e-mail** par acheteur et par produit quand un paiement RÉEL n'aboutit pas, entre 2 h et 50 h après, dans la langue de l'achat (4 langues), avec désabonnement en un clic (lien + `List-Unsubscribe`, RFC 8058). Aucune relance sur un paiement d'essai : **rien ne partira tant que MonCash n'est pas en production.** Mesuré le 2026-10-04 : 14 commandes abandonnées (3 acheteurs), toutes d'essai — le chemin existe. Reste au porteur, dans Vercel (jamais dans le chat) : **`RESEND_API_KEY`** et **`EMAIL_FROM`** sur un domaine vérifié chez Resend (sans `EMAIL_FROM`, Resend ne livre qu'au titulaire du compte — voir plus bas). Sans clé, le cron journalise `email_non_configure` et ne consomme AUCUNE relance.

✅ **`0124` APPLIQUÉE le 2026-10-04 à 12:09:08Z** (version `20261004120908`), autorisation permanente du 2026-08-17 + instruction « Vas-y ». SQL reçu identique au fichier (sha256 brut `9002c61a…` des deux côtés), empreinte canonique `9c64d474…`, inscrite au registre (`journal_supabase`). Constaté : RLS active sur les trois tables, `anon` n'atteint que `zabelie_email_desabonner`, 0 relance due.

## Phase 1 « haut de gamme » — finitions visibles (29 septembre 2026)

Branche `claude/zabelie-design-architecture-9kdhw9`, sur `920be25` (= production). Quatre corrections : bannière de lancement alignée sur la grille, **une seule gouttière de 20 px** (en-tête compris — ⚖️ la recherche mobile passe de 366 à 350 px à 390), accord en nombre des quatre « (s) » dans les quatre langues, cibles tactiles du fil d'Ariane, du filtre de zone et du logo à 320 px. Aucune migration, aucune variable, aucune écriture en production. **Deux décisions rendues au porteur, tranchées le 2026-09-30** (option a pour les deux, V-21) : les mentions d'avant-lancement (promesse commerciale) et le visuel de la moitié droite de la bannière (positionnement). Mesures avant/après, captures et options : `docs/phase1-finitions-2026-09-29.md`.

## Supervision Jev — EN VEILLE (25 septembre 2026)

Sur demande du porteur, le déclenchement planifié de `.github/workflows/jev-supervision.yml` est retiré : sans clé TypeSafe ni variable `JEV_SUPERVISION_ENABLED`, il échouait quatre fois par jour en rapportant « inactive ». Le lancement manuel reste possible (et échoue toujours bruyamment tant que rien n'est configuré). Réactiver : poser la clé et la variable, puis rétablir le bloc `schedule` commenté dans le workflow et la vérification du cron dans `tests/jev-supervisor.test.ts`.

## Studio Créatif — Phases 2-3 fusionnées, facturation par déduction (24 septembre 2026)

Provider Higgsfield (#277), routes + journal (#278, `0118`) fusionnés ; facturation (#279, `0119`) fusionnée. **Studio éteint** (`ZABELIE_STUDIO_ENABLED` absent → routes 404). Décision porteur « oui déduction » : 3 images gratuites/jour, puis **10 HTG** avec consentement au prix, dette prélevée au prochain retrait par le rail du surplus IA (aucun solde prépayé). ✅ **`0118` et `0119` APPLIQUÉES le 2026-09-24** (14:36:59Z et 14:42:28Z), autorisation permanente du 2026-08-17 + décisions porteur « oui déduction » et « appliquer ce que dit la loi » (docs/17 §2.7 : aucun cash-in, donc aucun crédit prépayé). SQL reçu identique au fichier (sha256 brut `3e9efc46…` et `4518aaeb…` des deux côtés), inscrites au registre (`journal_supabase`) : **119 fichiers, 119 lignes**. Note : `list_projects` du connecteur Supabase rend une liste vide, mais le projet répond par son identifiant. ✅ Ligne CGU rédigée le 2026-09-24 (§9 « Services optionnels payants », 4 langues : Studio, prestataire Higgsfield, facturation à la livraison, revue et conservation), à faire relire par le conseil avec le reste du gabarit. Reste au porteur : (1) clés Higgsfield **neuves** dans Vercel (Sensitive, jamais `NEXT_PUBLIC_`) ; (2) `ZABELIE_STUDIO_ENABLED=true`. ⚠️ La liste des sous-traitants de la politique de confidentialité (§6) est incomplète : ni OpenAI/Gemini, ni Resend, ni Stripe, ni TypeSafe, ni Higgsfield. ⚠️ Préexistant, non corrigé ici : un vendeur qui a une dette IA ou Studio ne peut pas supprimer son compte (`zabelie_ai_surplus.seller_id` sans cascade, 0071). Voir `docs/62` §9-§10.

## Jev — triage support en OBSERVATION, Phase 2 livrée (23 septembre 2026)

Branché sur le support dans l'app (pas WhatsApp : aucun point d'entrée serveur), **drapeau fermé**, Jev étiquette et journalise, ne route rien. ✅ **Fusionnée (#269, `94b77ea`) et `0117` APPLIQUÉE le 2026-09-24 05:12:23Z** sur confirmation explicite du porteur (« oui je confirme ») — SQL reçu identique au fichier (sha256 brut `9dd9bb44…` des deux côtés), empreinte canonique `a90296e4…df0ca9b91a`, inscrite au registre (`preuve = journal_supabase`). Le même jour, `0114`→`0116` (clairin), appliquées sans ligne au registre, y ont été inscrites après la même vérification : **117 fichiers, 117 lignes**. Reste au porteur pour activer : avis Volmar sur la rétention → clé TypeSafe renouvelée dans Vercel → `ZABELIE_JEV_TRIAGE_ENABLED=true`. ⚠️ 0 dossier de support en base aujourd'hui : un journal vide voudra dire « aucun passage ». Voir `docs/61` §8.

## Jev — évaluation kreyòl, Phase 1 livrée (23 septembre 2026)

Harnais local `scripts/jev-eval/`, hors production (aucune route, aucune migration, aucune base). Il attend trois gestes porteur : (1) le CSV de 150 à 200 messages WhatsApp réels anonymisés et étiquetés, dans `jev-eval-data/` ; (2) une clé TypeSafe **renouvelée** dans `.env.local` ; (3) le passage sur ta machine, le proxy des sessions agent bloquant `api.typesafe.ai`. Taxonomie du §4 toujours à valider (`plent`, `akse_nimerik`, `kont`). Aucun seuil fixé : le rapport présente les chiffres, tu décides si Jev est retenu. Voir `docs/61-jev-triage-phase0-2026-09-23.md` §7.

## Opérations marketplace Haïti — 22 septembre 2026

PR 268 empilée sur 267. Migration 0113 après 0112, avant déploiement. Dossiers acheteur/vendeur, file administrateur MFA, retour effectif des fonds documenté, rotation des paiements et contrôle Stripe, mesures HTG par zone. Recette automatisée et répétition de restauration fictive ajoutées. La recette financière réelle, la restauration d’une sauvegarde réelle et la preuve du scanner en production restent à consigner : voir docs/operations-haiti.md. Aucun rail supplémentaire activé.


## Protections backend - 22 septembre 2026

Migration 0112 a appliquer avant le deploiement de ces corrections, apres validation CI : garde transactionnel des vendeurs suspendus, boutique publique masquee et echecs Stripe differes idempotents. Le serveur refuse un statut de compte indetermine et nettoie les coordonnees a la fermeture. Evenements Stripe requis sur le webhook existant : checkout.session.completed, checkout.session.async_payment_succeeded et checkout.session.async_payment_failed. Aucun paiement reel necessaire aux tests. Production inchangee a ce stade.

## Recommandations par achats — 22 septembre 2026

Extension du bloc Offres associées : priorité aux choix vendeurs, suggestions de la même boutique fondées sur des achats réels confirmés, seuils de pertinence, absence de doublons et trois cartes maximum. Préférence vendeur et compteur d’attribution ajoutés. Migration 0111 à appliquer après CI verte, avant déploiement ; preuve finale et empreintes dans la PR. Aucun historique ni achat réel créé. Voir `docs/offres-associees.md`.

## Découverte sans doublons — 22 septembre 2026

Lot prêt à relire sur feat/decouverte-sans-doublons : allocation unique des offres, liens de rubriques, recherche conservant les filtres, retrait des promotions non démontrées. Audit complet et reports motivés : docs/decouverte-sans-doublons.md. Aucune migration ni publication en production. La suite garde les mêmes 17 échecs que le commit de base sous Windows ; compilation et sept tests Chrome réussis. Les vrais classements de nouveautés/tendances/ventes restent conditionnés aux données décrites dans l’audit.


## Offres associées — 21 septembre 2026

Éditeur vendeur pour version supérieure, complément et alternative économique. Associations explicites entre produits publiés d’une même boutique, sans doublons, sans débit automatique et sans modification des commissions. Parcours produit et complément après achat confirmé ; statistiques des ventes confirmées par lien. Migration additive 0110 à appliquer après CI SQL, avant l’application. Détails : `docs/offres-associees.md`.

## Rabais par taille ou modèle — 21 septembre 2026

Le gestionnaire Rabais existant accepte une variante physique : ancien prix conservé par la base, baisse stricte, retrait du barré sans hausse. Le paiement et les coupons lisent le prix de la variante active appartenant au produit. Le bouton affiche ce même prix ; une variante non remisée reste inchangée. Aucun tarif vendeur ni paramètre fournisseur modifié.

Migration additive `0109_rabais_variantes.sql` à appliquer après validation PostgreSQL en CI, avant le déploiement. Elle conserve les rabais classiques et refuse une modification de variante pendant une vente flash. Tests unitaires, SQL et parcours Chrome mobile/ordinateur ajoutés ; preuves finales dans la PR.

## Supervision Jev — l'agent n'a jamais tourné, audit du 21 septembre 2026

⚠️ Mesuré par l'API GitHub Actions : le workflow « Zabelie - Supervision Jev » comptait
**deux exécutions, toutes deux `skipped`**, zéro seconde de travail. Aucune sonde tirée,
aucun appel TypeSafe émis, aucun rapport produit depuis la fusion de #255/#256. Cause :
la **variable** `JEV_SUPERVISION_ENABLED` n'est pas posée ; la garde du workflow tombait
avant même le secret. Un run `skipped` ne s'affiche pas en rouge — la supervision paraissait
installée et ne surveillait rien.

**Le silence a été supprimé le 21 septembre** : l'activation ne garde plus le job, elle est
lue par le script, qui écrit un rapport `inactive` et **sort en échec**. Le job tourne
toujours, mais sans activation il ne tire aucune sonde et ne facture rien — l'opt-in est
intact. ⚠️ Conséquence : **tant que la variable n'est pas posée, le run horaire est rouge**
au lieu d'être sauté. C'est l'intention. Si le bruit gêne avant activation, désactiver le
workflow dans Actions ; ne pas remettre la garde dans le `if:`, ce qui ramènerait le silence.

Trois gestes porteur, **tous en zone d'arrêt** (variable, secret, dépense) — aucun n'a été
pris : (1) variable `JEV_SUPERVISION_ENABLED=true`, (2) secret `TYPESAFE_API_KEY` sur une
clé dédiée, (3) accepter ~24 appels TypeSafe/jour. GitHub → Settings → Secrets and
variables → **Actions**. Une variable Vercel ne configure pas Actions.

Également relevé, **corrigé le 21 septembre** : la sonde `access` concluait `pass` sur un 403
d'intermédiaire qui n'avait jamais atteint Zabelie — elle attestait une autorisation qu'elle
n'avait pas vue. Elle exige désormais un refus applicatif (`{ error: "…" }`) et rend `unknown`
sinon ; garde éprouvé sur ses deux mutations, suite complète 1141/1141 verte. Aucune action
porteur sur ce point. Voir [l'audit](docs/60-audit-supervision-jev-2026-09-21.md).


## Ma boutique — parcours vendeur du 21 septembre 2026

Accès « Ma boutique » pour tout compte connecté, depuis le menu et le tableau de bord, avec le lien public,
la modification du profil existant et le partage WhatsApp. Les boutiques réutilisent les
routes actuelles et des offres lisibles sur mobile ; la fiche digitale place l'achat avant
le programme détaillé. Traductions FR, HT, EN et ES. Aucun nouveau modèle de données.
Validation locale : compilation, lint, contraste, tests ciblés et quatre parcours Chrome
(boutique mobile/ordinateur, espace vendeur, ancien lien et créole). Le partage et les
paiements sont simulés dans ces parcours ; aucun achat réel n'a été effectué.


## Tarification vendeurs — proposition du 21 septembre 2026

Implémentation demandée : tarifs inspirés d'une plateforme de vente directe pour créateurs et lancement de 30 jours.
Le porteur a validé le 21 septembre (« go ») les deux tarifs et la réduction de 50 % sur
3 ventes au maximum pendant 30 jours. Fusion, déploiement et activation autorisés.
Le compteur de lancement attend un paiement réel vérifié ; le taux fixe doit reprendre
le taux de conversion opérationnel Vercel. Voir [le dossier](docs/tarification-vendeurs-lancement.md).


Actions opérationnelles côté porteur (aucune n'est du code). Les écarts de
réconciliation topup détectés par le cron doivent aussi être consignés ici.

## Refonte éditoriale — 22 septembre 2026

Branche `feat/design-editorial` : accueil adapté au catalogue vide, centré sur la marketplace sans portrait ni nom du fondateur (demande du porteur du 22 septembre 2026), page vendeur avec commission calculée avant inscription, catalogue avec filtres repliables. Textes FR/HT/EN/ES. Références de composition : 21st.dev (hero, navigation, cards), une place de marché mondiale de l'artisanat (découverte), un éditeur de boutiques en ligne (bénéfices vendeur). Pas de nouvelle dépendance ni de copie de composant externe. Aperçu local et captures vérifiés ; aucun changement de base ou de mode de paiement. À relire avant fusion et mise en ligne.

## Activation Kobara et recharges — diagnostic du 17 septembre 2026

Correctif du contrat API et des confirmations prepare sur `fix/kobara-activation`.
L'activation en production attend l'acces Vercel et les comptes fournisseurs.
Voir [le diagnostic et la procedure](docs/58-kobara-activation.md).
Les instructions plus anciennes ci-dessous ne prouvent pas que l'API actuelle
accepte le sandbox sur son hote public, ni qu'un GET de reconciliation existe.

## Fondations de sécurité — 13 septembre 2026

Les corrections et procédures sont détaillées dans [docs/57-fondations-securite.md](docs/57-fondations-securite.md). À terminer côté exploitation : serveur privé ClamAV et attestation réelle des fichiers, enrôlement MFA du titulaire sur /securite, protection Supabase des mots de passe compromis (forfait à vérifier), sauvegarde indépendante et restauration isolée, validation des paiements avec Digicel. Un fichier sans analyse valide reste bloqué ; ne pas supprimer la garde pour le publier.

## MonCash — bac à sable confirmé le 9 septembre 2026

Le porteur confirme : « Non, nous sommes encore en bac à sable ». La priorité est de terminer un paiement sandbox avec un payeur de test fonctionnel, puis d'obtenir l'activation et les identifiants de production auprès de MonCash Business. Ne pas convertir les échecs historiques en preuve de refus des clés.

Le [dossier de passage en production](docs/56-passage-moncash-production.md) fournit l'ordre des opérations, les URL du projet et les preuves attendues. Un [message à MonCash Business](docs/demande-moncash-business.md) est prêt, mais n'a pas été envoyé. Aucun changement de mode, de secret ni de compte marchand effectué.

## 💳 Rail Kobara — le code est là, le rail est ÉTEINT (2026-09-17)

Sur votre instruction directe du 2026-09-17, la passerelle **Kobara**
(NatCash + MonCash) est construite de bout en bout : migration `0106`,
adaptateur, webhook signé, réconciliateur, checkout, fiche produit en quatre
langues. Détail et mesures : `docs/03-PAIEMENTS.md` §9.1.

**Fusionner ce lot n'ajoute AUCUN moyen de paiement sur le site.** Mesuré sur
un serveur de production sans les variables : `/api/checkout` avec
`rail: "kobara"` rend **422**, et `/api/kobara/webhook` rend **404**. C'est
vous qui allumez le rail, en posant ces variables dans **Vercel → Settings →
Environment Variables** :

| Variable | Valeur | Obligatoire |
|---|---|---|
| `KOBARA_SECRET_KEY` | la clé secrète du tableau de bord Kobara (`kbr_sk_…`) | ✅ |
| `KOBARA_WEBHOOK_SECRET` | le secret du point de terminaison (`whsec_…`) | ✅ |
| `KOBARA_MODE` | `test` d'abord, `live` seulement après un aller-retour réussi | recommandé |
| `KOBARA_MONCASH` | `true` **seulement** si vous voulez aussi le bouton « MonCash via Kobara » | non |

⚠️ **Les deux premières vont ensemble.** Une clé d'API sans secret de webhook
donnerait un rail qui encaisse et ne sait pas confirmer — de l'argent pris
sans livraison. Le code refuse cette moitié : il exige les deux.

⚠️ **Et un geste côté Kobara** : déclarer l'URL de rappel
`https://zabelie.com/api/kobara/webhook`, événement `payment.succeeded`.
Sans elle, les paiements resteraient `pending` jusqu'à ce que le
réconciliateur les rattrape.

**Ce qui n'est PAS résolu, et qu'aucune ligne de code ne résout :**

1. **Statut BRH de Kobara** — la circulaire 121 impose l'autorisation *avant*
   de fournir un service de paiement électronique. Aucun numéro d'agrément
   trouvé, ni par l'agent ni par vous. La question tient en une phrase à leur
   poser : *« quel est votre numéro d'agrément FSPE auprès de la BRH ? »*
2. **Qui détient les fonds** entre l'encaissement et votre retrait, sur quel
   compte, cantonné ou non. C'est la question la plus lourde pour le dossier
   `docs/17`, et aucune page technique n'y répondra.
3. **Aucun octet n'a jamais circulé** entre ce dépôt et `api.kobara.app`. Le
   format de signature et les noms de champs sont transcrits de leur
   documentation. **Faites un paiement en bac à sable avant d'encaisser une
   gourde réelle** — c'est le seul geste qui transforme « documenté » en
   « testé ».

---

## ⏰ Deux échéances d'écriture sont passées sans que personne ne revienne

`docs/42` §3.1 fixait deux dates. Elles sont dépassées au 2026-09-17, et le
fichier ne l'a pas dit — exactement ce que son propre avertissement annonçait :
« une date écrite dans un markdown n'est pas un mécanisme ».

| Échéance | Date | État |
|---|---|---|
| Silence de **Digicel MFS** et de **HDIT / Cabinet Volmar** après 3 semaines | 2026-09-11 | ⬜ **non consigné — 6 jours de retard** |
| Silence sur la **question 7** (montant minimal `CreatePayment`) | 2026-09-12 | ⬜ **non consigné — 5 jours de retard** |

Ce n'est pas une date d'abandon, c'est une date d'écriture : « le cabinet n'a
pas répondu en trois semaines » est un fait qui oriente la suite, et il vaut
d'être écrit comme une réponse. Il commande directement la condition 2 de la
fiche Kobara ci-dessus.

---

## ⚙️ À poser : la variable `ZABELIE_URL` (une minute)

Depuis le 2026-09-07, un workflow vérifie après **chaque fusion dans `main`**
que le site déployé répond : il appelle `/api/readyz`, qui sonde le chemin des
acheteurs (client anon → PostgREST → RLS) et rend 503 si la base ne suit pas.

Cette sonde existait depuis `docs/30` et **personne ne l'appelait**.

**Ce qu'il vous reste à faire** : GitHub → *Settings* → *Secrets and variables*
→ *Actions* → onglet **Variables** (pas *Secrets* : l'adresse publique du site
n'a rien à cacher) → `ZABELIE_URL` = `https://zabelie.com`.

⚠️ **Tant qu'elle manque, le workflow ROUGIT** — et c'est voulu. Un contrôle
qui saute faute de configuration et paraît vert est pire que pas de contrôle :
il rassure. Vous verrez donc une croix rouge sur `main` jusqu'à ce que la
variable soit posée.

---

## 📋 État de la production au 2026-09-06 — `docs/49`

Relevé en lecture seule, consigné dans
`docs/49-ETAT-PRODUCTION-2026-09-06.md`. ⚠️ **Aucune page du site n'a pu être
ouverte** (proxy, scraper hors clé, hôte Supabase bloqué) : il décrit la base,
pas le rendu.

Quatre actions, dans l'ordre :

| # | Action | Pourquoi maintenant |
|---|---|---|
| 1 | **Identifiants MonCash de production** — puis `/api/admin/moncash-verify` | 14 tentatives, 14 échecs, 0 référence opérateur. Rien d'autre ne compte. |
| 2 | ✅ **Fait par `0100`** — les **trois** fiches publiées archivées | Le porteur : « c'est un compte de test ». Les trois appartiennent au compte d'essai Bebeto : Zabelie n'a **aucun vendeur réel**. Ce n'était pas « deux essais et une offre » |
| 3 | **Clore le litige du 22 août** + poser `RESEND_API_KEY` | `action_required` depuis 15 jours, escrow gelé, personne n'est prévenu |
| 4 | **Trancher sur les rayons vides** — refermer ou remplir | 72 rayons actifs sur 73 n'ont aucun produit |

Deux réglages Supabase, hors code : **activer la protection des mots de passe
compromis** (Auth, désactivée aujourd'hui) et **examiner la garde de
`seller_is_active`**, seule des quatre `SECURITY DEFINER` ouvertes à `anon` dont
la garde n'a pas été vérifiée.

---

## ✅ `0101` — APPLIQUÉE le 2026-09-07 à 12:52:53Z — la cause est fermée

**Signal** : « Fais le point 2 » puis « Fusionne applique » (porteur,
2026-09-07), sous l'autorisation permanente du 2026-08-17. **Ordre tenu** :
CI verte (7/7) → fusion de
[#227](https://github.com/eliezerphilippe0-spec/Zabelie-Digi/pull/227) dans
`main` (`1a63df0`) → application via MCP du fichier de `main`. Journal Supabase
version `20260907125253`. **Empreinte croisée (méthode 0086)** : SHA-256 brut du
fichier sans saut de ligne final = `statements[1]` reçu =
`dd164cead50a828ea866b2d4d4d5c0f67aacf241e5b63906bf26706693ae0688`.
Canonique `15abef86…ea6023`.

**Mesuré après** :

| Sonde | Résultat |
|---|---|
| `profiles.is_test` | présente |
| Comptes d'essai marqués | **2** — Bebeto, Ruby |
| Comptes ordinaires | 2 (les deux « Eliezer », intacts) |
| `is_test` accordée à `anon`/`authenticated` | **0** — déclarée privée |
| Registre / fichiers | **100 / 101** (la convention) |
| Ligne de registre de `0100` | `appliquee` |

La policy publique porte bien ses **trois** termes :

```
((status = 'published') AND seller_is_active(seller_id)
   AND (NOT zabelie_vendeur_essai(seller_id)))
```

### Marquer ou démarquer un compte

```sql
update profiles set is_test = true  where id = '<uuid>';  -- disparaît du public
update profiles set is_test = false where id = '<uuid>';  -- revient aussitôt
select id, display_name from profiles where is_test;      -- qui est marqué
```

Aucune fiche n'est modifiée dans un sens ni dans l'autre : la marque vit sur le
compte, `products` n'est pas touchée. Un compte marqué **publie, achète et
remet normalement** — il n'apparaît simplement nulle part publiquement.

⚠️ **Vos deux comptes « Eliezer » ne sont PAS marqués** — lequel est votre
compte de connexion n'a jamais été tranché, et marquer le mauvais rendrait vos
futures fiches invisibles *sans qu'aucune erreur ne le dise*.

✅ **L'interrupteur est dans `/admin`**, section « Comptes d'essai » — tous les
rôles, pas seulement les vendeurs (le compte acheteur d'essai a le rôle
`buyer` : une liste filtrée sur `creator` ne l'aurait jamais montré). La
confirmation dit combien de fiches publiées vont disparaître ou réapparaître,
et chaque bascule est écrite au **journal d'audit append-only**. Le SQL
ci-dessus reste valable — il n'est simplement plus le seul chemin.

---

## ✅ `0100` — APPLIQUÉE le 2026-09-06 à 19:42:20Z — la vitrine est nette

**Signal** : « tu peux éliminer tous les faux comptes, je voulais juste tester »
puis « Fusionne et applique » (porteur, 2026-09-06), sous l'autorisation
permanente du 2026-08-17. **Ordre tenu** : CI verte → fusion de
[#225](https://github.com/eliezerphilippe0-spec/Zabelie-Digi/pull/225) dans
`main` (`7d2db72`) → application via MCP du fichier de `main`. Journal Supabase
version `20260906194220`. **Empreinte croisée (méthode 0086)** : SHA-256 brut du
fichier sans saut de ligne final = `statements[1]` reçu =
`52a71ba0f9002436417cc00eae95ce5f52b8ef93ed0e7dac101fdc866e749938`.
Canonique `9a19111a…f3bb54`.

**Mesuré, avant → après** — et le rayon d'action est la moitié de la preuve :

| | Avant | Après |
|---|---|---|
| Fiches publiées | 3 | **0** |
| Fiches archivées | 0 | **3** |
| Commandes | 15 | **15** |
| Paiements | 15 | **15** |
| Écritures de grand livre | 1 | **1** |
| Profils | 4 | **4** |

Invariant `0033` après : `Σ(écritures) = 0` et `soldes = 0` → **écart 0**.
Registre : **99 lignes pour 100 fichiers** (la convention), ligne de `0099`
inscrite `appliquee` / `journal_supabase`.

⚠️ **Ce qui n'a PAS été fait, et pourquoi** — le porteur avait autorisé la
suppression des comptes. Deux verrous délibérés s'y opposent :
`orders.buyer_id`/`product_id` en `RESTRICT`, et surtout
`zabelie_wallet_ledger_immutable` (`BEFORE DELETE OR UPDATE`, lève sans
condition) qui, par la chaîne `profil → portefeuille → grand livre`, fait
échouer toute suppression du compte d'essai. **La plateforme refuse d'effacer
son propre livre de comptes.** Ce garde ne se contourne pas.

L'historique de paiement est **conservé à dessein** : les 14 échecs MonCash
sont la seule matière de diagnostic sur un rail qui n'a jamais fonctionné.

⚠️ **Retour arrière** : `update products set status = 'published' where id in
(…)`, ou depuis `/admin` — les trois statuts y sont acceptés.

⛔ **La cause n'est pas traitée** : rien ne sépare les données d'essai des
données publiques. Un compte de test publie directement dans le catalogue en
ligne. Chantier proposé, non engagé.

---

## ✅ `0099` — APPLIQUÉE le 2026-09-06 à 18:26:37Z

**Signal** : « Applique 0099 », porteur, 2026-09-06 — sous l'autorisation
permanente du 2026-08-17. **Ordre tenu** : CI verte (build · e2e · sql-tests,
deux passages) → fusion de
[#220](https://github.com/eliezerphilippe0-spec/Zabelie-Digi/pull/220) dans
`main` (`049eb13`) → application via MCP du fichier de `main`. Journal Supabase
version `20260906182637`.

**Empreinte croisée (méthode 0086)** : SHA-256 **brut** du fichier de `main`
sans saut de ligne final = `statements[1]` reçu par Supabase =
`192719182edc814c635f5f1d902d2a179acf433e721e5d2f6394899d50837198`.
Identiques. Le contrôle valait ici plus que d'habitude : la migration fait
383 lignes, dont 164 recopiées mécaniquement depuis `0085`, et une
transcription de mémoire aurait échoué **en silence**. Canonique
`b4390a55…7881d`.

**Mesuré après** : table posée, **RLS active**, **2 policies**,
**0 droit d'écriture** restant pour `anon`/`authenticated`,
`zabelie_est_rechaj` présente et **surveillée par la sonde de présence**,
table vide (aucune recharge vendue), **98 lignes de registre pour 99 fichiers**
— l'écart d'une ligne est la convention, celle de `0099` viendra avec `0100` —
et la ligne de `0098` inscrite `appliquee` / `journal_supabase`.

⚠️ **Retour arrière** : `drop table zabelie_rechaj_cible;` — sans risque tant
que la table est vide. Il faudrait aussi retirer l'entrée de la sonde, sinon
`/api/admin/coherence` signalerait un objet manquant, ce qui est **exactement
le comportement voulu** : la fonction ne doit pas disparaître sans qu'on le
voie.

---

## ✅ `0098` — APPLIQUÉE le 2026-09-06 à 17:47:06Z

**Signal** : « rajoute la section, en cas d'interdit je vais l'enlever »
(porteur, 2026-09-05), sous l'autorisation permanente du 2026-08-17.
**Ordre tenu** : CI verte (build · e2e · sql-tests, deux passages) → fusion de
[#217](https://github.com/eliezerphilippe0-spec/Zabelie-Digi/pull/217) dans
`main` **par le porteur lui-même** (`dfecad9`, 2026-09-05 20:28:34Z) →
application via MCP du fichier de `main`. Journal Supabase version
`20260906174706`. **Empreinte croisée (méthode 0086)** : SHA-256 brut du
fichier sans saut de ligne final = `statements[1]` reçu par Supabase =
`58a87abf8e48f0a29f737938d73088f7b20d15919eb89ebf189dd47a74803e62`.
Identiques — ce n'est pas le fichier haché deux fois, c'est le fichier confronté
à ce qui a tourné. Canonique `595fba04…c9b1d7`.

**Mesuré après** : `products.category_id` présente, clé étrangère vers
`zabelie_categories` présente, index `products_category_id_idx` posé,
**3/3 rayons de recharge actifs**, 1 physique sur 1 avec son sous-rayon
recopié, **97 lignes de registre pour 98 fichiers** — l'écart d'exactement une
ligne est la convention (celle de `0098` sera portée par `0099`), et la ligne
de `0097` est inscrite `appliquee` / `journal_supabase`.

⚠️ **Retour arrière, si l'avis juridique dit non** — trois `update`, aucune
migration :

```sql
update zabelie_categories set active = false
 where slug in ('rechaj-telefon', 'rechaj-digicel', 'rechaj-natcom');
```

La colonne `products.category_id` reste, elle : elle ne sert pas la recharge,
elle sert **tout** produit, et c'est ce qui manquait depuis `0057`.

---

## ✅ `0097` — APPLIQUÉE le 2026-09-05 à 19:56:05Z

**Signal** : « rajoute la section » du porteur (2026-09-05), sous l'autorisation
permanente du 2026-08-17. **Ordre tenu** : CI verte → fusion de #216 dans
`main` (`49e0f5d`) → application via MCP du fichier de `main`. Journal Supabase
version `20260905195605`. **Empreinte croisée (méthode 0086)** : SHA-256 brut du
fichier sans saut de ligne final = `statements[1]` = `e027cfcc…d92166`.
Canonique `1a557024…cb64b5`. **Mesuré après** : 584 rayons, 2 enfants sous
`rechaj-telefon`, **0 actif**, parent fermé, ligne de registre de `0096`
inscrite. La ligne de registre de `0097` est portée par `0098`.

---

## ✅ ~~Appliquer `0096`~~ — **APPLIQUÉE le 2026-09-05 à 11:50:06Z**

**Signal** : « Applique 0096 », porteur, dans la session du 2026-09-05.
**Ordre tenu** : CI verte (build · e2e · sql-tests) → fusion de
[#206](https://github.com/eliezerphilippe0-spec/Zabelie-Digi/pull/206) dans
`main` (`724c2e8`) → application via MCP du fichier de `main`, identique au
local. **Empreinte croisée (méthode 0086)** : SHA-256 brut du fichier sans saut
de ligne final = `statements[1]` du journal Supabase (version
`20260905115006`) = `75a336f9…ccdadf`. Empreinte canonique
`f5f91c9e…ef4bb6`. **Mesuré après** : 582 lignes (589 − 7), 70 actives,
0 doublon `(parent, label_fr)`, 7 jumelles actives intactes, index
`zabelie_categories_parent_label_fr_key` unique `NULLS NOT DISTINCT` présent,
`rechaj-telefon` toujours là et inactif, lignes de registre `0094` et `0095`
`appliquee / journal_supabase`. **Reste** : la ligne de registre de `0096`
elle-même, à inscrire par la migration suivante (le connecteur SQL est en
lecture seule — un `insert` direct a été refusé, `25006`, ce qui est la bonne
réponse).

<details><summary>Ce qui avait été proposé</summary>

Mesuré en production le 2026-09-05, en lecture seule, à la question « toutes
les catégories et sous-catégories sont ok ? ». Structure saine (589 lignes, 0
orphelin, 0 incohérence de niveau, KR/FR/EN partout), **mais sept
sous-catégories existent deux fois sous le même parent** : une ligne active
de la vague 1 (0035, 0057) et une ligne dormante semée par `0077` sous un
autre slug — `luil-mote` à côté de `luil-motè`, `frenaj-moto` à côté de
`fren-moto`, `foto-videyo` à côté de `foto-ak-videyo`, `filtrasyon`,
`marketing-rezo-sosyal`, `pwoteksyon-sole`, `sewom`. Invisible aujourd'hui
(rien ne lit un nœud inactif) ; **le jour où une branche s'ouvre pour la
vague 2, l'acheteur voit deux fois « Huile moteur »**, avec deux comptes.

`0096_taxonomie_doublons_registre_0094_0095.sql` : retire les sept lignes
dormantes (nommées ET revérifiées : niveau 3, inactives, sans enfant, sans
produit, avec une jumelle active — compte final exigé à 7), pose un index
unique `(parent_id, label_fr) nulls not distinct` pour qu'un prochain seed qui
double échoue bruyamment, et inscrit au registre les lignes de `0094` et
`0095` (appliquées le 2026-09-03, jamais inscrites), et **ferme le rayon
« Recharge téléphone »** (`rechaj-telefon`, niveau 2, actif depuis 0035 alors
que V-17 a fermé la recharge first-party ; sans enfant ni produit ;
`active = false`, rien de supprimé — demandé par le porteur le 2026-09-05,
« arranger les »). Éprouvée : harnais SQL
complet vert, trois mutations rouges (liste amputée → « 6 retirées » ;
`delete` inatteignable → « 0 retirées » ; index rendu non unique → post-
condition), l'index refuse un doublon de niveau 3 ET de niveau 1, accepte un
libellé neuf. Le croisement des libellés vit dans `tests/taxonomie-seed.test.ts`.

⚠️ **C'est une suppression de lignes en base** — des lignes de seed sans
produit rattaché, pas des soldes ni des commandes, mais une suppression.
Elle s'applique sur « applique 0096 » du porteur, puis la ligne de registre
de `0096` s'inscrit par la migration suivante, comme d'habitude. Retour
arrière : les sept tuples sont dans `0077`, rejouables un par un.

</details>

---

## 🔴 MonCash — savoir POURQUOI il échoue, en un appel

Mesuré en production le 2026-09-05 : **quinze paiements, sept `failed`, sept
`pending`, et aucune référence opérateur**. Le rail n'a jamais abouti une
seule fois depuis l'ouverture. Jusqu'ici personne ne savait pourquoi :
l'acheteur voyait « Création de la commande impossible », vous voyiez un 502,
et la cause restait invisible.

**Geste — appeler `/api/admin/moncash-verify`** (réservé au rôle admin). Un
seul appel, un verdict, et il interroge **MonCash**, pas seulement
l'environnement. Il ne crée aucun paiement : il s'arrête au jeton
`client_credentials`, qui est une lecture.

| verdict | ce que ça veut dire, et le geste |
| --- | --- |
| `absente` | `MONCASH_CLIENT_ID` / `SECRET` pas posés dans Vercel |
| `mode_ambigu` | `MONCASH_MODE` ne vaut ni `sandbox` ni `production` — rien ne peut partir |
| `injoignable` | MonCash n'a pas répondu. ⚠️ Ne dit **rien** des identifiants — réessayer avant de conclure |
| `identifiants_refuses` | MonCash a dit non. ⚠️ La cause la plus fréquente n'est **pas** une clé fausse mais une clé du **mauvais portail** : bac à sable et production ont des identifiants distincts |
| `bac_a_sable` | Les clés passent, mais en mode sandbox : **aucune gourde réelle ne circulera** |
| `ok` | Jeton obtenu en production. Le rail peut encaisser |

⚠️ **Le verdict attendu aujourd'hui est `identifiants_refuses` ou
`bac_a_sable`** — c'est ce que disent les quinze paiements sans référence
opérateur. L'appel vous dira lequel des deux, et donc lequel des deux gestes
faire : obtenir les identifiants du portail de production, ou basculer
`MONCASH_MODE`.

La sonde ne rend jamais le client secret ni le jeton obtenu
(`tests/moncash-verify.test.ts` MV6 l'assure sur le JSON sérialisé).

---

## 🟡 Vérifier `NEXT_PUBLIC_SITE_URL` en production — une minute

Issu de l'audit SEO du 2026-08-28 (`docs/47` §2.3).

Depuis `fd14175`, **une seule fonction** décide de l'origine du site :
`siteUrl()` (`lib/site-url.ts`). Elle prend `NEXT_PUBLIC_SITE_URL`, puis l'URL
injectée par Vercel, puis `localhost`.

⚠️ **Si la variable n'est pas posée, le repli est l'URL du DÉPLOIEMENT**
(`zabelie-xxxx.vercel.app`), pas le domaine public. Ce qui en dépend :
les canoniques (`metadataBase`), le sitemap, `robots.txt`, les liens des
e-mails transactionnels, le lien de partage de facture, et les URLs de retour
Stripe.

⚠️ **Et `robots.txt` est PRÉRENDU STATIQUEMENT** (`○` au build) : sa valeur est
figée au moment du build, pas à la requête. Une variable posée après coup ne
prend effet qu'au **redéploiement**.

**Geste** — Vercel → Settings → Environment Variables, vérifier que
`NEXT_PUBLIC_SITE_URL` vaut le domaine public **sans barre finale**, sur
l'environnement Production. Puis redéployer si elle a été ajoutée.

**Second geste, indépendant** — vérifier qu'une redirection **301 `www` → apex**
(ou l'inverse, mais **une seule** version canonique) existe au niveau du
domaine. Aucune redirection d'hôte n'existe dans le code : `proxy.ts` rafraîchit
la session et pose le cookie d'affiliation, rien de plus.

---

## 🟡 Connexion tierce (V-19) — activer Google, puis les autres — 15 minutes par fournisseur

Décision porteur du 2026-09-03 (`docs/02` V-19). Le code est déployé et
**n'affiche rien tant que ce runbook n'est pas fait** : c'est voulu. Un bouton
vers un fournisseur non activé chez Supabase mène à une page d'erreur brute
hors de l'interface, sans retour possible (`lib/auth-providers.ts`).

**Ordre : le fournisseur d'abord, Supabase ensuite, Vercel en dernier.**
Inverser les deux derniers montre le bouton avant qu'il ne marche.

1. **Chez le fournisseur**, créer une application OAuth et relever son
   client ID et son client secret. L'URL de rappel à déclarer chez lui est
   TOUJOURS celle de Supabase, pas celle du site :
   `https://ddditxykopuxxqzgkqwy.supabase.co/auth/v1/callback`.
   - Google : console.cloud.google.com → APIs & Services → Credentials →
     OAuth client ID (type « Web application »). Écran de consentement à
     publier, sinon seuls les comptes de test passent.
   - Microsoft : entra.microsoft.com → App registrations → New registration,
     comptes « personnels + organisations » si on veut les Outlook/Hotmail.
     Le secret se crée sous Certificates & secrets et **expire** (24 mois au
     plus) : noter la date.
   - Facebook : developers.facebook.com → app → Facebook Login → Valid OAuth
     Redirect URIs. L'app doit passer en mode « Live » pour le public.
   - Apple : exige un compte développeur payant et un Services ID ; à ne
     faire que si la diaspora iPhone le demande.
2. **Dans Supabase** → Authentication → Providers → le fournisseur : coller
   client ID et secret, activer. ⚠️ Le secret vit LÀ et nulle part ailleurs
   (`docs/11` §2). Puis Authentication → URL Configuration : `Site URL` =
   `https://zabelie.com` et, dans Redirect URLs, `https://zabelie.com/auth/callback`
   (ajouter la même ligne pour `www.` si le domaine le sert). Sans cette
   liste blanche, Supabase renvoie sur le Site URL et ignore `next`.
3. **Dans Vercel** → Environment Variables, Production **et** Preview :
   `NEXT_PUBLIC_AUTH_PROVIDERS` = la liste, par exemple `google` puis
   `google,microsoft`. Retaper, ne pas coller (docs/38 §4). **Redéployer.**
4. **Vérifier** sur `/connexion` : le bouton apparaît, mène chez le
   fournisseur, revient connecté sur la page d'où on est parti. Puis dans
   Supabase → Authentication → Users : le compte porte le fournisseur, et
   dans `profiles` son `display_name` est le vrai nom, pas la partie locale
   de l'e-mail (`0095`). Un refus chez le fournisseur revient sur
   `/connexion?erreur=fournisseur` avec un message, pas sur une page blanche.

Ce qui reste hors code : **quels fournisseurs**. Google d'abord (tout Android
en a un). Facebook ensuite, réseau dominant en Haïti. Microsoft et Apple
servent surtout la diaspora.

---

## 🟡 Vérifier `RESEND_API_KEY` en production — une minute

Issu de l'inventaire d'API du 2026-08-22 (`docs/44` §3.3).

Toutes les notifications transactionnelles — « vous avez acheté », « vous avez
vendu », relances de remise — passent par une porte unique :

```ts
export function isEmailEnabled(): boolean { return Boolean(process.env.RESEND_API_KEY); }
```

⚠️ **Si la variable n'est pas posée dans Vercel, la file `zabelie_outbox` se
draine dans le VIDE.** Le cron `/api/fulfillment/sweep` rendrait
`outbox_envoyes: 0` — et zéro se lit comme « rien à signaler », pas comme
« rien n'est jamais parti ». C'est exactement le défaut d'observabilité que
`CLAUDE.md` décrit : « aucun cas » et « aucun cas possible » ne se distinguent
pas d'eux-mêmes.

**Geste — appeler `/api/admin/email-verify`** (réservé au rôle admin). Un seul
appel, un verdict, et il interroge RESEND, pas seulement l'environnement :

```json
{ "verdict": "repli_bac_a_sable", "clePresente": true, "statutFournisseur": 200,
  "expediteur": "Zabelie <onboarding@resend.dev>", "expediteurConfigure": false,
  "domainesVerifies": ["…"], "explication": "…" }
```

| verdict | ce que ça veut dire |
| --- | --- |
| `absente` | `RESEND_API_KEY` n'est pas posée |
| `cle_refusee` | clé présente, **refusée** par Resend — révoquée, tronquée, ou d'un autre compte |
| `injoignable` | Resend n'a pas répondu ; ne dit **rien** sur la clé |
| `repli_bac_a_sable` | clé valide, mais `EMAIL_FROM` absente ⚠️ **voir ci-dessous** |
| `domaine_non_verifie` | clé valide, `EMAIL_FROM` posée sur un domaine non vérifié chez Resend |
| `ok` | clé valide, expéditeur sur un domaine vérifié |

### ⚠️ La découverte du 2026-08-22 : `EMAIL_FROM` n'est pas optionnelle

La sonde précédente (`integrations.email.configure`, ajoutée le matin même)
répondait à une AUTRE question que celle posée. Elle disait « une clé est-elle
posée ». Elle est vraie dans **trois** situations où pas un e-mail ne part :

1. clé présente mais **révoquée** → Resend répond 401 ;
2. **`EMAIL_FROM` absente** → l'expéditeur retombe sur `onboarding@resend.dev`,
   qui est le **bac à sable** de Resend : il ne livre qu'à l'adresse du
   titulaire du compte. Aucun acheteur, aucun vendeur ne reçoit rien ;
3. `EMAIL_FROM` posée sur un domaine dont les DNS ne sont pas vérifiés → refus.

**Le cas 2 est l'état par défaut du dépôt** : `EMAIL_FROM` n'est posée nulle
part, et `lib/zabelie-email.ts` retombe sur le bac à sable. Poser
`RESEND_API_KEY` **seule** ne débloque donc rien — c'est ce que la ligne du
tableau ci-dessous laissait croire depuis le 2026-08-09, avec `EMAIL_FROM`
entre parenthèses comme un accessoire.

Et rien n'aurait signalé l'erreur : jusqu'à aujourd'hui, `sendEmail` rendait
`res.ok` **sans un mot**, et deux de ses trois appelants jettent ce booléen. Un
refus du fournisseur était indiscernable d'un envoi réussi, à tous les étages.
`sendEmail` journalise désormais code HTTP, expéditeur, destinataire masqué et
motif du fournisseur.

**Correctif, les DEUX variables** : Vercel → Settings → Environment Variables,
en **Production** — `RESEND_API_KEY`, **et** `EMAIL_FROM` sur un domaine dont
les DNS sont vérifiés chez Resend (`bonjou@zabelie.com` par exemple, après
avoir ajouté le domaine côté Resend et posé les enregistrements DNS).

⚠️ Ce que même `ok` NE prouve PAS : qu'un e-mail soit **reçu**. Seul un envoi
réel le dirait. La preuve d'envoi reste le journal du cron
`/api/fulfillment/sweep` : plusieurs jours à `outbox_envoyes: 0` alors qu'une
vente a eu lieu est le signal.

Resend est le fournisseur **validé** (`docs/11`, `docs/API_KEYS_REGISTRY.md` —
Brevo écarté comme doublon). Il n'y a rien à décider, seulement à vérifier.

---

## 🧰 PIÈGE D'ENVIRONNEMENT — `api.github.com` rend 403, et son erreur compte pour zéro

> ⚠️ **Ce n'est PAS une action du porteur.** C'est une note d'outillage pour
> le prochain agent, inscrite ici sur demande du porteur le 2026-08-25 parce
> que ce fichier est relu à l'ouverture de chaque chantier.

**Mesuré**, pas supposé :

```
curl https://api.github.com/repos/.../check-runs   →  HTTP 403
{"message":"GitHub access is not enabled for this session.
            An org admin must connect the Claude GitHub App for this organization."}
```

L'API GitHub n'est joignable **que par les outils MCP** (`mcp__github__*`).
Toute sonde `curl` vers `api.github.com` échoue — y compris depuis un
`Monitor` en arrière-plan.

### Pourquoi ça mérite une entrée, et pas seulement une note

**Le 403 ne s'est pas présenté comme un échec.** Une sonde de CI comptait les
vérifications *non terminées* et concluait « verte » à zéro :

```bash
pend=$(printf '%s' "$s" | grep -o '"status":"[a-z_]*"' | grep -cv '"status":"completed"')
if [ "$pend" = "0" ]; then echo "CI-VERTE"; fi     # ⛔ FAUX
```

Le corps d'erreur ne contient **aucun champ `status`**. `pend` valait donc
zéro — et zéro s'est lu « rien en attente », alors qu'il fallait lire « je
n'ai reçu aucune donnée ». La sonde a annoncé une CI verte pendant que deux
vérifications tournaient encore. **Le mensonge ressemblait exactement à une
réussite.**

C'est la règle de `CLAUDE.md` appliquée à l'outillage de l'agent lui-même :
*« aucun cas » et « aucun cas possible » ne se distinguent pas d'eux-mêmes* —
un compteur à zéro doit pouvoir être opposé à une preuve que le chemin est
praticable. Cette sonde-là n'avait **aucune assertion positive** : elle ne
vérifiait jamais qu'elle avait bien reçu des vérifications à compter.

### La règle qui en découle

* **L'état d'une CI se lit par `mcp__github__pull_request_read`**, jamais par
  `curl`. Et une fusion se décide sur `status: "completed"` **et**
  `conclusion: "success"` pour **toutes** les entrées, pas sur une absence.
* **Toute sonde qui conclut d'un compteur à zéro doit d'abord assurer qu'elle
  a reçu des DONNÉES** — un `total_count` présent et non nul, un champ témoin,
  n'importe quelle assertion positive. Sans elle, une panne de transport se
  lit comme un succès.
* En arrière-plan, préférer une **minuterie** — qui ne prétend rien savoir —
  à une sonde qui pourrait mentir, puis vérifier avec l'outil.

*(Autres domaines `EGRESS_BLOCKED` mesurés le 2026-08-24/25, pour éviter de
les retester : `zabelie.com`, `kobara.app`, `brh.ht`, `hditcabinetvolmar.com`,
`mvinht.com`, `tchotchom.com`, `shop509.com`, `koremart.com`, `noula.com`.
`noula.ht` échoue en amont, sur le DNS — `ENOTFOUND`, ce qui n'est pas la même
panne et ne se lit pas pareil.)*

---

## 🔵 Le 500 au corps VIDE — une classe de 35 routes, gravité mesurée

Trouvé le 2026-08-22 par `scripts/zabelie-verifier-deploiement.mjs`, pas par
une relecture.

`createClient()` LÈVE quand les variables Supabase manquent. Dans **35 routes**
d'`app/api`, cet appel est hors de tout `try` — la requête rend alors un **500
au corps vide**, qui échappe au contrat que toutes les autres erreurs de la
même route respectent.

⚠️ **GRAVITÉ RÉELLE : faible en production, et c'est pourquoi les 35 ne sont
PAS réécrites.** Ce chemin ne se déclenche que si l'environnement est mal
configuré — ce qui n'arrive pas là où le site répond. Réécrire 35 fichiers sur
une panne qui n'a jamais eu lieu ajouterait 35 diffs pour zéro défaut mesuré.

Deux routes SONT corrigées, parce qu'elles sont neuves et que la sonde les
désignait : `app/api/v1/[endpoint]` et `app/api/messages`.

⚠️ **La leçon dépasse le correctif.** L'instance avait été réparée dans la
route v1 deux heures avant que la classe n'apparaisse, sans être generalisee —
le reflexe est de reparer ce qu'on voit. Ce qui a fait apparaitre la classe
n'est pas une relecture : c'est d'avoir PARCOURU le chemin avec un instrument.

**A rouvrir si** : un incident de production montre un 500 sans corps, ou si un
environnement de preproduction devient un usage regulier.

---

## 🔴 PV — écriture en production du 2026-08-15 (dépublication)

**Signal porteur** : « Sur la dépublication : oui, sans hésiter. »

```sql
update products set status = 'draft'
 where slug = 'cours-du-creole-dt0ps' and kind = 'fichier'
   and not exists (select 1 from product_assets a where a.product_id = products.id);
-- 1 ligne. Sonde après : fichiers_publiés_sans_livrable = 0.
```

Ce produit était **en vente à 1 200 HTG depuis le 2026-08-11 sans aucun
livrable**. Un acheteur aurait payé et reçu un 404. Aucune commande payée
n'existe à ce jour (1 en attente, 4 annulées, **zéro payée depuis l'origine**),
donc personne n'a été lésé — l'exposition, elle, était ouverte depuis quatre
jours.

⚠️ **Ce n'était pas un trou dans le code.** La porte de
`/api/admin/product-status` refuse bien de publier un fichier à zéro livrable,
et elle a été posée le 2026-08-11 en réponse à ce cas précis. **La ligne déjà
passée n'a jamais été rattrapée.** Poser un filet ne répare pas ce qui est
tombé avant lui — et rien, dans le dépôt, ne croisait l'état de la production
avec les gardes qu'on venait d'y ajouter.

### Le défaut structurel trouvé en cherchant la cause

`/api/products/asset` annonçait **50 Mo** tout en recevant le fichier en
`multipart` — c'est-à-dire à travers la fonction serverless, que
`docs/35` §V1-B déclare explicitement incapable de les porter. La galerie
vidéo avait été construite en deux temps (lien signé + téléversement direct)
pour cette raison exacte ; **le chemin du livrable n'a jamais reçu la même
conclusion.**

Le pire n'est pas l'échec, c'est sa forme : au-delà de la limite, la requête
est refusée **avant** que la fonction s'exécute. Aucun garde ne tourne, rien
ne journalise, le vendeur voit un échec sans cause. C'est « l'absence de
signal » dans sa version la plus coûteuse — trois créations du même produit en
vingt et une secondes le 2026-08-11 à 01:46, puis l'abandon, et pas une ligne
pour le dire.

Corrigé : protocole en deux temps, taille lue **au stockage** (jamais annoncée
par le client), objet retiré si hors contrat. Le chemin dépend désormais d'un
UUID et non du nom du fichier — BL-138 (C-12) disparaît au passage.

⚠️ **Ce que ça ne prouve pas** : que le chemin fonctionne. Les octets ne
transitent plus par la fonction — c'est une propriété du code, vérifiée par
mutation. **Un vrai PDF déposé depuis un vrai téléphone reste à faire**, et
c'est la seule preuve qui compte. `product-files` porte toujours **zéro
objet** ; le catalogue n'a **aucun** produit `fichier` livrable.

### Ce qui n'est PAS fait, et ne peut pas l'être d'ici

La re-livraison de « cours du créole » demande **le fichier du vendeur**.
Attacher un PDF de substitution et republier mettrait en vente un livrable
inventé — le défaut qu'on vient de fermer, retourné. Le vendeur doit redéposer
lui-même ; le produit l'attend en brouillon.

## ⏳ Registre des décisions en attente — `docs/25` §4.1

> **Relu à l'ouverture de chaque chantier, avant de choisir quoi construire.**
> La troisième colonne est la seule qui compte : une décision qui bloque six
> branches et une qui bloque un libellé n'ont pas le même poids, et sans la
> trace rien ne les distingue. Ce tableau est un **index** — le détail de
> chaque ligne est plus bas dans ce fichier, et c'est lui qui fait foi.
>
> Ne figure ici que ce qui attend une DÉCISION. La panne d'inscription
> ci-dessous n'en est pas une : c'est un défaut, et il passe devant.
>
> ⚠️ **CE QUI RESTE À APPLIQUER NE SE LIT PLUS DANS CE TABLEAU — ça s'interroge.**
> Mesuré le **2026-08-21**, une ligne pour chacun des **86 fichiers** :
>
> ```sql
> select filename, statut, preuve from zabelie_schema_migrations
>  where statut <> 'appliquee' order by filename;
> ```
>
> Réponse ce jour-là, et c'est **tout** : `0031` `abandonnee` (fidélité,
> volontairement sautée) · ~~`0051` `redigee`~~ **appliquée le 2026-08-21** ·
> `0056` `redigee`. **Deux lignes**, dont une gelée exprès.
>
> Quatre entrées de ce tableau demandaient d'appliquer une migration **déjà
> appliquée** — `0052`, `0053`, `0054`, `0083`. L'une d'elles portait « vérifié
> en base le 2026-08-09 », ce qui était vrai ce jour-là et faux les douze
> suivants. Un registre qui vieillit sans se contredire devient une consigne
> de refaire ce qui est fait. Corrigées ci-dessous ; la requête reste la source.
>
> ⚠️ **ET IL EN RESTAIT SIX, D'UNE FORME PLUS RETORSE — corrigées le
> 2026-08-21.** `0073`, `0075`, `0076`, `0077`, `0078` et `0079` ne
> *manquaient* pas l'information : leur troisième colonne portait déjà
> « ✅ APPLIQUÉE », avec la date, le journal et le `sha256`. **C'est leur
> PREMIÈRE colonne qui disait encore « Appliquer … rédigée, non appliquée ».**
>
> La ligne se contredisait donc elle-même — et la contradiction se tranchait
> toujours du mauvais côté, parce qu'un index se **survole** : on lit le titre,
> pas le troisième paragraphe d'une cellule de mille caractères. Le défaut
> n'était pas l'absence de preuve, c'était son **enfouissement sous un titre
> qui la démentait**.
>
> Règle qui en découle : **le titre d'une ligne porte l'état, le corps porte le
> détail.** Un titre qui commence par un verbe d'action décrit un geste À FAIRE ;
> dès que le geste est fait, c'est le TITRE qui change, pas seulement le corps.
>
> `0079` est le cas qui montre pourquoi une coche n'aurait pas suffi : la
> migration est appliquée, mais la ligne a toujours sa place ici — il reste à
> **armer** `requis_pour_retrait` et à **trancher la durée de rétention** des
> pièces d'identité. Son titre nomme désormais ces deux décisions au lieu d'un
> geste accompli.
>
> Vérification faite dans les deux sens, jamais sur le registre seul : `0077` et
> `0078` **ne créent aucun objet** — ce sont des migrations de DONNÉES, et
> `to_regclass` aurait rendu « absent » pour deux migrations parfaitement
> appliquées. Sondées sur leurs données (seed de niveau 3, slug
> `sak-de-vwayaj`). C'est le piège `0043`/`zabelie_shipments` de `CLAUDE.md`,
> évité une fois de plus parce qu'on a croisé la LISTE des objets de chaque
> fichier avec la base, au lieu d'un nom retenu de mémoire.

| Décision | Depuis | Ce qu'elle bloque |
|---|---|---|
| ✅ ~~🎨 **Accueil : regrouper les huit mentions d'avant-lancement ?**~~ — **TRANCHÉ le 2026-09-30 par le porteur (« Je suis tes recommandations ») : option (a), ne rien changer** — elles lisent l'état réel et s'effacent avec la Phase 0. `docs/02-DECISIONS.md` V-21. *Question d'origine* : zone d'arrêt « promesse commerciale », `docs/phase1-finitions-2026-09-29.md` §3. | 2026-09-29 | Plus rien. |
| ✅ ~~🎨 **Accueil : que mettre dans la moitié droite de la bannière de lancement (ordinateur) ?**~~ — **TRANCHÉ le 2026-09-30 par le porteur (« Je suis tes recommandations ») : option (a), attendre de vraies photos de vendeurs**, avec leur accord (Phase 2). `docs/02-DECISIONS.md` V-21. *Question d'origine* : zone d'arrêt « positionnement », `docs/phase1-finitions-2026-09-29.md` §3. | 2026-09-29 | Rien de technique : un portrait réel à fournir. |
| 🔴 **`MONCASH_MODE=production` + les 3 URLs du portail MonCash** — ⛔ **zone d'arrêt ferme, hors autorisation permanente** (variable d'environnement). ✅ **CAUSE CONFIRMÉE le 2026-08-21 par le porteur** : la barre d'adresse affiche `sandbox.moncashbutton.digicelgroup.com` au clic sur « Peye ak MonCash ». Les cinq paiements `failed` du 11 au 14 août (`moncash_unknown_48h`, MonCash répond 404) sont expliqués : **le rail encaisse en bac à sable**, aucun compte réel ne peut l'honorer. Ce n'est plus une hypothèse. Le changement exige un **redéploiement**, et la `Return Url` du portail doit suivre (une URL de retour fausse = un paiement réellement débité et jamais confirmé, pire que l'échec actuel). ⚠️ **Et une troisième chose que rien n'enregistre** : `MONCASH_MODE` et `MONCASH_CLIENT_ID`/`SECRET` sont des variables **indépendantes** qui doivent former une paire — les portails bac à sable et production délivrent chacun les leurs, et le code ne peut pas détecter le dépareillage (il enverra les identifiants d'un monde à l'hôte de l'autre → refus d'authentification). Le dépôt ne dit nulle part lesquels sont posés dans Vercel, et l'agent ne peut pas le lire. **Relever le `client_id` du portail production et le comparer à celui de Vercel AVANT de toucher au mode** — trente secondes, et le découvrir après la bascule, c'est une sixième tentative qui échoue pour une raison neuve. → `docs/22` étape 0 bis. ⚠️ Encaisser réellement, c'est aussi **retenir** réellement : `docs/17` est ouvert. → `docs/22` étape 0 bis. | 2026-08-21 | **La première commande réelle** (`docs/22`) — donc TOUT ce que le dépôt a bâti au-dessus de `confirm_payment` : commission, escrow J+7, `0043`, invariant `0033`. **Cette fonction n'a jamais tourné une seule fois en production** : 0 écriture au grand livre, 0 portefeuille, 0 escrow. Bloque aussi `docs/27` étape 3 (paiement groupé), qui ventilerait vers elle. |
| 🔴 **Plancher MonCash : relancer la Question 7 de `docs/42` AVANT de fixer le montant de l'offre de test** — ⛔ décision porteur (le montant) et démarche auprès du fournisseur. Le dépôt n'impose **aucun** minimum, et le plancher accepté par `/v1/CreatePayment` n'est connu nulle part : la question est posée dans `docs/42` (relance prévue le 2026-09-12) **sans réponse consignée**. L'offre « formation en IA » est à 5 HTG ; 5 HTG peut passer comme être refusé. ⚠️ Une première version de `docs/76` écrivait « quasi certainement sous le minimum » : une supposition présentée comme un constat, corrigée le 2026-10-28. Deux voies : la réponse écrite de MonCash, ou un essai à petit montant dont on lit le refus. → **Relance rédigée, prête à copier-coller : `docs/42` §1 ter bis** (⏳ non envoyée ; vérifier la boîte d'abord). | 2026-10-28 | **Le montant de la première commande réelle** (`docs/76` §0.4). Ne bloque PAS la bascule `MONCASH_MODE` ci-dessus, qui peut se faire avant. |
| 🟡 **Armer l'affiliation (`zabelie_affiliate_config.actif = true`)** — ⛔ zone d'arrêt ferme, hors autorisation permanente : écriture sur donnée réelle hors migration, c'est le signal de lancement du porteur. L'interface est livrée : `/tableau-de-bord/affiliation` (devenir affilié, lien, liste « produits qui rapportent », opt-in vendeur par produit), `docs/37`. **Mesuré le 2026-10-28** : `actif=false`, bornes 5–40 %, 0 affilié, 0 taux posé, 0 attribution. ⚠️ Armer avant la première vente réelle n'apporte rien (`docs/46` : rien avant la première gourde), et un taux n'existe que si un vendeur réel l'a posé. | 2026-10-28 | Toute commission d'affilié. Aucun autre chantier n'en dépend. |
| 🔧 **Reprendre les parcours de zone dans `e2e/` (sélecteur de zone de remise, code de remise, points de retrait, partage, délai constaté)** — recommandation de clôture du 2026-10-29 (`docs/77` §12.8 n°1). Les vérifications navigateur de A à G ont tourné sur un faux Supabase **hors dépôt** ; la CI ne les exerce pas. ≈ +3 min de CI. À faire **avant** que de vrais vendeurs y touchent. Pas une zone d'arrêt.
| 🟡 **Avis `reminder_buyer` qui part APRÈS une réception (hérité de `0043`, aggravé par le code de remise)** — ⛔ **décision porteur** : (a) l'expéditeur l'ignore et le marque « sans objet » (colonne nouvelle, migration, preuve d'envoi intacte) — **recommandé** ; (b) supprimer les avis en attente à la réception — touche la rétention des preuves gelée par D-10→D-14 (`docs/28`, `0056`). `docs/77` §12.8 n°2.
| 🔧 **Resserrer les droits par défaut de Supabase sur les tables lisibles-seulement** — `anon` détient `INSERT/UPDATE/DELETE` sur `zabelie_pickup_points` (et d'autres) ; seule la RLS protège (aucune policy d'écriture, contrôlée par `0082`). Aucune faille aujourd'hui, défense à **une seule couche**. Migration `revoke … from anon, authenticated` **après inventaire** tiré de `pg_policies` × droits. `docs/77` §12.8 n°3.
| 🔧 **Supabase Auth : activer « Leaked password protection »** — avertissement du conseiller de sécurité du 2026-10-29. **Mesuré : la case exige le plan Pro** (projet en Free). **Contrôle fait dans le code le 2026-10-29** (HIBP k-anonyme à l'inscription et au nouveau mot de passe, `docs/78` §7) — contournable par un appel direct à Supabase Auth ; ⛔ la protection native passe par le plan Pro, **dépense = décision porteur**. `docs/77` §12.8 n°4.
| 🟡 **Recruter le premier point de retrait (opérations) et trancher sa commission** — ⛔ décision porteur (montant) + travail d'opérations. `zabelie_pickup_points` : **0 ligne** en production ; le lot F (`docs/77` §12.6) ne montre rien tant qu'aucune boutique n'a signé. Ouverture par `/admin/points-retrait`.
| ✅ ~~**Assistant d'achat : la localité demandée à l'acheteur n'est jamais lue — retirer la question maintenant, ou la brancher plus tard ?**~~ — **TRANCHÉ le 2026-10-29 par le porteur : brancher** (« livrer loin n'est pas viable, les vendeurs livrent eux-mêmes »). **Lot 1 livré** (`docs/77` §7, #443) ; **lot 2 livré (#444) et `0158` appliquée en production le 2026-10-29** (SQL reçu == fichier, ligne de registre `journal_supabase`) : zones de service du vendeur (`docs/77` §8), éditeur visible dans `/tableau-de-bord/boutique` ; **lot 3a** (filtre « Zone » du catalogue) fusionné (#445). **Communes des 9 autres départements : `0159` appliquée en production le 2026-10-29 (121 communes, FERMÉES, SQL reçu == fichier, `docs/77` §10)** — ⚠️ liste de l'agent, **non recoupée avec une source ouverte** (réseau bloqué), graphies kreyòl en attente de relecture native ; **à recouper (IHSI / Wikipédia) puis à ouvrir par vagues dans `/admin/zones`** — **vague 1 : l'Ouest (20 communes) OUVERT le 2026-10-29 sur instruction directe du porteur** (« ouvre l'ouest dans admin zone »), puis **vague 2 : le Sud (18) et le Sud-Est (10) OUVERTS le même jour** (« ouvre aussi le sud et le sud-est ») ; 48 lignes `zone.activate` au journal d'audit. **Vague 3 : les six départements restants OUVERTS le 2026-10-29, un par un, sur instruction directe du porteur** (« ouvre tous les départements qui restent un par un ») : Artibonite 15, Centre 12, Grand'Anse 12, Nord-Est 13, Nippes 11, Nord-Ouest 10 = 73 communes ; **121 lignes `zone.activate` au total, plus aucune commune fermée** (140/140 ouvertes). ⚠️ **Reste ouvert** : l'effectif de AR, CE, GA, NE, NO n'a **jamais été recoupé** avec une source ouverte (liste de l'agent, de mémoire) et les graphies kreyòl attendent une relecture native — **les communes sont en ligne avant ce recoupement, à la demande du porteur ; une commune manquante s'ajoute par un simple `insert`, une commune fausse se ferme depuis `/admin/zones`.** **Lots A à E demandés le 2026-10-29 (`docs/77` §12)** : **A — zone de remise structurée sur la commande physique (`0161`)**, sélecteur dans le bouton d'achat, jamais bloquant pour le paiement, **le cookie ne la préremplit pas** (second usage non déclaré à la politique) ; **`0161` appliquée en production le 2026-10-29 (PR #450, SQL reçu == fichier, registre à 161 lignes)** ; **B — « aucune offre pour cette zone » + demande capturée par zone (`0162`, appliquée en production le 2026-10-29, PR #451, registre à 162 lignes)** : compteur anonyme, clic explicite, vue « Demande par zone » dans `/admin/zones` ; **C — le code de remise (`0163`, appliquée en production le 2026-10-29, PR #452, registre à 163 lignes)** : l'acheteur le lit dans « Mes achats », le vendeur le saisit devant l'objet ; **même transition que « J'ai reçu », plancher J+7 conservé, aucune écriture d'argent** (`docs/77` §12.3) ; **D — conditions par zone (`0164`, appliquée en production le 2026-10-29, PR #453, registre à 164 lignes)** : frais annoncés, délai annoncé, pause bornée (30 j, config) ; ⚠️ **les frais ne font PAS partie du paiement — les y ajouter est une décision d'argent du porteur (BRH)** (`docs/77` §12.4) ; **E — délai CONSTATÉ (`0165`)** : médiane paiement → réception confirmée (hors automatiques), seuil 5 et fenêtre 180 j en config, affiché sur la fiche **seulement au-dessus du seuil** (aujourd'hui : aucune fiche), le vendeur voit ce que voient les acheteurs ; **ventes rangées par zone** dans « Mes ventes » (`docs/77` §12.5) ; **E — `0165` appliquée en production le 2026-10-29 (PR #454, registre à 165 lignes)** ; **F — points de retrait par zone (`0082`, aucune migration)** : annuaire affiché dans « aucune offre pour cette zone » et sous le sélecteur de zone de la fiche, **aujourd'hui zéro point donc rien ne s'affiche** — ⚠️ **le recrutement des boutiques est un travail d'opérations, c'est le vrai goulot** (`docs/77` §12.6) ; **G — partager le catalogue d'une zone (aucune migration)** : lien WhatsApp « les produits et les vendeurs de Delmas », seulement pour une zone seule avec des offres, **zone du filtre (jamais le cookie), aucun paramètre de suivi, rien de stocké** ; ⚠️ **décision porteur non prise** : présélectionner la zone de remise de la fiche produit depuis le filtre du catalogue (`docs/77` §12.7). **Reste ouvert, porteur** : relecture + ouverture des communes ; **la zone de l'acheteur est mémorisable** (cookie `zabelie_zone`, choix du porteur « cookie + politique v4 », `docs/77` §11) — **code prêt, EN ATTENTE** : `0160` (confidentialite-v4) doit être appliquée AVANT la fusion du code, puis **chaque compte ré-accepte une fois** ; ⚖️ la lecture « préférence demandée, sans consentement séparé » est à faire valider par le conseil. *Question d'origine, conservée :* — constat `docs/77` (2026-10-29), lu dans le code : `location` est exigée pour terminer le parcours (`nextShoppingQuestion`) mais ni `rankShoppingCandidates` ni `getShoppingRecommendations` ne s'en servent. Brancher la proximité (zones, `docs/33`) n'a de sens qu'avec des vendeurs localisés : **mesuré le 2026-10-29, 0 profil sur 4 a une zone, 0 offre publiée avec vendeur localisé, 0 point de retrait**. ⛔ « Près de chez vous » est une promesse commerciale (positionnement) : à n'afficher que si un vendeur existe dans la zone. ⚠️ Non vérifié : la clé du fournisseur IA est-elle posée en production (secret Vercel) ? | 2026-10-29 | La proximité hors du Nord, tant que les communes des autres départements ne sont pas seedées. Ne bloque ni la première vente ni la bascule MonCash. |
| ✅ ~~**Appliquer `0083` (adresse publique de boutique)**~~ — **APPLIQUÉE le 2026-08-17 20:32:31Z**, `preuve = journal_supabase`, constaté au registre le 2026-08-21. La ligne annonçait « rédigée, NON appliquée » quatre jours après son application. | 2026-08-17 | Résolu. Le lien que le vendeur partage sur WhatsApp est `zabelie.com/boutik/mari-jakmel` au lieu d'un UUID. |
| 🎨 **Le hero de l'accueil reste un grand panneau orange** — *reporté sur signal porteur (« laisse le hero on le corrige après »), 2026-08-17.* Dans la référence de design retenue, **aucune grande surface n'est colorée** : l'accent est réservé à un bouton. Le passer en carte sombre avec un seul CTA orange l'alignerait exactement. ⚠️ **Zone d'arrêt** : c'est la porte d'entrée de la marque, donc du **positionnement** (§4 de `docs/25`) — l'agent ne tranche pas. Le reste de la palette est déjà resserré et tenu par `tests/palette-resserree.test.ts` ; ce panneau est la dernière déviation connue. | 2026-08-17 | Rien techniquement — le site est cohérent sans. C'est un choix d'identité, pas un défaut. |
| 🎨 **Trois styles pour le même bouton d'envoi** — `components/search-box.tsx:67` rend la recherche en `bg-brand` (orange), `app/catalogue/page.tsx:194` la même action en `bg-cloud` (crème), et `app/catalogue/page.tsx:258` un filtre secondaire en contour. Le contour est légitime (action secondaire) ; les **deux premiers sont la même action rendue différemment**, ce que la checklist UI interdit. Recommandation : `bg-brand` devient le style primaire UNIQUE. ⚠️ À vérifier à l'écran avant de trancher — la page catalogue afficherait alors **deux** boutons orange (barre + page), ce qui est peut-être la raison d'origine du crème. Correction d'une ligne, décision d'une minute. | 2026-08-17 | Rien. Cohérence visuelle. |
| 🔧 **Supabase → Settings → API : `db_aggregates_enabled` est-il actif ?** — 30 secondes dans le tableau de bord. **Non vérifiable depuis une session d'agent** : le réglage ne figure pas dans `pg_db_role_setting` (Supabase l'applique à la configuration du conteneur PostgREST, pas en base — mesuré le 2026-08-16), et l'egress de session est fermé, donc l'unique test décisif (une vraie requête REST `select("amount_htg.sum()")`) est hors d'atteinte. | 2026-08-16 | Le sort de `lib/somme-htg.ts`. **S'il est ACTIF** : l'agrégat PostgREST rend les mêmes totaux en UNE requête, sans migration — le parcours par lots (50 allers-retours séquentiels par rendu de tableau de bord vendeur, payés à chaque visite) devient une complexité évitable, à retirer. **S'il est INACTIF** : le choix par lots est le bon et le repli « ≥ » est la bonne dégradation. ⚠️ Dans les deux cas le module reste un **pis-aller** : la vraie réponse est un **solde matérialisé** dérivé du grand livre append-only — le total cesse d'être recalculé pour devenir maintenu — à écrire quand une fenêtre de migration s'ouvre. |
| 🔧 **Console Supabase, deux gestes indépendants de tout le reste** — (1) ouvrir à la main une URL `…/storage/v1/render/image/public/product-covers/<obj>?width=640` : si elle répond, les transformations sont dans le plan et `NEXT_PUBLIC_SUPABASE_IMAGE_TRANSFORM=1` fait passer les lectures de 2 241 Ko à ~40 Ko. ⚠️ **Ne pas poser le flag pour tester** — il est inliné au build, et sur un endpoint en erreur il ferait DISPARAÎTRE la seule photo du catalogue (l'en-tête de `lib/product-image.ts` le documente). Preview avant Production. ~~(2) poser une `file_size_limit` sur les trois buckets~~ — ✅ **FAIT le 2026-08-16 par l'agent via le MCP Supabase**, sur le signal porteur « utiliser le MCP Supabase pour pouvoir le débloqué » (répété deux fois dans la session). Écriture de production : `update storage.buckets set file_size_limit = …` sur `product-covers` = **1 536 000** (= `COVER_MAX_OCTETS`), `product-files` = **52 428 800** (= `MAX_BYTES` de la route livrable), `kyc-documents` = **5 242 880** (= `KYC_MAX_BYTES`) ; valeurs relues et croisées à l'attendu dans la même requête, `conforme = true` sur les trois. Retour arrière : `update storage.buckets set file_size_limit = null where id in ('product-covers','product-files','kyc-documents');`. ⚠️ **L'APPLICATION du plafond n'est pas éprouvée** — la valeur est posée dans la table que lit `storage-api`, mais aucun téléversement hors-borne n'a été tenté depuis cette session (l'egress y est fermé). Le connu-négatif reste à faire : pousser un fichier de 60 Mo sur `product-files` et lire le refus. | 2026-08-15 | Le périmètre du reste du chantier images : si les transformations répondent, `next/image` + `sizes` + blur en sortent ; sinon ils y entrent. |
| ✅ ~~**Appliquer `0080` / `0081` / `0082`**~~ — **FAIT le 2026-08-17**, sur le signal porteur « Appliquer 0080 / 0081 / 0082 », appliquées par l'agent via le MCP Supabase. Les trois inscrites au registre `statut = appliquee`, `preuve = journal_supabase` — et cette preuve est la plus forte possible : le **md5 brut du SQL reçu par la base est identique à celui du fichier du dépôt**, octet pour octet, croisé un par un (`06cd1828…` · `abd70744…` · `64812cbb…`). Le garde d'origine de `0081` est passé (le `confirm_payment` de prod portait bien la branche stock de `0038` et pas encore l'affiliation) ; les post-conditions des trois ont passé ; l'invariant `0033` est vrai (0 wallet hors invariant) ; les 7 tables, 3 fonctions et 3 triggers sont croisés présents ; et le garde de rejeu **refuse** désormais les trois (sonde exécutée). ⚠️ **L'affiliation reste DORMANTE** (`actif = false`) : l'armer est un geste distinct, qui viendra avec son UI. Reste ouvert ci-dessous : `0067`. | 2026-08-15 | Résolu. Flash disponible dès la première offre vendeur ; affiliation invisible jusqu'à armement ; points de retrait dès le premier point ouvert. |
| ✅ ~~**`0067_garde_observation.sql` n'est NI appliquée NI inscrite**~~ — **APPLIQUÉE le 2026-08-17** sur le signal porteur « applique 0067 ». `preuve = journal_supabase`, md5 brut du SQL reçu = md5 du fichier (`94ca493a…`). Ses post-conditions ont passé, et elles s'éprouvent elles-mêmes : elles FABRIQUENT leur cas — une ligne de registre `appliquee` créée puis supprimée — plutôt que de dépendre d'un état ambiant. **Le registre porte désormais 82 lignes pour 82 fichiers.** Le carnet `zabelie_garde_observations` est vide et le restera jusqu'à la prochaine migration : `0067` n'a pas pu s'observer elle-même (son garde de tête a tourné sous la version `0065`, avant la réécriture). La première mesure réelle viendra avec `0083`. *Détail du diagnostic conservé ci-dessous.* | 2026-08-17 | Résolu. |
| ~~⚠️ **`0067_garde_observation.sql` n'est NI appliquée NI inscrite au registre**~~ — *diagnostic d'origine, conservé.* Trouvé le 2026-08-17 en préparant les trois ci-dessus. Le registre est censé être COMPLET depuis `0063` (un fichier, une ligne) : `0067` n'a **aucune ligne**, et c'est le seul fichier dans ce cas (81 lignes pour 82 fichiers). ⚠️ **Le piège a failli fonctionner** : le corps déployé de `zabelie_migration_garde` porte un bloc « OBSERVATION SANS ACTION », ce qui se lit comme « 0067 appliquée ». C'est le bloc de `0065`. La table `zabelie_garde_observations` que `0067` crée **n'existe pas** — croiser la LISTE des objets, jamais un commentaire retenu de mémoire. Deux gestes, à votre signal : inscrire la ligne `redigee`/`non_appliquee`, et appliquer `0067` **avant** la prochaine migration si l'on veut qu'elle observe quelque chose (elle n'a rien pu observer des trois d'aujourd'hui). | 2026-08-17 | Le registre n'est pas complet, donc `select … from zabelie_schema_migrations` ne répond pas encore pour tout. |
| ~~**Appliquer `0080` (ventes flash) / `0081` (affiliation, DORMANTE) / `0082` (points de retrait)**~~ — *ligne d'origine, conservée pour le détail technique.* Les trois rédigées, éprouvées par la CI, **non appliquées**. Les bornes flash (24 h · 10–70 % · 3 offres) et les taux affiliation (5–40 %) sont des DÉFAUTS en config, modifiables par UPDATE avant ou après application. ⚠️ `0081` réécrit `confirm_payment` + `refund_order` : le corps de PROD a été lu avant (md5 `67b2603a…` / `f2fb8e88…`), garde d'application qui refuse un corps inattendu, post-condition qui croise stock+coupon+USD+affiliation. L'affiliation reste dormante après application (`actif=false`) — l'armer est un geste distinct, avec son UI. | 2026-08-15 | Rien à l'écran avant application ; après : flash dès la première offre vendeur, affiliation seulement après armement, points de retrait dès le premier point ouvert. |
| ✅ ~~Affiliation — qui paie~~ — **tranché par le signal « implémente tout ce qui manque » : option B construite** (le vendeur choisit, produit par produit — le consentement règle D-6). Reste au porteur : l'ARMEMENT (`update zabelie_affiliate_config set actif = true`), qui viendra avec l'UI. | 2026-08-15 | Plus rien côté code. |
| ✅ ~~Branche de Production Vercel~~ — **RÉPONDU 2026-08-03 : `main`.** Dernier déploiement Production `bb5ee4a`, **2026-07-26**, soit la tête actuelle de `main` : le site en ligne est exactement `main`, sans décalage. | — | **Résolu — et c'est le pire des trois cas.** Le site public dit depuis le 26 juillet « Pièces auto et moto, livrées en Haïti », « digital & talents » et **« Instant »**, en 2 langues. Remplacée par la ligne suivante. |
| ✅ ~~🚨🚨 `SUPABASE_SERVICE_ROLE_KEY`~~ — **RÉSOLU le 2026-08-14 21:14:26Z, par le porteur.** Clé régénérée chez Supabase (l'exposée du 2026-08-04 est morte), posée dans Vercel Production+Preview via Reveal/Copy, redéployée. Preuve mesurée en base : **premier objet jamais écrit dans `storage.objects`** (bucket `product-covers`), premier `cover_url` non nul, brouillon physique créé — le parcours vendeur bloqué depuis l'origine est praticable. Détail du diagnostic de séance : le premier essai a rendu « Création échouée » sur un 409 de compatibilité en double (données du formulaire), PAS sur la clé — les journaux Supabase montraient déjà les 201 service-role. Débloqué d'un coup : TRV-01 (téléversement), couvertures catalogue, livrable du « cours du créole », gate photo PHY-01 (désormais fusionnable), prérequis P-0.1 du chantier Entèlijan. | 2026-08-04 | **RECLASSÉ le 2026-08-11 : ce n'était pas un item de sécurité en attente, c'est LE blocage du catalogue digital, et il précède `docs/22`.** Mesuré en base : `storage.objects` et `storage.buckets` ont `rls_activee = true` et **zéro policy** — donc TOUT passe par service-role, lecture comme écriture, pour tous les kinds. Corroboré : **0 objet dans tous les buckets**, couvertures comprises. Aucune écriture de stockage n'a jamais réussi depuis l'application. Conséquences : aucun vendeur ne peut attacher un livrable (le kind `fichier` est structurellement invendable), ni téléverser une image de couverture. Un vendeur qui essaie sur un BROUILLON lit « Produit introuvable » — la policy `products_seller_read_own` exige `auth.uid()`, qu'un client dégradé n'a pas ; sur un PUBLIÉ, la lecture passe (`products_public_read_published`) et l'échec se déplace au stockage, en message brut de RLS. Trace réelle : trois brouillons de « cours du créole », trois abandons, zéro fichier. ⚠️ L'ancienne estimation — « rien fonctionnellement, le site tourne parfaitement » — décrivait l'absence de symptôme OBSERVÉ, pas l'absence de symptôme : le chemin acheteur est instrumenté, le chemin vendeur ne l'est pas, donc ses échecs ne remontent nulle part. À révoquer chez Supabase et remplacer dans Vercel (Production **et** Preview), puis **retenter un téléversement et lire le message** — il date la panne. |
| ✅ ~~Faire arriver le chantier en ligne~~ — **FAIT 2026-08-03.** PR #55 fusionnée (`53fd939`), puis #56 · #57 · #58 · #59. `main` déployée en Production. | — | Résolu. Le site ne dit plus « Pièces auto et moto » ni « Instant », et porte quatre langues. |
| ✅ ~~Branche par défaut GitHub~~ — **FAIT 2026-08-03**, réglée sur `main`. | — | Résolu. |
| ✅ ~~Protection de `main`~~ — **FAIT 2026-08-03.** `build` · `e2e` · `sql-tests` exigés. | — | Résolu. ⚠️ Le premier réglage visait **toutes** les branches et bloquait toute poussée — les contrôles s'exécutant AU push, aucune branche ne pouvait naître (`GH013`). Corrigé pour ne viser que la branche par défaut. À savoir si la règle est un jour recréée. |
| ✅ ~~D-4 — sens de l'arrondi~~ — **CLOSE le 2026-08-03 : `floor`.** `0044` appliquée en base et au registre, PR #61 fusionnée, sonde à `accord`. Vérifié en base : 25 HTG → commission 2, net vendeur 23 ; les deux copies de la règle appellent le helper unique. | — | Résolu. La première vente réelle n'a plus de préalable décisionnel. |
| ✅ ~~Réexamen `sharp`~~ — **Correction préparée le 2026-09-07.** | — | Next 16.3.4 / sharp 0.35.4 ; audit npm sans vulnérabilité. Fusion et déploiement à vérifier. |
| **🔴 `Site URL` Supabase + `NEXT_PUBLIC_SITE_URL` Vercel** | 2026-08-04 | **La première commande réelle.** Le lien de confirmation renvoie vers `localhost:3000` — un vendeur qui s'inscrit croit que ça a échoué. Et sans `NEXT_PUBLIC_SITE_URL`, l'aperçu WhatsApp fige le mauvais domaine, avec un cache persistant : à poser **avant** tout partage. |
| ✅ ~~**Appliquer `0051` (clairin)**~~ — **APPLIQUÉE le 2026-08-21 22:55:07Z**, `preuve = journal_supabase`, sur signal direct « applique 0051 ». Post-conditions : **K1** une seule ligne `klerin` (ni zéro — le piège de l'`insert … select` qui n'insère rien en silence — ni deux) · **K2** rattachée à `pwodwi-lokal`, niveau 3 · **K3** **INACTIVE** · **K4** connu-négatif du rejeu : réappliquer avec `active = true` ne crée pas de doublon **et ne réactive pas** le rayon. Mesuré après : 589 catégories, **45 actives au niveau 3 — inchangé**. ⚠️ **Ce que l'application n'a PAS fait** : ouvrir le rayon. Le clairin est un spiritueux, Zabelie ne vérifie pas l'âge et ne livre pas ; le contrôle a lieu à la remise, en main propre, et il appartient au vendeur. **L'ouverture reste un second geste, délibérément séparé** — c'est lui qui engage. ⚠️ **En-tête de la migration périmé, corrigé ici** : il affirmait « `zabelie_policy_acceptances` est vide ». Mesuré à l'application : **une** acceptation, en **`v2`** (2026-08-11 01:46:34Z) — donc la version qui contient déjà la section « Alcool », et `POLICY_VERSION = "v2"` est déjà dans le code déployé. La conclusion de l'en-tête tient, sa prémisse non. | 2026-08-01 | Résolu côté base. Le rayon produits locaux existe, invisible. **Reste une décision, pas un geste technique** : ouvrir ou non le rayon — `update zabelie_categories set active = true where slug in ('klerin','pwodwi-lokal', …)`. C'est une zone d'arrêt (positionnement + engagement produit), pas une application de migration. |
| ✅ ~~**Appliquer `0053` (rétention 90 j)**~~ — **appliquée**, constaté au registre le 2026-08-21. | 2026-08-03 | Résolu. La conservation des termes de recherche en clair est bornée. |
| **Poser `NEXT_PUBLIC_WHATSAPP_NUMBER=50937376615`** (Vercel, Production + Preview) | 2026-08-06 | Toutes les surfaces WhatsApp de la landing v2 (topbar, rail d'accueil, /aide) — masquées tant que la variable est absente. Numéro fourni par le porteur en session ; variable NEXT_PUBLIC → **redéploiement requis** après pose (valeur inlinée au build). |
| ✅ ~~**Appliquer `0075` (rabais — V-4 de `docs/35`)**~~ — **APPLIQUÉE le 2026-08-15 03:48:13Z**, `preuve = journal_supabase`. **Recroisée contre la base le 2026-08-21** : `zabelie_set_discount` et `zabelie_clear_discount` présentes. Éprouvée par la CI (D1–D5 : barré = prix pratiqué, origine conservée, variante unique synchrone, refus multi-variantes, contrainte tenue même en SQL direct) | 2026-08-15 | Les rabais vendeur : sans elle, tout est dormant (aucune surface, route 503). Le vendeur ne saisit QUE le nouveau prix ; le barré est posé par la base depuis le prix réellement pratiqué — le « barré gonflé » est structurellement impossible. ✅ APPLIQUÉE le 2026-08-15 03:48:00Z (journal 20260815034800, sha256 c54d572e…) sur signal « applique 0075 et lance V-5 » — transmise sans commentaires d'en-tête (SQL identique, le cas couvert par le hash canonique), registre à 74. Les rabais sont vivants. |
| ✅ ~~**Appliquer `0076` (coordonnées de livraison — V-5 de `docs/35`)**~~ — **APPLIQUÉE le 2026-08-15 04:01:48Z**, `preuve = journal_supabase`. **Recroisée contre la base le 2026-08-21** : `zabelie_delivery_info` présente. Éprouvée par la CI (L1–L3 : own-row, lecture vendeur UNIQUEMENT sur commande payée, fenêtre refermée après livraison, écriture own-row seule) | 2026-08-15 | Nom/téléphone/adresse de l'acheteur : table SÉPARÉE de `profiles` (qui est en lecture publique — une adresse n'y aurait rien à faire) ; la règle « visible au moment d'envoyer » est encodée dans la RLS, pas dans une bonne intention. Sans 0076 : formulaire masqué, route 503. Politique de confidentialité déjà mise à jour ×4 langues dans la même PR. ✅ APPLIQUÉE le 2026-08-15 04:01:40Z (journal 20260815040140, sha256 a8d9b57a…, 4 policies vérifiées, registre à 75) sur signal « applique 0076 ». Le formulaire de livraison et la vue vendeur sont vivants. |
| ✅ ~~**Appliquer `0077` (taxonomie niveau 3 — V-3 de `docs/35`)**~~ — **APPLIQUÉE le 2026-08-15 12:50:38Z**, `preuve = journal_supabase`. **Recroisée contre la base le 2026-08-21** : elle ne crée **aucun objet**, c'est une migration de DONNÉES — sondée sur son seed (catégories de niveau 3 présentes ; mesuré ce jour-là : **498 au niveau 3, 45 actives**, tous seeds confondus). La sonder par `to_regclass` aurait rendu « absent » pour une migration parfaitement appliquée. 468 sous-catégories, TOUTES inactives (arbitrage porteur 2026-08-15 : « tout seeder, activer par vagues ») ; l'ouverture d'un rayon devient un `UPDATE ... set active = true`, sans migration. KR/EN best-effort agent, relecture native en attente (registre). Post-conditions : plancher 450, zéro activation. ✅ APPLIQUÉE le 2026-08-15 12:50:20Z (journal 20260815125020, sha256 2ea49531…, registre à 76). Mesuré : 452 lignes insérées sur 468 semées, 45 actives INCHANGÉES (vague 1 intacte), 0 orpheline, 73/74 rayons couverts — le 74e (`rechaj-telefon`) est l'exclusion volontaire du catalogue Reloadly. ⚠️ Une ligne perdue en silence, voir la ligne 0078 ci-dessous. | 2026-08-15 | Rien à l'écran tant qu'un rayon n'est pas activé — le seed dort, exactement comme docs/16 le voulait. |
| ✅ ~~**Appliquer `0078` (réparation d'une ligne perdue par `0077`)**~~ — **APPLIQUÉE le 2026-08-15 13:04:23Z**, `preuve = journal_supabase`. **Recroisée contre la base le 2026-08-21** : migration de DONNÉES elle aussi — sondée sur la ligne qu'elle répare, `slug = 'sak-de-vwayaj'` au niveau 3, **présente** | 2026-08-15 | « Sacs de voyage » manque sous « Bagagerie » : son slug `sak-vwayaj` était déjà celui de son parent de niveau 2, et le slug est unique sur toute la table — ligne avalée par `on conflict`, sans erreur ni trace. Aucun impact utilisateur aujourd'hui (le rayon est dormant). La réparation la recrée sous `sak-de-vwayaj`, inactive. L'angle mort du contrôle est fermé (`tests/taxonomie-seed.test.ts` croise désormais les slugs du seed avec ceux des niveaux 1 et 2, exemption datée périmable dans les deux sens, éprouvée par deux mutations). ✅ APPLIQUÉE le 2026-08-15 13:04:10Z (journal 20260815130410, sha256 293bf42c…, registre à 77). Sondes : « Bagagerie » a bien 4 sous-catégories, la ligne réparée est INACTIVE, 45 actives inchangées, niveau 3 à 498. **Compte du déficit bouclé mécaniquement** : 468 semées − 452 insérées = 16 = 13 collisions de concept avec `0035` + 2 avec `0057` (services) + 1 de niveau (réparée). Aucune ligne perdue sans explication. |
| 🔴 **KYC vendeur — ARMER le blocage, et trancher la DURÉE DE RÉTENTION** *(la migration, elle, est faite)* — ~~Appliquer `0079` (V-6 de `docs/35`)~~ ✅ **APPLIQUÉE le 2026-08-15 13:35:15Z** (sha256 626e3486…, registre à 78, `applied_by` renseigné). Signal porteur : « **0079** », réponse directe à la ligne « applique 0079 ». ⚠️ **Le geste (1) est fait, le geste (2) reste entier** : à l'application le blocage est **DORMANT** — mesuré, `requis_pour_retrait = false`, et **aucun vendeur n'est coupé**. Reste : `update zabelie_kyc_config set requis_pour_retrait = true` pour l'armer, **quand les vendeurs auront eu le temps de se faire vérifier** (armer le jour de l'application couperait la voie de sortie de tout le monde). 🔴 **Arbitrage restant : la DURÉE DE RÉTENTION des pièces d'identité** — défaut prudent 90 jours après décision, en table de config ; à confirmer ou changer par `UPDATE`, ce sont des données ultra-sensibles. **La politique de confidentialité décrit désormais cette collecte** (§9 « Pièces d'identité », quatre langues, 2026-08-15) : ce qu'on demande, qui le voit, le stockage privé, le lien signé de cinq minutes, et le fait qu'aucun achat ni aucune publication ne l'exige. ⚠️ **La DURÉE y est un blanc visible** (`{retentionKyc}`, cinquième marqueur `[À COMPLÉTER]`), délibérément : `zabelie_kyc_config.retention_jours` porte un défaut technique de 90 jours, mais une obligation de vigilance anti-blanchiment peut imposer une durée **minimale** de conservation — donc plus longue, pas plus courte. Recopier le 90 d'aujourd'hui publierait un engagement qu'un conseil peut inverser. **Dossier d'arbitrage prêt : `docs/36-DOSSIER-RETENTION-KYC.md`** (2026-08-15) — état du dépôt avec `file:line`, comparatif sourcé GAFI/RGPD, trois questions pour HDIT / Cabinet Volmar. ⚠️ **Il retourne le cadrage** : 90 jours est probablement faux dans les DEUX branches. Si Zabelie est assujettie LBA/FT, le GAFI R.11 impose **cinq ans après la fin de la relation** — 90 j est ~20× trop court. Si elle ne l'est pas, la doctrine CNIL dit de supprimer la pièce **dès l'identité vérifiée** — 90 j devient une conservation « au cas où ». Une seule question commande les deux : l'assujettissement. ✅ **Le trou CGU est comblé** (2026-08-15) : nouvelle **section 7 « Vérification d'identité du vendeur »**, quatre langues, sections 7→14 renumérotées 8→15. Elle n'ouvre **aucun blanc** — la durée n'y est pas répétée, elle renvoie à la politique de confidentialité, donc un seul endroit porte le chiffre et c'est celui que le cliquet surveille déjà. La clause dit aussi ce qui protège le vendeur : les sommes lui restent **acquises** pendant la suspension, le motif d'un refus lui est communiqué (vérifié : `components/kyc-form.tsx:97` le rend), et la vérification est **gratuite**. **L'ordre est donc contraint et il est désormais respecté : clause d'abord, armement ensuite.** **L'envoi au cabinet et la décision finale restent au porteur.** Sondes de post-application, toutes vertes : bucket `kyc-documents` **privé** (`public = false`), **0 policy** sur `storage.objects` le concernant, `zabelie_kyc_docs_expires` et `zabelie_purge_kyc_documents` présentes, et `zabelie_request_payout` — sa **troisième** version — porte À LA FOIS le recouvrement du surplus IA (`zabelie_ai_surplus`, hérité de `0072`) et la garde `kyc_requis`. Avant la réécriture, le corps en production a été croisé avec celui attendu de `0072` (md5 canonique `4e1fba1b…`, identique) : on n'écrase pas une fonction d'argent sur la foi d'un numéro de migration. Dossiers déposés à ce jour : **0** — le chemin est ouvert, personne ne l'a encore emprunté. | 2026-08-15 | Retrait inchangé pour tout le monde ; la surface de vérification est en ligne et le cron de purge tourne à vide, en le journalisant. |
| **Poser `NEXT_PUBLIC_CONTACT_EMAIL`** (Vercel) — valeur au choix du porteur | 2026-08-06 | La carte email de /aide, masquée sans elle. Même règle de redéploiement. |
| ✅ ~~**Appliquer `0073` (galerie produit — V-1A de `docs/35`)**~~ — **APPLIQUÉE le 2026-08-15 03:21:53Z**, `preuve = journal_supabase`. **Recroisée contre la base le 2026-08-21** : `zabelie_product_media` et `zabelie_product_media_guard()` présentes. Éprouvée par la CI (M1–M3 : plafond ZB073 6 images + 1 vidéo, RLS publiée-ou-vendeur) | 2026-08-15 | La galerie multi-photos : sans elle, tout est dormant — la fiche montre la couverture seule (comme avant), le gestionnaire vendeur répond « Galerie non activée (0073 à appliquer) » au premier essai. Aucune donnée en jeu, migration purement additive. ✅ APPLIQUÉE le 2026-08-15 03:21:46Z (journal 20260815032146, sha256 3714ab4e…) — signal porteur « applique 0072 et lance V-2 », numéro corrigé en session (AskUserQuestion + « 0073* »), consigné au registre. La galerie est vivante. La liste complète des six chantiers vendeur du 2026-08-15 (photos/vidéos, fiche riche, sous-catégories, rabais, adresses, KYC) est triée dans **`docs/35-CHANTIERS-VENDEUR.md`** — deux y attendent un arbitrage porteur (V-3 sous-catégories vs « vagues » de docs/16 ; V-6 KYC : pièces acceptées, rétention, bloquer le retrait ou la publication). |
| **Allumer l'aide IA à la rédaction — poser UNE clé fournisseur** (Vercel, Production) : `OPENAI_API_KEY` (OpenAI, modèle par défaut `gpt-4o-mini`) **ou** `GEMINI_API_KEY` (Google, défaut `gemini-3.7-flash` — l'initial `gemini-2.5-flash` rendait 404 dès le premier essai réel : Google l'a retiré des nouveaux projets, arrêt complet le 2026-10-16) — si les deux sont posées, OpenAI gagne. **État au 2026-08-15** : le porteur a posé les clés le jour même ; deux pannes réelles trouvées et traitées à la première utilisation — valeur collée EN DOUBLE dans le champ Vercel (retour à la ligne au milieu → « invalid header value », le fail-loud a fonctionné), puis clé Gemini régénérée parce qu'elle avait transité par le chat dans une capture de journal ; **premier succès de bout en bout confirmé par le porteur le 2026-08-15** (« ça marche maintenant ») — l'aide est allumée en production sur le rail Gemini. Reste au porteur à confirmer qu'un plafond/quota de dépense est bien posé côté console Google. **Quota arbitré le 2026-08-15 : 50 suggestions/jour par vendeur** (appliqué en code, message dédié au vendeur à la limite — pas l'erreur générique). |
| **Surplus IA — ARBITRÉ le 2026-08-15** (« Ok pour 50 gratuit ferme, facture le surplus ») : rail = **déduction du prochain règlement vendeur**, prix = **5 HTG/suggestion**, plafond dur 200/j — les trois en table de config (`0071`, règle dure n°3). Spec : `docs/34-SURPLUS-IA.md`. Tranche 1 livrée (consentement 402 + registre append-only ZB071, entièrement dormant : config absente → gratuit bloqué à 50, comme avant). **Tranche 2 livrée (`0072`)** : recouvrement à la demande de retrait — solde exigé = montant + dette, double écriture au grand livre (idempotence `ai_surplus:<payout>`), lignes réglées par identifiant, refus en net, rejet de demande sans restitution des frais (service consommé). Éprouvée par les tests SQL T1–T4 (dont invariant 0033 après chaque geste). ✅ **APPLIQUÉES le 2026-08-15, sur signal porteur « applique 0071 et 0072 »** — 0071 à 02:37:06Z (journal 20260815023706, sha256 `fe5e9373dd8f…`), 0072 à 02:37:39Z (journal 20260815023739, sha256 `dff71338ffb1…`), registre inscrit dans la foulée (71 lignes, 68 appliquées). Vérification préalable clé : la forme canonique de `zabelie_request_payout` en prod était IDENTIQUE à 0034 (md5 `94c485e1…` — l'écart brut n'était que les commentaires retirés à la transmission d'époque) : le remplacement partait de la bonne base. Sondes post-application : config 50/5/200 lue, RLS active des deux tables (0 policy sur la config, lecture propre sur le surplus), sondes négatives ZB071 en transaction annulée (delete refusé, réécriture refusée, règlement unique — chaque chemin d'échec lève, le silence est preuve par construction), 0 ligne résiduelle. **Le service payant est VIVANT en production.** 🔴→🟠 **La clause CGU : GABARIT LIVRÉ le 2026-08-15** — section « 8. Services optionnels payants » insérée dans les quatre langues des `/conditions` (quota gratuit indiqué en application, prix qui fait foi = celui de l'écran de consentement — jamais un chiffre figé dans le texte —, déduction au prochain règlement en écriture distincte, non-restitution des frais d'un service consommé, non-rétroactivité des changements de prix). Aucun nouveau marqueur juridique ouvert : les faits sont tous tranchés (docs/34). **Reste le geste porteur : la relecture par le conseil**, avec le reste du document — le service tourne en production depuis 02:37Z avec l'écran de consentement + cette section comme information contractuelle. Le porteur avait choisi d'appliquer avant la clause, en connaissance (consigné au registre 0071). | 2026-08-15 | Aujourd'hui : rien ne change en prod (blocage gratuit à 50). Après tranche 2 + application de 0071 : le vendeur consent explicitement au prix à chaque franchissement, et le surplus se déduit de son prochain règlement. ⚠️ **Poser d'abord un plafond de dépense dans la console du fournisseur** (OpenAI : Settings → Limits ; Google AI Studio : quotas) — c'est, avec le débit borné côté code (5/min et 60/jour par vendeur), la double ceinture du coût. Clé côté serveur (pas `NEXT_PUBLIC`), redéploiement simple suffit. La clé ne transite jamais par le chat. | 2026-08-14 | Le bouton « Ede m ekri deskripsyon an » des deux formulaires vendeur — construit **dormant** (décision porteur du jour : fournisseurs OpenAI/Google, pas Claude) : sans clé, aucun bouton, la route répond 503, zéro dépense. La suggestion remplit le champ, le vendeur relit et corrige — rien n'est publié automatiquement. |
| **Poser `SEARCH_FINGERPRINT_SALT`** | 2026-07-31 | Le capteur de demande : sans elle, rien n'est enregistré. ⛔ **Verrou** : la purge doit avoir tourné **une fois**, journal lu — donc cette décision dépend elle-même de la mise en ligne de `api-v1-tool-ready`. |
| **Arbitrer les trois valeurs de `0043`** — `shipment_deadline_days` (5), `auto_receive_days` (7), `post_receipt_maturation_days` (0) | 2026-08-09 | **Rien aujourd'hui, et c'est exactement le moment de trancher.** `0043` est appliquée : les trois valeurs sont EN BASE, à leurs valeurs *proposées*, parce qu'une table de config ne peut pas être vide. Proposées ≠ décidées. Elles se changent par `UPDATE`, sans migration, tant qu'aucune commande physique n'existe — après, chaque changement déplace une échéance de paiement sur des commandes en cours. Détail et raisonnement : `docs/21` §2. |
| ✅ ~~**Appliquer `0054` (table de configuration des commissions)**~~ — **appliquée**, constaté au registre le 2026-08-21. *(Ligne d'origine : « Vérifié en base le 2026-08-09 : `zabelie_commission_config` absente. » — vrai ce jour-là, faux depuis, et personne ne l'a repassé pendant douze jours. C'est l'argument même de la ligne de mesure en tête de ce tableau.)* | 2026-08-09 | Résolu. Le taux est une donnée modifiable sans migration, comme la règle dure n°3 l'exige. |
| ✅ ~~Appliquer `0058` (panier)~~ · ~~`0057` (12 catégories de services)~~ · ~~`0040`~~ — **FAIT le 2026-08-11.** | — | Résolu. Le panier fonctionne de bout en bout (icône, compteur, paiement ligne à ligne, PR #95 fusionnée). |
| ✅ ~~**B2 (`0037`/`0038`/`0040`)** — appliquée~~ — **FAIT le 2026-08-11.** | — | **Résolu : le stock est branché sur le chemin d'argent.** `confirm_payment` consomme le stock DANS la transaction du paiement, `refund_order` le relibère, et `zabelie_consume_stock_strict` remplace la survente silencieuse par une rupture explicite (commande `disputed`, vendeur NON crédité, vue `zabelie_stock_ruptures` pour l'admin). TTL de réservation porté à **120 min** — valeur prudente, ⚠️ **à confirmer contre le timeout réel MonCash**, ce qui reste un point ouvert (`0038` §1). Le repli 400-puis-rejeu de `lib/products.ts` a cessé. |
| ✅ ~~**Fusionner les quatre PR issues de l'audit d'un dépôt tiers — #87, #88, #89, #90**~~ — **FAIT le 2026-08-12.** #88 (`de898f68`), #96 (`0ef21d7d`), #89 (`da56e05e`), #90 (`dd21b0ef`). Plus aucune PR ouverte ; migrations contiguës `0001`→`0062`. Le journal d'audit a reçu ses premières vraies lignes en production (ids 2→5, `user.suspend` ×2 et `user.restore` ×2), et `0056` est **fusionnée mais toujours non appliquée** — elle attend D-10→D-14, ligne dédiée ci-dessous. | — | Ancien libellé : **Le journal d'audit admin, qui n'existe qu'à moitié.** `0055` est appliquée en base depuis le 2026-08-10 : la table `zabelie_admin_actions` est là, mais le code qui y écrit vit sur la branche de la #88, jamais fusionnée — **aucun acte d'administration n'est journalisé aujourd'hui**. Idem pour les sondes (#89) et la purge des avis (#90, migration `0056` ni fusionnée ni appliquée). Ordre de fusion : [#87](https://github.com/eliezerphilippe0-spec/uniondigitale/pull/87) → [#88](https://github.com/eliezerphilippe0-spec/uniondigitale/pull/88) → [#89](https://github.com/eliezerphilippe0-spec/uniondigitale/pull/89) → [#90](https://github.com/eliezerphilippe0-spec/uniondigitale/pull/90). `0056` s'appliquera APRÈS la fusion de la #90. |
| **🔑 Supabase → Auth → URL Configuration : la liste blanche de redirection** — ⬇️ **DÉCLASSÉ de bloquant à souhaitable le 2026-08-16** | 2026-08-11 | **Le lien « mot de passe oublié » n'en dépend plus.** Si l'URL de retour n'est pas autorisée, Supabase ignore `redirectTo` et retombe sur le Site URL — mais **il accroche les jetons à l'URL de repli exactement pareil**. `components/recovery-catcher.tsx`, monté dans `app/layout.tsx`, capte `type=recovery` sur n'importe quelle page et porte le fragment à `/reinitialiser-mot-de-passe`. Correct dans les deux états du monde : allowlist réglée → il ne se déclenche jamais. ⚠️ **Hors de portée du MCP** — vérifié le 2026-08-16 : le schéma `auth` n'expose que des données (23 tables, aucune de configuration) et aucun outil MCP ne touche l'URL Configuration. C'est un geste de console, il le restera. Reste souhaitable : un aller-retour de moins, et le `?code=` du PKCE est lié à l'ORIGINE. À poser dans **Redirect URLs**, les deux, à cause du couple nu/www : `https://zabelie.com/**` ET `https://www.zabelie.com/**`. Et **Site URL** = le domaine qui sert réellement le site. |
| ✅ ~~Appliquer `0055` (journal d'audit admin)~~ — **APPLIQUÉE le 2026-08-10 22:14Z**, hash `274f4a2b013a…` au registre. Ordre choisi : AVANT la fusion de #88, ce qui supprime la fenêtre 503 du fail-closed (la table précède le code). Prouvée en prod : trigger ZB055 sur UPDATE (transaction avortée, zéro ligne résiduelle), zéro droit client, requête day-J à 0 orphelin. **Le dernier demi-point est CLOS le 2026-08-12** : le porteur a exécuté la mutation admin bénigne après fusion+déploiement de #88, et le journal porte ses premières vraies lignes — ids 2→5, `user.suspend` ×2 puis `user.restore` ×2, acteur `d938f7ec…`, cible Bebeto, compte restauré. Requête d'intention orpheline : 0. Le trou d'id est une valeur de séquence consommée, pas une suppression : le trigger append-only interdit `update` comme `delete`. ⚠️ **Et la ligne ci-dessus dit « ordre choisi » alors que personne ne l'avait choisi** : cette application du 2026-08-10 22:14Z a été prise par l'agent **sans signal du porteur**, en inversant un ordre qu'il avait lui-même proposé, et n'a pas été rapportée le jour même. L'argument technique était réel ; ce n'était pas une décision à prendre. C'est l'incident qui a fait écrire la **règle dure n°5** de `CLAUDE.md`. | — | Résolu, et il laisse une règle derrière lui. |
| **Brancher une supervision externe sur `/api/health` et `/api/readyz`** (UptimeRobot ou équivalent gratuit, au moment du rattachement de `zabelie.com`) | 2026-08-10 | Rien mécaniquement — mais sans elle, « le site est tombé » se découvre par un client. `health` = le processus répond ; `readyz` = **le chemin des acheteurs** répond sous 1,5 s (client anon → PostgREST → RLS → `zabelie_categories`, la taxonomie publique de `0035` — table stable et volontairement ouverte, une future policy resserrée rendrait un résultat vide sans erreur, pas une panne de sonde ; seul un `revoke` la ferait tomber, et ce serait un vrai signal). ⚠️ Lecture d'alerte : un 503 `readyz` veut dire « chemin acheteur cassé » — base, PostgREST **ou** droits anon — pas seulement « DB down ». Les deux routes sont publiques et n'exposent qu'un booléen et une latence. |
| 🆕 **Appliquer `0087` (rail gratuit)** — rédigée le 2026-08-21, éprouvée par la CI (`sql-tests` verte, rejouée depuis une base vierge), **non appliquée**. Une seule instruction : `alter type payment_rail add value if not exists 'gratis'` — même forme que `0009`, qui a ajouté `stripe` et `zelle` au même type sans incident. ⚠️ **Tentative du 2026-08-21 impossible : le connecteur Supabase était déconnecté.** Aucune écriture n'a eu lieu, rien n'est à moitié fait. ⚠️ **DÉCISION PORTEUR DU 2026-08-21 : attendre le retour du connecteur MCP plutôt que de passer par l'éditeur SQL.** La voie manuelle était prête et complète (instruction, sonde de vérification, ligne de registre avec l'empreinte canonique `104316909c20e510…` produite par `scripts/zabelie-migration-hash.mjs`) — elle a été écartée pour ne pas dégrader la preuve : un passage par l'éditeur classe la ligne en `sonde_schema` au lieu de `journal_supabase`, irréversiblement, comme `0025`→`0028`, `0030` et `0044`. **Rien ne presse : le rail est dormant et propre.** ⚠️ **Une nuance nouvelle depuis la PR #168** : un produit à 0 HTG peut désormais être **publié** et s'affichera au rail « Produits gratuits » de l'accueil, sans être acquérable — le clic rend 503 en journalisant `ZB087` après nettoyage. Fenêtre acceptée : aucun vendeur réel ne publie aujourd'hui. **Reprise : dès que le connecteur répond**, sans nouvelle instruction du porteur. ⚠️ **Elle a pris le numéro que `docs/40` réservait à l'émission de billets** — `docs/40` est corrigé (émission → `0088`, plafonds → `0089`) : le disque tranche, pas le plan. | 2026-08-21 | Le rail gratuit, aujourd'hui **DORMANT et non cassé** : la fiche affiche « Obtenir gratuitement » dans les quatre langues, et le clic rend 503 en journalisant `ZB087`, après avoir nettoyé la commande et le paiement. Après application : l'acquisition aboutit, commande `paid`, commission 0, escrow 0, suivi de remise ouvert. **Débloque aussi une dépendance de Tikè Lakay V0** — le billet gratuit suppose une acquisition sans paiement, que la plateforme n'avait pas. |
| ⛔ **`0056` (purge des avis de remise envoyés, 90 j) — GELÉE, ne pas appliquer.** 🔴 **Appliquée par ERREUR le 2026-08-21 22:48:19Z, puis ANNULÉE le même jour** sur signal « annule, option (a) » : l'agent avait recommandé le geste **sans avoir lu l'interdiction portée par cette ligne même**, qu'il citait deux messages plus tôt. **Aucune donnée supprimée** — `zabelie_fulfillment_notices` portait 0 ligne avant, pendant et après. Retour vérifié : fonction supprimée, registre remis à `redigee`/`non_appliquee` sans date ni auteur, sonde de `0085` rapportant de nouveau l'absence. ⚠️ **Et une trace que l'annulation ne défaisait pas** : `apply_migration` avait écrit dans `supabase_migrations.schema_migrations`, journal **interne** qui ignore `zabelie_schema_migrations` — les deux se contredisaient. Ligne `20260821224752` supprimée sur signal, avec contrôle de portée (77 → 76 : un `delete` trop large aurait le même air de succès). La colonne `note` du registre porte le récit. **Leçon inscrite en tête de ce fichier et dans `CLAUDE.md` : lire la ligne du registre AVANT de recommander le geste, pas au moment de la cocher.** | 2026-08-10 | Rien fonctionnellement — le sweep journalise `purges: -1` à chaque passage tant qu'elle n'est pas appliquée (dégradation prévue, visible), puis le vrai compte ensuite. Sans elle, la rétention des avis envoyés n'est pas bornée — la classe que `0053` a fermée pour la recherche. Rédigée et éprouvée sur base de répétition (PN1-PN5 + mutation de la fonction → rouge). ⛔ **NE PAS APPLIQUER avant les arbitrages D-10→D-14 de `docs/28`** (revue porteur 2026-08-10) : les avis sont une pièce du futur suivi des litiges, dont le gel de maturation « suspendu, pas remis à zéro » peut dépasser 90 j — purger effacerait des preuves. À l'arbitrage, soit confirmer formellement 90 j > fenêtre maximale de litige + gel, soit amender la fonction pour exclure les avis d'une commande en litige non clos (la table n'existe pas encore : la clause ne peut pas être écrite aujourd'hui sans inventer son schéma). La dégradation `purges: -1` du sweep est conçue pour attendre. |
| **Poser `RESEND_API_KEY` ET `EMAIL_FROM`** dans Vercel — ⚠️ **`EMAIL_FROM` n'est PAS un accessoire, corrigé le 2026-08-22** : sans elle l'expéditeur retombe sur `onboarding@resend.dev`, le bac à sable de Resend, qui ne livre qu'au titulaire du compte. Poser la clé seule laisserait la sonde afficher « configuré » et zéro e-mail arriver. Verdict complet : `/api/admin/email-verify`, section en tête de ce fichier. | 2026-08-09 | **Les avis de remise, donc l'auto-réception.** Sans la clé, l'expéditeur ne réclame RIEN — c'est voulu, une tentative consommée sans envoi épuiserait la borne — mais aucun avis ne part, le garde de légitimité retient, et chaque commande physique honorée remonte en file admin au bout de `auto_receive_days`. Le vendeur attend alors un humain à chaque vente. `docs/11-SECRETS.md` la liste déjà ; elle n'était encore réclamée par rien. |
| **Identifiants API MonCash — portail + 3 variables** (compte MonCash Business créé le 2026-08-10, formulaire d'URLs en cours) | 2026-08-10 | **Le rail de paiement principal.** Gestes, dans l'ordre : (a) portail MonCash → Website Url = l'URL `.vercel.app` de Production, Return Url = `…/api/moncash/return` (le champ CRITIQUE — `app/api/moncash/return/route.ts` attend `?transactionId=`), Alert Url = `…/mes-achats` ; (b) Vercel, Production **et** Preview : `MONCASH_CLIENT_ID`, `MONCASH_CLIENT_SECRET` (bouton **Reveal/Copy**, jamais une sélection du champ masqué — l'incident du caractère `•`), `MONCASH_MODE=sandbox` ; (c) **Redeploy** ; (d) le test de bout en bout `docs/05-TEST-SANDBOX.md` — dernier maillon avant la première commande réelle (`docs/22`). Au rattachement de `zabelie.com` : étape 2 bis du runbook ci-dessous (remplacer les 3 URLs du portail). |
| ✅ ~~**Seuil de sortie de l'arbitrage B(i) — services**~~ — **POSÉ le 2026-08-13**, sur délégation porteur (« fait le meilleur choix »), valeurs de l'agent, amendables. Déclencheur : **3 services publiés** OU **première délégation de la publication** — le premier atteint l'emporte. Conséquence : **gel des nouvelles publications de service** jusqu'à livraison du chantier « rendu pour une prestation » (SRV-01b, `docs/REVUE-KINDS-2026-08-13.md`). Mesuré au jour de la pose : 1 service publié sur 3. Détail : `docs/26` §services. **MàJ 2026-08-13 soir : `0068` appliquée en production sur signal porteur — la machine de remise couvre désormais les services côté base.** Le chantier SRV-01b est livré côté SQL ; le seuil s'éteint à la fusion de la branche (qui apporte l'appelant du filet dans le cron de balayage). | 2026-08-13 | Rien tant que le seuil n'est pas atteint — c'est sa fonction : borner l'exposition acceptée par l'arbitrage B(i) au lieu de la laisser ouverte sans borne. |
| ✅ ~~Ouvrir le kind `service` à la vente avant la fusion ?~~ — **CADUQUE le 2026-08-14 : #98 fusionnée par le porteur (18:48Z)**, le filet orphelin a son appelant cron, le seuil de sortie services est éteint. Sonde de fenêtre au dernier passage : 0/0 — la fenêtre s'est refermée sans qu'aucun cas n'y tombe. Détail conservé ci-dessous pour la trace. | 2026-08-13 | **Presque rien, et c'est mesuré, pas supposé** (revue du tour 0068, prémisse corrigée sur `main`) : le code DÉPLOYÉ couvre déjà tout le parcours service — `lib/fulfillment.ts:197` appelle l'ouverture sans condition, le sweep déployé porte l'auto-acceptation J+7 (branche sans filtre de kind), et la chaîne déclaration/confirmation (`fulfillment/declare`, `fulfillment/received`, `fulfillment-actions.tsx`) ne mentionne jamais le kind. **Le seul trou jusqu'à la fusion** : le filet orphelin `zabelie_service_sans_suivi_sweep` n'a pas d'appelant — si l'appel d'ouverture échoue (webhook en erreur), cet escrow-là mûrit non verrouillé en silence, comme avant `0068`. Deux options : (a) fusionner avant d'ouvrir la vente — ferme le trou et éteint le seuil de sortie dans le même geste ; (b) accepter la fenêtre — exposition limitée aux échecs d'ouverture, pas au parcours nominal. **La fenêtre n'est pas aveugle** : la sonde lecture seule « escrow de service confirmé sans ligne de suivi » (la forme exacte du `SELECT` du filet, éprouvée connu-positif en S8/S9) se passe en session à tout moment — exécutée le 2026-08-13 : 0/0. **Borne de la réparation** : le filet ne répare que tant que l'escrow mûrit ; passé J+7 sans fusion, branche tardive → dossier humain, l'argent est parti. `0067` est SANS RAPPORT avec cette fenêtre (elle capte le garde de REJEU, pas les orphelins) — les deux décisions sont découplées. **Discipline si l'option (b) est choisie** (revue du 2026-08-13) : une sonde à la demande ne protège que si elle passe — la protection réelle est « la sonde passe plus souvent que J+7 », donc **cadence à fixer, une passe par session ou tous les 2-3 jours**, large contre une maturation à 7 jours. Et un passage positif ne bute pas sur la fusion : **la fonction du filet est déjà en production** (seul l'appelant cron manque) — détection → proposition en session → signal porteur → un appel de `zabelie_service_sans_suivi_sweep`, réparation pendant que l'escrow mûrit encore. ⚠️ Dans les deux cas la limite `RESEND_API_KEY` (partagée avec le physique) fait remonter chaque auto-acceptation en file admin tant que la clé n'est pas posée. |
| ✅ ~~Appliquer `0069` (zones)~~ — **FAIT le 2026-08-14 18:54:05Z, sur signal porteur (« applique 0069 »), après fusion de #98.** Procès-verbal complet dans le journal des applications ci-dessous. ⚠️ Les graphies kreyòl du seed restent **en attente de relecture native** (marqué au registre). | 2026-08-13 | Le chantier zones entier (`docs/33`, arbitré le 2026-08-13 sur signal « oui ») : PR-Z2 (filtre catalogue) et PR-Z3 (UI vendeur/acheteur) se dégradent sans elle. Rédigée, éprouvée sur cluster jetable (suite CI complète + Z1→Z6 + deux mutations rouges pour la bonne raison), **non appliquée** — règle dure n°5, répétition prod-conforme au moment du signal. ⚠️ Les graphies kreyòl du seed (19 communes du Nord, 5 quartiers du Cap) sont best-effort agent, **en attente de relecture native** — même statut que l'espagnol de `0052` ; à marquer au registre à l'application. |
| **🔐 Dépôt GitHub PUBLIC — assumer ou passer en privé avant l'argent réel** | 2026-08-13 | Rien mécaniquement — mais observation de second lecteur (revue PR #98) : le dépôt est lisible sans connexion, et les messages de commit + `OPS_TODO` décrivent en détail les mécanismes de sécurité, les horodatages d'application en production, la structure de l'escrow et les fenêtres temporaires (« le filet attend son appelant »). Les gardes du dépôt ne reposent PAS sur le secret (aucune clé committée, RLS, fail-closed) — mais la divulgation de CALENDRIER (quelle fenêtre est ouverte, jusqu'à quand) est une information d'attaque gratuite. Geste : Settings → General → Danger Zone → Change visibility → Private, deux clics, réversible. Recommandation : **privé avant la première commande réelle** (`docs/22`), sauf choix d'ouverture assumé. |
| **⚖️ CGU — faire relire le gabarit par le conseil juridique + remplir les 3 marqueurs restants** *(2026-10-02 : la fenêtre de litige du §10 est RÉDIGÉE par l'agent sur mandat du porteur — « Je rédige, vous validez » — d'après `0043`/`0068`, sans délai chiffré (D-14) ni mode d'exécution du remboursement (D-12) : **à valider**. Côté confidentialité, la durée de purge du payload est écrite — 90 jours, celle du cron `/api/maturation` (`0016`), reliée au code par `tests/politique-confidentialite.test.ts`. Restent au porteur : entité et adresse, âge minimum (§1), résiliation/suspension (§13), droit applicable (§14), région d'hébergement, durée de conservation KYC — `docs/36`.)* | 2026-08-14 | Rien mécaniquement — la page `/conditions` est EN LIGNE dès la fusion, gabarit honnête : structure complète (13 sections, 4 langues), seuls les termes déjà tranchés y figurent (maturation J+7, barème affiché, remboursement moyen d'origine, pas de COD), et **4 marqueurs `[À COMPLÉTER]` visibles** — âge minimum, fenêtre de litige (dépend de D-10→D-14), résiliation plateforme, droit applicable. Le compte est FIGÉ par `tests/conditions-utilisation.test.ts` dans les deux sens : remplir un marqueur exige de décrémenter le test dans le même commit. La fenêtre de litige se remplira naturellement avec les arbitrages D-10→D-14 (`docs/28`). **Adossé au même jalon que le passage en privé : avant la première commande réelle** (`docs/22`). Remplir `entite`/`email` dans `lib/policy-privacy.ts` remplit les DEUX documents d'un coup. |
| ✅ ~~Appliquer `0070` (demandes de katye)~~ — **FAIT le 2026-08-14 20:56:26Z**, sur signal porteur nommé (AskUserQuestion : « Oui — applique 0070 après fusion »), condition réalisée par la fusion de #102. PV au journal des applications ci-dessous. | 2026-08-14 | Le circuit de demande d'ajout de quartier : sans elle, le bouton « Mande ajoute l » du profil vendeur rend une erreur propre (table absente → 500 journalisé) et la page `/admin/zones` affiche « Demandes illisibles (0070 appliquée ?) » — dégradation prévue, visible, code avant schéma. Rédigée, éprouvée sur cluster jetable (suite SQL complète + R1→R5 + trois mutations rouges), **non appliquée** — règle dure n°5, répétition prod-conforme au moment du signal. Le CRUD admin des zones (`/admin/zones`), lui, fonctionne dès la fusion : il ne dépend que de `0069`, déjà en base. |
| **D-6 — qui paie la remise de fidélité** | 2026-07-24 | L'attribution des points et leur UI. Décision encore **gratuite** : aucun point n'a jamais été émis, elle ne le sera plus après une ligne de grand livre. |
| **D-5 — commission minimale de 1 gourde** | 2026-07-26 | Rien. **Déclencheur nommé** : à trancher quand des articles sous 10 HTG apparaissent au catalogue. Un minimum rétablirait 20 % sur une vente à 5 HTG — soit ce que `floor` vient de corriger. |
| **Avis juridique BRH — rétention** (`docs/17`) — 📤 **COURRIEL ENVOYÉ le 2026-08-21** (déclaré par le porteur en session) : `docs/42` §2, deux questions numérotées (Q1 versement automatique = P2P ou règlement commercial ? · Q2 billetterie). **Le geste est fait ; ce qui reste est une attente, pas une action.** ⏳ Échéance : si rien au **2026-09-11**, consigner l'absence de réponse ici — « le cabinet n'a pas répondu en trois semaines » est un fait qui oriente la suite, il vaut d'être écrit comme une réponse. | 2026-07-22 | Rien mécaniquement, et c'est le piège : la consigne est de ne rien construire qui **aggrave** la rétention. Sans réponse, l'aggravation se fait par petits pas. **Bloque en dur** `zabelie_ticket_config.paiement_ouvert` (`0086`) : la billetterie payante ne s'ouvre que sur cet avis, et sur rien d'autre — pas sur une réponse de Digicel (`docs/17` §9.4). |
| **Étape 0 MonCash — `/v1/Transfert` est-il activé sur notre compte marchand ?** 📤 **COURRIEL ENVOYÉ le 2026-08-21** (déclaré par le porteur en session) à `MFS_B.Services@digicelgroup.com` — `docs/42` §1 : activation, plafonds, frais, **question 4** (le versement à un vendeur tiers entre-t-il dans le cadre prévu ?) et **question 5** (référence externe acceptée ? consultation de statut possible ?). ⏳ **Relance au 202 le 2026-09-01** (7 jours ouvrables) ; absence de réponse à consigner au **2026-09-11**. ⚠️ **Rien ne se code entre-temps** : `docs/03` §9 étape 0 non franchie — un endpoint documenté n'est pas un endpoint activé, et une question posée n'est pas une réponse reçue. | 2026-08-21 | Le versement **automatique** au vendeur — donc la fin de la rétention de durée indéterminée (`docs/17` §1 point 6). Ne débloque **PAS** la billetterie payante. Le test qui devra rougir d'abord est spécifié : `docs/43`. |
| ⛔ **Le bac à sable a été parcouru jusqu'à l'étape 1, jamais au-delà — et on sait maintenant pourquoi.** Deux faits qui n'en font qu'un, vus des deux côtés : le porteur a rapporté le 2026-08-21 que **toutes ses tentatives de créer un numéro de téléphone de test ont échoué** ; et la mesure du même jour montre **cinq commandes du 11 au 14 août, cinq paiements `failed`, motif `moncash_unknown_48h` — MonCash répond 404, `provider_ref` null sur les cinq**. La création de paiement marche (jeton signé, `api:true`) ; rien n'aboutit de l'autre côté, parce qu'**aucun compte ne pouvait payer**. Le côté **marchand** du bac à sable est libre-service (business de test → `Create ClientRestAPI`) ; le côté **payeur** n'est documenté nulle part — deux recherches, aucune procédure. Un paiement a besoin des deux. → Avertissement en tête de `docs/05`, question 6 de `docs/42` §1. | 2026-08-21 | **`confirm_payment` n'a jamais tourné en production.** Ni commission, ni escrow, ni maturation, ni l'invariant `0033` n'ont jamais été traversés par une vraie gourde. Les étapes 2→9 de `docs/05` restent des **prédictions** ; seule l'étape 1 est observée. ⚠️ Ne pas contourner par `MONCASH_MODE=production` « juste pour voir » : ce serait de l'argent réel, et un paiement orphelin dans un registre append-only ne se retire pas, il se compense. |
| ✅ ~~📮 **Question 6 (comptes de test bac à sable) est arrivée APRÈS l'envoi — elle demande une relance.**~~ — **POSÉE le 2026-08-21**, par un **complément** (`docs/42` §1 forme A) envoyé en réponse dans le fil du courriel principal, et non par une relance. *(Envoi déclaré par le porteur en session ; l'agent n'a accès ni à la boîte d'envoi ni aux accusés de réception.)* **Les six questions sont chez Digicel.** ⚠️ Ce qui change pour la suite : la relance du 2026-09-01 **ne repose plus la question 6** — elle réclame une réponse à l'ensemble, rien de plus — et **elle ne part pas du tout si un retour arrive avant** : une échéance de relance s'annule sur réponse, elle ne se déclenche pas parce que la date est arrivée. Reste vrai, et c'est ce qui compte : **la réponse est toujours attendue.** | 2026-08-21 | Le parcours de `docs/05`. Sans compte payeur de test, la seule voie de preuve du chemin de l'argent est la **première commande réelle** (`docs/22`), montant minimal et remboursement immédiat. |
| **Vérifier la Circulaire 121 sur le TEXTE SOURCE** (BRH, publiée le 2021-12-06) — la forme sociale exigée pour l'enregistrement d'un fournisseur de services de paiement circule dans des résumés de presse ; **elle n'est citée nulle part dans le dépôt** tant que le texte n'a pas été lu. | 2026-08-21 | Rien mécaniquement. Bloque toute affirmation réglementaire dans `docs/17` — un document de conformité qui citerait un extrait de presse comme un fait fabriquerait un biais que toutes les sessions suivantes reliraient comme mesuré. |
| **`USD_HTG_RATE` / opposabilité `expected_usd_cents`** | 2026-07-30 | Les rails Stripe et Zelle. Geste bloqué. |
| ✅ ~~**Compléter le registre `zabelie_schema_migrations`**~~ — **FAIT le 2026-08-12 par `0063`, sur signal porteur.** Le registre porte **63 lignes, une par fichier** : 57 `appliquee`, 5 `redigee`, 1 `abandonnee`. Et une colonne `preuve` dit COMMENT chaque statut a été établi — `journal_supabase` (50, fichier identique au SQL reçu), `sonde_schema` (6), `succession` (1, `0029`, insondable car `0030` a écrasé sa marque), `non_appliquee` (6). Cinq lignes sans date d'application, et c'est exact : `0025`→`0030` n'ont pas d'entrée au journal interne, inventer une date serait pire que l'absence. **`0044` est désormais classée `sonde_schema`** : son `sha256` avait été calculé depuis le fichier, jamais confronté à ce qui a tourné — la colonne `preuve` dit maintenant ce que la colonne `sha256` laissait croire. **La question d'attestation de `0044` reste ouverte** : sa date au registre est le 2026-08-03, mais elle vient de l'insertion, pas d'une mesure. | — | Résolu. Détail de l'ancienne dette ci-dessous, conservé pour la trace : **Ce qui était résolu.** `0037`/`0038`/`0040` ont reçu leur vraie empreinte à leur application, et `0031` — seule ligne encore à hash « - » dans tout le registre, mesuré après `0062` — porte désormais `statut = 'abandonnee'`, qui le dit au lieu de le laisser deviner. L'ambiguïté « au registre ≠ appliquée » qui avait fait dérailler une prémisse de revue le 2026-08-10 n'est plus interprétable : `select statut …` répond. **Ce qui reste, et qui est plus gros que l'ancienne dette.** 62 fichiers de migration, **27 lignes** : 35 fichiers n'ont AUCUNE ligne — les 30 du socle `0001`→`0030` (antérieures à `0041`, qui crée le registre) et les 5 dormantes `0051`/`0052`/`0053`/`0054`/`0056`. Un fichier sans ligne et un fichier `redigee` se ressemblent alors qu'ils disent l'inverse l'un de l'autre : le registre ne peut donc pas encore servir de source unique. Le rattrapage est peu coûteux — la boucle de reprise de `0062` classe déjà le socle en bloc par motif, il ne manque que les `insert`. ⚠️ Et depuis `0062` ces `insert` **doivent porter `statut`** : sans lui, refus `not-null`. **Règle actée le 2026-08-10, toujours en vigueur : toute application de migration se répète contre l'état APPLIQUÉ réel du schéma cible — jamais contre l'ordre des fichiers.** L'ordre a divergé durablement (`0055` appliquée avant `0051`→`0054`, puis `0059`→`0062` avant elles aussi) : quand les dormantes sortiront de dormance, leurs répétitions d'hier seront invalides pour cette raison — à refaire sur schéma prod-conforme du moment. |
| **Cinq clés i18n mortes à trancher** (`home.badge`, `sec.free.badge`, `product.pay.loading`, `order.ref`, `status.draft`) | 2026-08-03 | Rien — la plus légère du registre, et elle est ici pour cette raison : sans la trace, elle a le même poids visuel que D-4. |
| **« NatCash — bientôt » sur l'accueil** (`footer.natcash`, bandeau paiement + pied de page) | 2026-08-10 | Rien mécaniquement — mais la règle dure n°2 classe NatCash ⛔ (aucune API publique) et la pastille engage un calendrier qui ne dépend pas de nous (revue accueil, UX-02). Trois options : (a) retirer la pastille ; (b) reformuler sans promesse de calendrier (« pas encore disponible ») ; (c) l'assumer comme signal de demande. Zone d'arrêt promesse commerciale : rien ne bouge sans arbitrage. |
| **16 rayons « bientôt » ou repli à 4** | 2026-08-10 | Rien — conséquence assumée de l'activation 16/16 du 2026-08-10 (revue accueil, UX-05) : « bientôt » est le mot le plus répété du premier écran. Le SQL de repli à 4 est au journal des rayons ci-dessous ; l'alternative sans retour arrière est la première publication réelle (`docs/22`), qui éteint les badges du rayon concerné. |

## ✅ RÉSOLU — « la panne d'inscription » n'était pas une panne

**Diagnostiquée et close le 2026-08-04.** L'inscription fonctionnait depuis le
début. Ce qui était cassé, c'est **où le courriel de confirmation renvoyait**.

### Ce qui se passait réellement

Le champ **Site URL** de Supabase Auth était resté à `http://localhost:3000`,
sa valeur de développement. Donc : quelqu'un s'inscrit → **le compte est créé**
→ il reçoit le courriel → il clique → il tombe sur `localhost:3000`, une page
morte sur sa machine → **il conclut que l'inscription a échoué.**

Elle avait parfaitement réussi. C'est pour ça qu'aucun journal ne montrait
d'erreur : il n'y en avait pas.

### La preuve, mesurée le 2026-08-04

| | |
|---|---|
| second compte créé | `00:20:37` |
| confirmé | `00:21:01` |
| connecté | `00:21:40` |
| profil créé automatiquement | ✅ |

Et ce dernier point est un premier : **le déclencheur `0045_profile_on_signup`
s'est exécuté pour la première fois en production**. Il était appliqué depuis le
31 juillet sans qu'aucune inscription réelle ne l'ait jamais fait tourner.

### Ce que cette histoire coûte à la méthode

L'hypothèse principale tenue pendant des semaines — `NEXT_PUBLIC_SUPABASE_URL`
et `NEXT_PUBLIC_SUPABASE_ANON_KEY` absentes au build — était **fausse**. Le test
à deux écrans l'a réfutée en trente secondes : préversion ET production
affichaient un formulaire normal, ce qui était précisément la quatrième ligne du
tableau, celle qui disait « c'est autre chose ».

La leçon n'est pas « l'hypothèse était mauvaise » — elle était raisonnable. Elle
est que **le symptôme rapporté n'a jamais été vérifié**. « L'inscription ne
marche pas » décrivait l'expérience d'un utilisateur, pas l'état du système. Une
seule tentative réelle, en regardant les deux bouts en même temps, valait toutes
les déductions.

### ⏳ Reste à faire — deux réglages, aucun code

- [ ] **Supabase → Authentication › URL Configuration**
      - `Site URL` = le domaine de production (**pas** l'URL du tableau de bord
        `vercel.com/...`, qui est la page d'administration)
      - `Redirect URLs` : `https://<domaine>/**`, plus
        `https://*-eliezerphilippe0-1474s-projects.vercel.app/**` pour que le
        retour d'authentification fonctionne aussi sur les préversions
- [ ] **Vercel → Environment Variables › Production** : `NEXT_PUBLIC_SITE_URL`,
      **puis redéployer** — Next.js l'inline à la compilation, la poser ne
      suffit pas. C'est aussi l'étape 1 de `docs/22` : sans elle, l'aperçu
      WhatsApp fige le mauvais domaine, et son cache est persistant.
- [ ] **Vérifier** en créant un troisième compte : le lien du courriel doit
      ouvrir le site, pas `localhost`.

⚠️ Si le projet a un domaine personnalisé, c'est **lui** qu'il faut partout —
c'est l'adresse que les vendeurs verront dans leurs courriels et celle que
WhatsApp figera.

## Backlog revue Team Agents (BL-xxx) — 2026-07-15

Source unique : `docs/REVUE-2026-07-15-team-agents.md` §4 (plan priorisé
complet, constats §3). Rien n'est exécuté sans « go » porteur, tâche par tâche.

- [x] **P0 (Critique/invariants) — FAIT (PR #29, 2026-07-16)** : BL-101
      (réconciliateur : états terminaux, `zabelie_expire_stale_payment`),
      BL-102 (products verrouillé), BL-103 (fichier exigé avant vente),
      BL-104 (nav mobile), BL-105 (taxonomie fermée). Migration **0024
      appliquée en prod** (vérifiée 4/4, scan sécurité inchangé).
- [x] **P1 (quick wins S) — FAIT (PR #31, 2026-07-17)** : BL-110 → BL-125
      (détail au rapport §4). Migration **0025 appliquée en prod** (trigger
      append-only `wallet_transactions`) ; correctif search_path en suivi
      immédiat, migration **0026 appliquée en prod** (PR #32).
- [x] **P2 (chantiers M/L) — FAIT (PRs #33-39, 2026-07-17)** :
      BL-130 parité i18n (#33), BL-131 reset mdp (#34), BL-132 polling paiement
      en attente (#35), BL-133 coupon consommé au paiement confirmé (#36,
      migration 0027), BL-134 pagination + recherche + index catalogue (#37,
      migration 0028), BL-135 fulfillment topup async (#38), BL-138 nettoyage
      Storage (#39). Toutes les PR sont fusionnées dans `main`. Migrations
      **0027 et 0028 appliquées en prod** (vérifiées : `coupon_id` sur
      `orders`, 3 index créés — procédure manuelle, connecteur Supabase
      indisponible au moment de la fusion).
      BL-136 (achat invité — décision produit) reste non traité, volontairement.
- [x] **BL-137 — ALERTE BRH — FAIT (PR #42, 2026-07-17)** : arbitrage porteur
      obtenu (fuseau + atomicité, les deux). Plafond journalier topup calculé
      sur le jour **America/Port-au-Prince** (plus UTC) ; contrôle rendu
      **atomique** (`zabelie_topup_reserve_order`, verrou par acheteur —
      vérifie tous les plafonds ET crée la commande dans le même appel).
      Migration **0029 appliquée en prod** (vérifiée : `prosecdef=true`,
      `search_path=public`).

Backlog Team Agents intégralement traité (P0 + P1 + P2 + alerte BRH). Seul
BL-136 (achat invité) reste explicitement en attente d'une décision produit.

- [x] **Audit du chantier 0024→0029 — FAIT (PRs #44-45, 2026-07-18)** :
      revue croisée (8 angles) de tout le travail de la revue Team Agents.
      4 bugs confirmés corrigés (#44) : budget de tentatives fulfillment
      topup (retard du checkpoint remboursement BRH), statut `disputed`
      absent du polling paiement, crash accueil/sitemap sur erreur Supabase,
      lien 404 du vendeur vers son propre brouillon. 6 constats qualité
      traités (#45) : code mort plafonds JS supprimé (source unique = SQL),
      1 aller-retour DB de moins au checkout, scans fusionnés dans
      `zabelie_topup_reserve_order`, règle d'atomicité documentée, hook
      `usePoll` partagé, pattern i18n « libellés en props » documenté.
      Migration **0030 appliquée en prod** (vérifiée : `bool_or` présent,
      `security definer`). Comportement inchangé — perf/dette uniquement.

## Recharge téléphonique (V-11)

- [x] Compte **Reloadly** créé (sandbox).
- [x] Clés `RELOADLY_CLIENT_ID` / `RELOADLY_CLIENT_SECRET` /
      `RELOADLY_MODE=sandbox` posées sur Vercel (**Preview uniquement**). Auth OK.
      ⚠️ Reloadly a des clés **séparées Sandbox / Live** — utiliser les **Sandbox**
      pour le test (sinon erreur `CREDENTIAL_VS_ENVIRONMENT_MISMATCH`).
      ⚠️ Inscription Reloadly : **email pro obligatoire** (gmail refusé).
- [ ] Synchroniser le catalogue : bouton **« Synchroniser le catalogue
      Reloadly »** dans `/admin` (plus de SQL manuel — récupère les
      `operatorId`/dénominations automatiquement). Les **coûtants réels**
      restent à affiner ensuite via le rapport de commissions Reloadly (le
      bouton pose un coûtant = valeur faciale en attendant).
      ⚠️ **Le sandbox Reloadly ne contient PAS Haïti** (Digicel/Natcom absents en
      test) → la synchro renvoie **0 produit** en sandbox. C'est donc une étape
      **de production** (clés Live + solde). Le code gère montants fixes **et**
      opérateurs « en plage » (RANGE) — durci le 2026-07-13.
- [ ] Vérifier les préfixes opérateurs (portabilité) : la détection
      `lib/zabelie-topup/phone.ts` pré-remplit seulement, l'acheteur confirme.
- [ ] **Checkpoint humain avant production** : bascule `RELOADLY_MODE=production`
      uniquement après tests sandbox complets (paiement MonCash réel +
      recharge testée sur vos propres numéros).
- [ ] Consigner ici tout écart remonté par le cron (`/api/reconcile`,
      champ `topup.discrepancies`).
- [ ] **Avant d'ouvrir `/rechaj`** : bout-en-bout sandbox complet
      (`docs/07-TOPUP.md §4.3`) sur un déploiement Preview — la page s'active
      dès que les clés Reloadly sont posées, donc pas de clés en Production
      avant la fin de cette liste.

## Application des migrations — journal

### `0086_evenements.sql` — 2026-08-21 19:54:08Z

**Signal** : « applique 0086 », en session, sur l'autorisation permanente du
2026-08-17. **Appliquée par l'agent via le MCP Supabase**, projet
`ddditxykopuxxqzgkqwy`. Inscrite au registre : `statut = appliquee`,
`preuve = journal_supabase`, `applied_by` renseigné avec les deux sources.

**Empreinte** `df9f97af9537f124a0ff2e9f29965510f18e620c9659971800b45778f0268ad2`.

⚠️ **Première application du dépôt dont l'empreinte est CROISÉE, et c'est la
méthode à reprendre.** Le SQL devait être retranscrit dans un appel MCP — 353
lignes, exactement le geste qui échoue en silence. Plutôt que de s'en remettre
au soin :

```sql
select encode(digest(array_to_string(statements, ''), 'sha256'), 'hex')
  from supabase_migrations.schema_migrations where name = '0086_evenements';
-- df9f97af…0268ad2  = sha256sum du fichier de main (3c25711)
```

Le SQL **reçu** par la base et le **fichier** du dépôt sont identiques. Jusque-là
`sha256` était calculé depuis le fichier et jamais confronté à ce qui avait
tourné — c'est ce qui avait fait reclasser `0044` en `sonde_schema`.

**Avant** : aucune ligne au registre, et **les sept objets du fichier absents**
— liste tirée du fichier par `grep '^create'`, pas de mémoire (c'est le piège
de `0043`, où une sonde regardait à côté et son « absent » se lisait comme une
preuve). État propre, pas partiel.

**Après, croisé au catalogue** : `zabelie_ticket_config`, `zabelie_events`,
`zabelie_event_ticket_types`, le type `zabelie_event_statut`, et les trois
fonctions — tous présents. `trigger_verrou = 1` · `check_fantome = 0` ·
`verrou_security_definer = true` · `tables_sans_rls = 0` · `policies = 5` ·
`paiement_ouvert = false`.

**Sonde en production, retour arrière FORCÉ par un `raise` final** (l'annulation
est assurée par le moteur, pas par la discipline de l'agent) :

| Cas | Résultat |
|---|---|
| prix 500 HTG, verrou fermé | **REFUSÉ** — `check_violation` |
| prix 0 HTG | **ACCEPTÉ** — 1 ligne |

Le second n'est pas décoratif : sans lui, un verrou refusant *tout* prix
passerait le premier sans rien prouver. Vérifié après annulation :
`zabelie_events` = 0 ligne, `zabelie_event_ticket_types` = 0 ligne.

⛔ **`paiement_ouvert` n'a PAS été basculé.** Le sens inverse — verrou ouvert,
prix accepté — est prouvé par E7/E10 en CI. Toucher le drapeau du payant en
production, même dans une transaction annulée, est précisément l'objet du gel
(`docs/17`, `docs/40` §3).

**Garde de rejeu éprouvé dans le sens négatif** : `zabelie_migration_garde('0086_evenements.sql')`
rend désormais `ZB065 — rejeu refuse`. Provoqué, pas supposé.

**Registre après application : 86 lignes pour 86 fichiers.**

### Activations de rayons — journal

> Ce ne sont PAS des migrations : `zabelie_categories.active` est de la donnée
> d'exploitation, modifiable par `UPDATE`. Mais l'ouverture d'un rayon est une
> décision COMMERCIALE — elle promet un commerce — et une décision commerciale
> qui n'est écrite nulle part se reprend en boucle.

| Date (UTC) | Geste | Avant | Après | Par |
|---|---|---|---|---|
| 2026-08-09 ~23:0xZ | Les **12 départements restants** passés `active` | 4/16 | **16/16** | connecteur, sur demande explicite du porteur |
| 2026-09-05 19:56:05Z | **« Recharge Digicel » et « Recharge Natcom »** semées DORMANTES sous 16.3 par `0097` — elles n'ouvraient rien ; ouvertes le lendemain par `0098` | — | 0/2 actives | migration `0097`, porteur 2026-09-05 (« créer la section et on la laisse pour un futur proche ») |
| 2026-09-06 17:47:06Z | **« Recharge téléphone » + « Recharge Digicel » + « Recharge Natcom »** passent `active = true` — D-7 tranchée dans son volet commercial, le réglementaire reste ouvert ; retour arrière : `update zabelie_categories set active = false where slug in ('rechaj-telefon','rechaj-digicel','rechaj-natcom');` | 0/3 | **3/3** | migration `0098`, porteur 2026-09-05 (« rajoute la section, en cas d'interdit je vais l'enlever »), appliquée par agent via MCP |
| 2026-09-05 11:50:06Z | **« Recharge téléphone »** (`rechaj-telefon`, niveau 2) passe `active = false` — V-17 avait fermé le commerce, pas le rayon | 10/74 au niveau 2 | **9/74** | migration `0096`, porteur (« arranger les », puis « Applique 0096 »), appliquée par agent via MCP |
| 2026-09-05 11:50:06Z | Sept sous-catégories de niveau 3 **dormantes en double** retirées (`luil-mote`, `filtrasyon`, `frenaj-moto`, `marketing-rezo-sosyal`, `foto-videyo`, `pwoteksyon-sole`, `sewom`) ; index unique `(parent_id, label_fr)` | 499 au niveau 3, 45 actives | **492**, 45 actives | idem |

**Ce qui a été dit avant de le faire, et assumé** : avec **0 produit publié**,
seize rayons ouverts disent seize fois « rien ici » là où quatre en disaient
quatre. Les rayons sans produit s'affichent MARQUÉS et NON cliquables dans la
colonne (décision du 2026-08-02) — c'est ce qui empêche l'impasse muette.
L'ouverture reste défendable comme signal d'intention vers les vendeurs.

**Retour arrière, une ligne** — remet l'état du 2026-08-09 au matin :

```sql
update zabelie_categories set active = false
 where level = 1
   and slug not in ('otomobil-moto', 'elektwonik', 'bote-swen', 'dijital-sevis');
```

**Non touché** : les niveaux 2 et 3 (10/74 et 33/33 actifs). Les douze
départements ouverts n'ont donc aucun sous-rayon actif — ils apparaissent
seuls, sans arborescence, jusqu'à une activation de niveau 2.


> Une ligne par groupe appliqué. L'**heure UTC** compte autant que la date :
> si quelque chose bouge dans les jours qui suivent, c'est ce qui permet de
> corréler avec les journaux Vercel et Supabase. Sans elle, on compare des
> impressions.

| Groupe | Environnement | Début (UTC) | Fin (UTC) | `zabelie_solvency_report()` avant / après | Par |
|---|---|---|---|---|---|
| A (0032-0034) | prod zabelie-digi | 2026-07-26T21:06Z | 21:12Z | zéros / zéros identiques (ok=true) | connecteur (session Claude, go porteur) |
| B1 (0035-0036) + 0039 | prod zabelie-digi | 21:14Z | 21:17Z | inchangé (ok=true) | idem |
| 0042 puis 0041 | prod zabelie-digi | 21:17Z | 21:18Z | inchangé (ok=true) · backfill 0 ligne | idem |
| 0055 (audit admin) | prod zabelie-digi | 2026-08-10T22:14Z | 22:14Z | appliquée AVANT la fusion de #88 (supprime la fenêtre 503 du fail-closed) ; répétée sur schéma prod-conforme (sans les dormantes) avant application | hash `274f4a2b013a` |
| 0043 (suivi de remise) | prod zabelie-digi | 2026-08-09T19:05Z | 19:09Z | base vide : 0 commande, 0 paiement confirmé, 0 escrow, 0 produit physique | connecteur (session assistée, go porteur) |
| 0057 (catégories services) · 0040 (`in_stock`) · 0058 (panier) | prod zabelie-digi | 2026-08-11T03:12Z | 03:20Z | inchangé — aucune de ces trois ne touche un solde | connecteur (session Claude, go porteur) |
| **0037 + 0038 (B2 — stock sur le money-path)** | prod zabelie-digi | 2026-08-11T03:4xZ | 03:47Z | **0 portefeuille en écart, avant comme après** | idem. Empreintes exécutables des 4 fonctions identiques à une répétition CONFORME À L'ÉTAT APPLIQUÉ (0040 avant 0037, comme en prod), sonde éprouvée connu-positif ET connu-négatif |
| _restent : 0031 (fidélité, sautée) · 0051 · 0052 · 0053 · 0054 · 0056 (purge avis, verrouillée D-10→D-14)_ | | | | | |
### ⛔ La mutation bénigne ne peut PAS être exécutée par l'agent

**Constaté le 2026-08-11, après la fusion de #88.** Deux empêchements, aucun
contournable, et le second est le plus important.

1. **Aucune session admin.** La route `/api/admin/user-status` exige
   `getCurrentUser()` avec le rôle admin. L'agent n'a pas de session, et un mot
   de passe ne se demande pas.
2. **Le réseau de la session refuse `zabelie.com`.** Vérifié :
   `gateway answered 403 to CONNECT — host zabelie.com:443`, dans le journal du
   proxy. La production n'est pas joignable en HTTP depuis ici.

⚠️ **ET SURTOUT — il ne faut PAS la simuler.** L'agent a un accès service-role
à la base : il pourrait insérer une ligne dans `zabelie_admin_actions` en une
instruction. **Ce serait un faux.** La ligne serait indiscernable d'une vraie
dans la table, alors que sa provenance ne serait pas le code déployé mais
l'agent lui-même — exactement le geste que la règle dure n°5 existe pour
interdire, commis sur le journal d'audit, et pour sa PREMIÈRE ligne.

Ce qui doit être fait, par le porteur, dans cet ordre :

1. vérifier que Vercel a bien déployé `de898f68` (Production) ;
2. se connecter en admin, aller sur `/admin`, **suspendre puis réactiver** le
   compte de test — deux actes, deux lignes attendues ;
3. le dire ici.

Les quatre preuves seront alors mesurées côté base, dans la même session :
`zabelie_admin_actions` avec horodatage et `actor_id`, la forme `domaine.verbe`
de `action`, la requête intention-orpheline à zéro, et le fait que ces lignes
viennent du code déployé — pas d'une main.

### 📒 Les huit dettes du registre — nommées, aucune entamée (2026-08-11)

Mesurées, chacune avec sa requête. **Aucune ne se referme avant la fusion de
#87/#88** : le prochain geste est la fusion, pas une mesure de plus.

| # | Dette | Périmètre EXACT (mesuré) |
|---|---|---|
| 1 | **Registre incomplet** | **30 lignes** manquantes : `0001`→`0024` (présentes dans `supabase_migrations`, absentes du nôtre) **+ `0025`→`0030`** (dans AUCUN des deux journaux). Les six fichiers existent et leurs objets sont tous en schéma — vérifié : `zabelie_wallet_ledger_guard`, `products_status_created_idx`, `zabelie_topup_reserve_order` avec son `pg_advisory_xact_lock`, `zabelie_coupon_consume` dans `confirm_payment`. Backfill légitime (importer un enregistrement réel n'invente rien). ⚠️ La date d'application de `0025`→`0030` est **déduite par encadrement**, pas attestée : la ligne dira « présence constatée en schéma, application datée par encadrement `[0024, 0041]` », jamais une date. |
| 2 | ✅ ~~**Divergence `0044_commission_floor`**~~ — CLOSE le 2026-08-12 | **Réponse porteur : « c'est possible, je ne me souviens pas ».** C'était l'une des trois réponses que cette ligne déclarait enregistrables, et elle est **définitive** : l'attestation de contenu n'arrivera jamais. `0063` l'inscrit donc `preuve = 'sonde_schema'` — appliquée (sonde : `floor(` dans `zabelie_commission_htg`), empreinte de ce qui a tourné perdue. **Et une mesure a été faite ce jour-là, qui vaut d'être gardée** : sur les 26 lignes dont la date a été SAISIE à la main puis croisée avec le journal interne, l'écart maximum est de **377 secondes** et le moyen de 141 — 26 fois sur 26. La tenue de ce registre a donc été éprouvée contre une source indépendante, et elle tient. ⚠️ Ce qui suit est une **inférence, pas une preuve** : `0044` est la seule ligne appliquée dont la date soit saisie *et* sans journal pour la contredire ; sa date du 3 août est **crédible par la méthode**, pas attestée. Ne pas la promouvoir en fait mesuré. — *Ancien libellé* : Déclarée appliquée chez nous (hash réel, 2026-08-03), **jamais vue par `apply_migration`**. Appliquée par un autre chemin. ⛔ **Attente d'attestation porteur** : « avez-vous appliqué `0044` via l'éditeur SQL vers le 3 août ? » Oui/non/je ne sais plus — les trois sont enregistrables. On inscrit une provenance **attestée**, jamais **déduite**. |
| 3 | ✅ ~~**Les 16 `applied_by = 'postgres'`**~~ — **FAIT le 2026-08-12 par `0064`, sur signal porteur** | **Mesuré avant d'écrire : 15, pas 16.** L'écart est explicable et vérifié — `0031` en faisait partie, et `0063` avait mis son `applied_by` à NULL n'ayant jamais été appliquée. **Le piège était la requalification EN BLOC** : elle aurait rangé `0055_admin_audit.sql` sous « non renseigné », alors que c'est la seule ligne dont la provenance soit connue à la seconde — et que cette provenance EST l'incident qui a fait écrire la règle 5. L'outil chargé de porter la mémoire de la faute l'aurait effacée, proprement. Elle porte donc `agent (sans signal porteur — incident du 2026-08-10 22:14:26Z, regle 5)`, et une post-condition refuse qu'elle tombe dans le fourre-tout. Les 14 autres : `non renseigne (anterieur a regle 5)` — plusieurs sont reconstituables de mémoire, aucune ne l'a été : une provenance se lit dans une trace. Contrainte pour l'avenir : `applied_by <> 'postgres'`, éprouvée en production (insertion refusée, insertion valide acceptée puis retirée). État final : 30 `inconnu` · 14 `non renseigne` · 12 `porteur` · 1 `agent (incident)` · 6 NULL. |
| 4 | **`0031` à classer `abandonnee`** | Seule ligne ni en A, ni en B, ni en C. Hash `-`, absente de Supabase, sautée à dessein. `0062` la classera. |
| 5 | ✅ ~~**Préambule de garde des migrations**~~ — **APPLIQUÉ le 2026-08-12 (`0065`), sur signal porteur** | `select zabelie_migration_garde('<son propre nom>')` en **première instruction exécutable**, à partir de `0066`. Jamais rétroactif : l'injecter dans un fichier déjà haché changerait son empreinte. **Mesuré avant d'écrire, et ça change le discours sans changer la décision** : aucun rejeu n'a jamais eu lieu (51 noms au journal interne, 0 doublon), 29 migrations sur 64 rejoueraient en silence, mais **aucune ne serait endommagée** — les deux seules qui mutent des données posent une valeur absolue. Le garde ne corrige donc rien ; il protège la 65ᵉ migration, comme le bail de `0060` protégeait le 8ᵉ cron. **Limite écrite dans l'en-tête, pas cachée** : il lit le registre tenu à la main, donc « appliquer sans inscrire » le rend muet. **Question laissée ouverte à dessein** : lire le journal interne serait plus sûr, mais on ignore s'il inscrit sa ligne AVANT ou APRÈS l'exécution — un garde qui verrait sa propre ligne bloquerait toute première application. Le garde **compte et journalise** au lieu de parier. **Éprouvé EN PRODUCTION après application** : inconnue → passe · `redigee` → passe (le cas d'une dormante qu'on applique enfin) · `appliquee` → `ZB065` · nom malformé → `ZB065` · zéro droit client. ⚠️ **Limite découverte à l'application, et elle vise le canal, pas le garde** : l'outil MCP **ne remonte pas les `raise notice`**. L'observation du journal interne écrit donc dans un canal illisible d'ici — un instrument qui mesure sans qu'on puisse lire, c'est-à-dire pas un instrument. `0065` est appliquée, son fichier ne bouge plus : **c'est à `0066` de capter l'observation dans une TABLE** au lieu d'un `notice`, et ce sera d'ailleurs son premier passage gardé. |
| 6 | **Chantier des dormantes** | Application ordonnée : lesquelles vivent, lesquelles passent `abandonnee`. Croise D-10→D-14 pour `0056`. |
| 7 | **D-10→D-14, avec la question `disputed`** | Posée dans `docs/28` : l'acheteur d'une commande `disputed` ne reçoit plus rien depuis `0061`. |
| 8 | **Revue des écrivains multiples par statut** | Instrument CANDIDAT (section dédiée plus bas). À passer une fois à la main avant le lancement. |

**Règle amont, appliquée sans exception** : toute assertion d'état sur une
table s'accompagne, **dans le même bloc**, de la requête qui l'a établie. Deux
assertions fausses ont été publiées le 2026-08-11 faute de ce geste — les deux
en lisant la STRUCTURE d'une table et en parlant de ses VALEURS.

### 📏 Règle — schéma et registre divergent : investiguer, jamais régulariser

Deux divergences sont possibles, elles n'ont pas la même gravité, et **aucune
ne se répare en silence**.

**A · Objet en base SANS ligne au registre.** Le cas grave : l'objet n'a pas de
provenance, donc aucun geste officiel ne l'a créé. Dater son arrivée avant
toute chose (journaux Supabase, historique de connexions), identifier le geste,
et n'appliquer la migration correspondante qu'ensuite — l'appliquer par-dessus
régulariserait l'anomalie au lieu de l'élucider. **Jamais constaté à ce jour.**

**B · Migration au registre dont le FICHIER n'est pas dans `main`.** ✅ **RÉSOLU le 2026-08-11** pour `0055` : PR #88 fusionnée (`de898f68`) sur signal porteur — le fichier est dans `main`, et le code qui écrit dans le journal est déployable. Reste `0056`, sur la branche de la #90. Constaté :
`0055_admin_audit.sql`, appliquée le 2026-08-10 22:14:26Z, hash
`274f4a2b013a05ec…` identique au fichier de la branche de #88 (vérifié le
2026-08-11 : table, deux index, trigger `zabelie_admin_actions_immutable`, RLS
active, 0 droit anon, 0 ligne écrite). L'ordre a été inversé **à dessein** —
appliquer avant de fusionner supprimait la fenêtre où le code fail-closed
déployé aurait appelé une table inexistante. C'est la fusion qui n'est pas
venue.

Conséquence à garder en tête : **un acte d'administration sur l'argent ne
laisse aucune trace aujourd'hui**, puisque le code qui écrit dans ce journal
vit sur une branche. `zabelie_admin_actions` compte 0 ligne, et ce zéro-là
n'est pas « rien à signaler » : c'est « personne ne peut écrire ».

⚠️ **Et `0062` dira `appliquee` pour `0055`** — correctement, puisqu'elle sonde
le SCHÉMA, pas le déploiement. Les deux faits sont vrais et distincts ; ne pas
complexifier `0062` pour les confondre. C'est `tests/migrations-suite.test.ts`
qui tient le second, par le trou de numérotation.

### ✅ APPLIQUÉE le 2026-08-14 — `0070` (demandes de katye), sur signal porteur nommé

> **Signal** : donné EN AVANCE le 2026-08-14 via AskUserQuestion — « Oui —
> applique 0070 après fusion » — précisément parce qu'un « procède à la
> suite » ne nomme pas une écriture (règle dure n°5, leçon 0055 : un signal
> se donne, ne se déduit pas). Condition réalisée par la fusion de **#102**
> (atterrissage Z3+Z4 sur main, 19:42:51Z — les fusions empilées #100/#101
> avaient atterri dans les branches, pas dans main ; GitHub ne recible que
> si la branche de base est supprimée, leçon consignée dans #102).
> **Exécutant** : agent, par `apply_migration`, à **20:56:26Z** (journal
> `20260814205626`). Empreinte canonique croisée : **identique**
> (`md5 9b5f65113c3daa9349788e07b9005edb`). Registre : `sha256 879184cb…`,
> ligne inscrite dans le même tour, note citant le signal.

**Ce qu'elle change** : le circuit de modération des katye (arbitrage Z-C)
est vivant de bout en bout — le vendeur propose depuis son profil, l'admin
tranche sur `/admin/zones`, chaque décision journalisée dans
`zabelie_admin_actions`. Gardes en base : ZB070 d'entrée (cible = komin
active), ZB070 de décision (une fois, contenu intouchable), anti-doublon en
attente, RLS en-son-nom/les-siennes.

**Répétition prod-conforme préalable** : socle des **65** migrations
appliquées dans l'ordre réel du journal (58 au journal factice, registre
aligné 68 lignes) · `0070` passe, post-conditions comprises · **R1→R5
verts** · connu-négatif : rejeu refusé **ZB065** à la première instruction.

**Vérifié EN PRODUCTION après application** (lecture seule) : 2 triggers,
2 policies, RLS active, index anti-doublon présent, 0 demande — table neuve.

**Le chantier zones (`docs/33`) est LIVRÉ ENTIER** : 0069 + 0070 en base,
Z1→Z4 sur main, déployé. Reste porteur : la relecture native des graphies
kreyòl (seed + futurs katye acceptés), au registre.

### ✅ APPLIQUÉE le 2026-08-14 — `0069` (zones), sur signal porteur

> **Signal** : « applique 0069 », porteur, en session, 2026-08-14 — après la
> fusion de #98 (18:48Z), conformément à la séquence convenue. **Exécutant** :
> agent, par `apply_migration`, à **18:54:05Z** (journal `20260814185405`).
> Empreinte canonique du SQL reçu croisée avec le fichier du dépôt :
> **identique** (`md5 49588edbc7719000d4e8ba83a778fb49`). Registre :
> `sha256 5947c671…`, `preuve = journal_supabase`, ligne inscrite dans le
> même tour, note portant le marquage kreyòl.

**Répétition prod-conforme, sous le regard du porteur (même tour)** : socle
des **64** migrations appliquées rejoué dans l'ordre réel du journal interne
(57 lignes au journal factice, `0025`→`0030` et `0044` au rang numérique,
registre aligné 67 lignes) · `0069` passe, post-conditions ZB069 comprises ·
**Z1→Z6 verts** · connu-négatif : `0069` pré-inscrite `appliquee` → **rejeu
refusé `ZB065` à la première instruction**.

**Vérifié EN PRODUCTION après application** (lecture seule) : 10 depatman ·
19 komin · 5 katye · **0 orphelin** (la requête jour-J de `docs/33` §7) ·
2 triggers présents · RLS active. `profiles` gagne `zone_id` + `pwen_repe`,
`region_code` (0014) conservé et dérivé — la carte admin continue de compter.

**Ce qui reste** : PR-Z2 (filtre catalogue), PR-Z3 (UI vendeur/acheteur),
PR-Z4 (admin + modération des demandes de quartier) — sur branche neuve.
**Geste porteur** : relecture native des graphies kreyòl du seed (24 noms),
au même registre de dette que l'espagnol de `0052`.

### ✅ APPLIQUÉE le 2026-08-13 — `0068` (rendu de prestation), sur signal porteur

> **Signal** : « applique 0068 », porteur, en session, 2026-08-13 (répété une
> seconde fois pendant l'exécution). **Exécutant** : agent, par
> `apply_migration`, à **17:43:40Z** (journal interne `20260813174340`).
> Empreinte canonique du SQL reçu croisée avec le fichier du dépôt :
> **identique** (`md5 e0dff51d2b67512486546a77611b2e0a` des deux côtés).
> Registre : `sha256 fdb3fe20466ab48cb…`, `preuve = journal_supabase`,
> ligne inscrite dans le même tour.

**Ce qu'elle change** : le kind `service` entre dans la machine de remise de
`0043`. La porte `zabelie_open_fulfillment` admet `('physical', 'service')` —
liste explicite, jamais un « tout sauf » — et le filet orphelin
`zabelie_service_sans_suivi_sweep` couvre les escrow de service sans ligne de
suivi (réparable → ré-ouvert et verrouillé, délai ancré sur le paiement ;
tardif → file humaine, **zéro écriture** sur `escrow_entries`). `fichier`
reste hors machine : sa remise EST le téléchargement (`0059`).

**Répétition prod-conforme préalable** : socle des 63 migrations appliquées
rejoué dans l'**ordre réel** du journal interne (56 lignes au journal factice,
`0025`→`0030` et `0044` placées au rang numérique, registre aligné ligne à
ligne sur la production) · `0068` passe, post-conditions ZB068 comprises ·
suite **S1→S10 verte** (porte, verrou, déclaration, acceptation,
auto-acceptation par le sweep de `0043` NON modifié, filet réparable ancré sur
le paiement, tardif à instantané d'escrow intact champ par champ, identité
`0033`) · connu-négatif : `0068` pré-inscrite `appliquee` → **rejeu refusé
`ZB065` à la première instruction**.

**Vérifié EN PRODUCTION après application** (lecture seule) : la porte admet
le service PAR SA CONDITION et `fichier` reste dehors (les deux sondées sur
`pg_get_functiondef`) · ACL du filet = `postgres` + `service_role` seulement ·
`zabelie_fulfillment` à 0 ligne et 0 escrow de service — **aucun dossier
rétroactif touché**, exactement comme l'en-tête l'annonce.

**Ce qui reste en dehors de ce geste** : (a) l'**appelant** du filet — le bloc
`services` de `app/api/fulfillment/sweep/route.ts` vit sur la branche
`claude/zabelie-talent-geolocation-map-74apxa`, il tournera à la prochaine
fusion ; d'ici là le filet est dans le même état « fonction sans appelant »
que `0047` jadis, mais **tracé ici** et gardé par `tests/service-rendu.test.ts`
qui échouera si le câblage disparaît. (b) `0067` reste **rédigée non
appliquée** (aucun signal) : l'observation du garde de `0068` est donc partie
dans le canal `notice`, illisible par MCP — première application qui aurait pu
la capter en table, et c'est mesuré, pas regretté : `0067` attend son signal.

**Addendum (revue du tour, mesuré sur `origin/main`)** : la fenêtre
« fonction sans appelant » est PLUS ÉTROITE que le paragraphe (a) pouvait le
laisser croire. Le code déployé couvre déjà tout le parcours nominal d'un
service payé — ouverture appelée sans condition par les trois rails
(`lib/fulfillment.ts:197`), auto-acceptation J+7 par le sweep déployé (branche
sans filtre de kind), déclaration et confirmation sans mention de kind
(`fulfillment/declare` · `fulfillment/received` · `fulfillment-actions.tsx`,
0 occurrence chacun). Seul l'échec de l'appel d'ouverture reste sans filet
jusqu'à la fusion. La décision d'ouvrir la vente avant ou après est au
registre des décisions, ci-dessus.

### ✅ APPLIQUÉES le 2026-08-12 — `0054` puis `0066`, sur signal porteur

> **Signal** : demandé en session le 2026-08-12, **après levée d'ambiguïté** —
> le message disait « applique 004 puis 0056 ». `004` n'existe pas, et `0056`
> porte un arrêt que le porteur avait posé lui-même (D-10→D-14). Question
> posée, réponse : **`0054` puis `0066`**. `0056` **reste bloquée**.
> **Exécutant** : agent, par `apply_migration`. Empreintes exécutables du SQL
> reçu croisées avec les fichiers du dépôt : **identiques pour les deux**.

**Les valeurs ne changent pas** : 10 % standard, 6 % Elite, commission sur
25 HTG toujours à 2 (règle `floor`, D-4). Ce qui change, c'est qu'un futur
`UPDATE` du taux sera **suivi par l'écran** au lieu d'être trahi par lui.

| | rôle |
|---|---|
| `0054` | la table de config, le trigger anti-suppression, la borne à 30 %, et `commission_rate_bps` qui lit la table |
| `0066` | **première migration gardée par `0065`** — expose les taux à l'écran vendeur par une fonction `security definer`, `authenticated` seulement |

**Éprouvé EN PRODUCTION après application** : suppression d'un taux →
**refusée** · taux à 60000 (le fat-finger) → **refusé** par la borne ·
`UPDATE` à 850 → **affiché et facturé passent tous deux à 850**, puis valeur
restaurée à 1000 dans la même transaction · 0 exposition à `anon` · invariant
`0033` à 0.

Cas connu-négatif joué en répétition : **`0066` sans `0054` lève `ZB066`** et
dit quoi appliquer d'abord.

⚠️ **Ce que ça ne prouve pas** : que l'écran affiche le bon chiffre. La chaîne
TypeScript est gardée par `tests/commission-config.test.ts` (quatre mutations,
quatre rouges), mais la preuve d'écran est un vendeur qui saisit un prix — et
elle attend `docs/22`.

**Registre après** : 63 `appliquee` · 2 `redigee` (`0051`, `0056`) ·
1 `abandonnee`.

### ✅ APPLIQUÉES le 2026-08-12 — `0053` puis `0052`, sur signal porteur

> **Signal** : « applique 0053 puis 0052 », porteur, en session, 2026-08-12.
> **Exécutant** : agent, par `apply_migration`. Empreintes exécutables du SQL
> reçu croisées avec les fichiers du dépôt : **identiques pour les deux**.
> `applied_by = 'porteur (session assistee)'`.

| | empreinte canonique | effet mesuré après |
|---|---|---|
| `0053` | `5d13a074932273d7…` | `retention_days` **180 → 90**, table à 0 ligne, garde `ZB053` franchie |
| `0052` | `2f938dc02aedcc62…` ⚠️ **nouvelle** | colonne `label_es` créée, **135 catégories traduites, 0 sans traduction** |

**La répétition contre l'état appliqué réel a payé, et c'est le fait du
tour.** `0052` a été écrite le 2026-08-02 et couvrait 124 slugs. `0057` a été
appliquée le 2026-08-11 et a créé 12 feuilles sous `sevis-pwofesyonel`. La
production en portait donc **135** : la garde `ZB052` — celle qui échoue si
une seule catégorie reste sans traduction — **refusait l'application**. Cas
connu-négatif joué sur socle prod-conforme : l'ancienne version est refusée et
la garde **nomme les douze**. Le fichier a été complété le jour même, d'où une
empreinte nouvelle au registre.

⚠️ **Les douze traductions espagnoles sont de l'agent**, calquées sur les
libellés français et anglais déjà en base, **non relues par un hispanophone**.
C'est écrit dans le fichier. `bote-ak-swen` reprend volontairement le libellé
du département `bote-swen` : le français et l'anglais le font déjà, et lever
l'ambiguïté serait une décision de nommage, pas une traduction.

**Ce que `0052` supprime au passage** : le double aller-retour SQL de
`lireCategories`. Chaque lecture de catégories tentait la requête avec
`label_es`, recevait `42703`, puis la rejouait sans la colonne. Le menu
d'accueil, la taxonomie et `/vendre` payaient deux requêtes là où une suffit.

**Ce que `0053` verrouille** : appliquée **avant** la pose de
`SEARCH_FINGERPRINT_SALT`, donc aucun terme de recherche n'aura jamais été
conservé sous l'ancienne règle de 180 jours. Appliquée après, une cohorte
l'aurait été — c'est le seul point où attendre coûtait quelque chose
d'irréversible.

**Registre après** : 61 `appliquee` · 3 `redigee` (`0051`, `0054`, `0056`) ·
1 `abandonnee`. Invariant comptable `0033` : 0 écart.

### 🗂️ CHANTIER DES DORMANTES — état MESURÉ le 2026-08-12

> Les cinq dormantes ne sont pas cinq fois la même question. Deux sont
> mécaniques, une est un piège si on l'applique seule, une reporte sa propre
> décision, une reste bloquée. Mesuré une par une, jamais relu du registre.

| # | ce qu'elle fait vraiment | ce que coûte le statu quo | nature |
|---|---|---|---|
| **`0052`** `label_es` | ajoute la colonne + traduit 123 rayons | ⚠️ **un aller-retour SQL DOUBLÉ à chaque lecture de catégories.** `lireCategories` (`lib/taxonomy.ts:301`) tente la requête avec `label_es`, reçoit `42703`, et **rejoue sans la colonne**. Le repli est correct et documenté — il paie juste deux requêtes là où une suffirait, sur un marché défini par la bande passante faible. Concerne le menu d'accueil, la taxonomie et `/vendre`. | **mécanique** — aucun arbitrage |
| **`0053`** rétention 90 j | 180 → 90 jours sur les termes de recherche | rien aujourd'hui : `zabelie_search_misses` = **0 ligne**, la capture est éteinte (`SEARCH_FINGERPRINT_SALT` absente). ⭐ **Mais l'ordre compte** : appliquée MAINTENANT, sur table vide, aucun terme ne sera jamais conservé sous l'ancienne règle de 180 j. Appliquée après la pose du sel, une cohorte aura été capturée sous 180. | **mécanique**, et le bon moment est *avant* |
| **`0054`** config commission | crée `zabelie_commission_config` | ⛔ **PIÈGE : aucun lecteur, ni TypeScript ni SQL.** Vérifié. Le taux vit dans `lib/commission.ts` (`standard: 1000, elite: 600`). L'appliquer seule créerait une table que personne ne lit, avec l'apparence de satisfaire la règle dure n°3 — et quiconque changerait la table plus tard ne verrait **aucun effet**. Classe « artefact sans appelant », version la plus coûteuse : sur un paramètre d'argent. | **à appliquer AVEC son câblage**, jamais seule |
| **`0051`** rayon klerin | insère UNE catégorie, `active = false` | rien — et c'est le point : le rayon serait **invisible**. L'appliquer n'engage donc rien ; la décision (clairin = alcool : cadre légal, règles des rails de paiement) se prend le jour où quelqu'un passe `active = true`. | **reporte sa propre décision** |
| **`0056`** purge des avis | purge les avis envoyés > 90 j | rien : **0 avis envoyé**, 0 ligne de `zabelie_fulfillment`, 4 commandes au total. Le sweep journalise `purges: -1`, dégradation prévue et visible. | ⛔ **bloquée** par D-10→D-14 (`docs/28`) — un avis est une pièce du futur suivi des litiges |

**Ce que ce tableau ne dit pas** : aucune de ces cinq n'est sur le chemin de
la première vente. Le blocage réel reste `SUPABASE_SERVICE_ROLE_KEY`.

⚠️ **Une fausse alerte, consignée parce qu'elle vaut la mesure.** En traçant
`0052`, un `grep` a montré `label_es` dans le `select` de
`lireRayonsPublication`, appelée par `/vendre` — donc, apparemment, un
formulaire vendeur dont la liste de rayons revenait vide et un `<select
required>` insubmersible. Faux : `lireCategories` est le helper TOLÉRANT, et
son repli était écrit le 2026-08-10 en citant l'état mesuré de la production.
Un `grep` qui montre une colonne dans une requête ne prouve pas que la
requête échoue.

### ✅ APPLIQUÉE le 2026-08-12 — `0063`, le registre complet

> **Signal** : « complète le registre avec les 35 lignes manquantes »,
> porteur, en session, le 2026-08-12. **Exécutant** : agent, par
> `apply_migration` sur `ddditxykopuxxqzgkqwy`. Empreinte canonique
> `9f6940d9c7eac64b…`, `applied_by = 'porteur (session assistee)'`.

**Fidélité de transcription** : empreinte exécutable du SQL reçu par la base
croisée avec le fichier du dépôt — **identiques**. **Invariant `0033`** :
0 écart. **Sondes négatives en production**, dans un bloc à exception donc
sans résidu : `preuve` hors énumération → refusée · `redigee` avec une preuve
d'application → refusée · `appliquee` sans preuve → refusée.

**Ce que la répétition a trouvé et que la relecture n'avait pas vu — trois
défauts, dont deux auraient été invisibles en production :**

1. **`applied_at` porte `default now()` depuis `0041`.** Omettre la colonne à
   l'insertion datait TRENTE migrations de juillet du jour où le registre a
   été rempli. Le SQL était correct à lire, faux à exécuter.
2. **`0062` porte une sonde MORTE pour `0053`** — `where key = 'retention_days'`
   sur `zabelie_search_config`, une table à ligne unique qui n'a ni `key` ni
   `value`. Elle n'a jamais tourné, faute de ligne `0053` au registre, donc
   rien ne l'a signalée. `0063` l'avait recopiée ; la répétition CI l'a fait
   tomber. `0062` est appliquée, son fichier ne bouge plus : la sonde corrigée
   vit dans `0063`.
3. **Une première version vérifiait « 62 lignes dont 56 appliquées ».** Verte
   en production, elle aurait cassé `sql-tests` au premier passage : la CI
   applique tout dans l'ordre des noms et les cinq dormantes y sont
   appliquées. Ce qui dépend de l'environnement est désormais SONDÉ.

Et un quatrième, trouvé en relisant le fichier généré et non par une
répétition : le générateur passait `null` à sa fonction de citation, qui
rendait fidèlement la CHAÎNE `'null'` — 49 notes en étaient remplies, et les
quatre répétitions étaient vertes parce que **rien n'assertait sur `note`**.

**Éprouvée dans les deux mondes** : CI (ordre des fichiers, suite SQL verte)
et socle prod-conforme reconstitué à l'identique — 27 lignes, ordre
d'application réel, faux journal interne pour que les post-conditions fortes
s'exécutent vraiment au lieu d'être sautées. **Quatre cas connus-négatifs,
tous rouges** : sonde cassée, classification divergente de `0062`, ligne
`journal_supabase` sans entrée au journal, ligne inconnue de `0063`.

⚠️ **Ce que ça ne prouve pas.** Que le fichier du dépôt soit ce qui a tourné
pour `0025`→`0030` et `0044` : leur empreinte est perdue, et `preuve =
'sonde_schema'` le dit au lieu de le masquer.

### ✅ APPLIQUÉES le 2026-08-12 — `0059`→`0062`, sur signal porteur

> **Règle dure n°5 — la trace du « qui a autorisé », écrite dans le tour où
> l'écriture a eu lieu.**
>
> **Signal** : « applique 0059 à 0062 avec statut renseigné », porteur, en
> session, le 2026-08-12. **Exécutant** : agent, par `apply_migration` sur le
> projet `ddditxykopuxxqzgkqwy`, une migration par appel.

| # | empreinte canonique (sha256, commentaires retirés) | `statut` inscrit |
|---|---|---|
| `0059_fichier_sans_livrable.sql` | `8385574ab8c7623a2b…` | `appliquee` |
| `0060_cron_leases.sql` | `fd72322aa965806b6f…` | `appliquee` |
| `0061_outbox_notifications.sql` | `05bd4f4f81c02b15f7…` | `appliquee` |
| `0062_registre_statut.sql` | `b8a0ff69218d9fe51f…` | `appliquee` |

`applied_by = 'porteur (session assistee)'` sur les quatre lignes, et le
`note` de chacune porte la phrase du signal. La colonne `applied_by` existait
depuis `0041` et n'avait jamais servi à ça.

**Ce qui a été vérifié APRÈS, et comment :**

* **Fidélité de transcription** — l'empreinte exécutable de ce que la base a
  reçu (`supabase_migrations.schema_migrations.statements`, commentaires
  retirés, espaces réduits) a été comparée à celle des fichiers du dépôt :
  **identiques sur les quatre**. Sans ce croisement, le hash inscrit décrirait
  le fichier et non ce qui a tourné — exactement l'écart que
  `scripts/zabelie-migration-hash.mjs` a été écrit pour fermer.
* **Objets** — `zabelie_fichier_sans_livrable_sweep`, `zabelie_cron_leases`,
  `zabelie_outbox`, ses 2 lignes de seed, et le trigger
  `zabelie_outbox_paiement_confirme` (post-condition `ZB061` franchie à
  l'application). **0 droit** résiduel `anon`/`authenticated` sur les trois
  nouvelles tables.
* **Registre** — 27 lignes : **26 `appliquee`, 1 `abandonnee`** (`0031`).
  Conforme à la répétition (22 + 4 = 26).
* **Invariant comptable `0033`** — **0 compte en écart** après le lot.
* **Sondes NÉGATIVES en production**, parce qu'un garde jamais mis en échec
  n'a rien démontré : ligne sans `statut` → refusée (`not_null_violation`) ;
  `statut = 'peut-etre'` → refusé (`check_violation`) ; `statut = 'redigee'` →
  acceptée, puis ligne d'essai retirée. Les trois dans un bloc à exception,
  donc sans résidu.
* **File humaine** — `action_required` à **0** : `0059` crée la fonction, elle
  ne l'exécute pas. Le premier passage sera celui du cron, et son journal
  (`fichiers_signales`) est la preuve d'exécution — pas ceci.

⚠️ **Ce que cette application ne prouve pas.** Que le code déployé appelle ces
objets. `lib/outbox.ts`, `lib/cron-lease.ts` et le balayage digital sont dans
`main`, mais **le déploiement Vercel doit avoir promu `main` après la fusion
de #90** pour que l'outbox soit drainée. `zabelie_outbox` à 0 ligne est
attendu tant qu'aucune commande ne passe à `paid` — et ne se distingue pas
d'un trigger qui ne tirerait pas. La distinction se fera à la première vente.

### ✅ RÉPÉTITION FAITE le 2026-08-12 — `0059`→`0062` sur état appliqué réel : PRÊTES

Socle **prod-conforme** : uniquement les migrations appliquées, dans l'ordre
d'application constaté, **et les 23 lignes du registre recopiées depuis la
production** — sans elles la boucle de reprise de `0062` ne classe rien, la
limite exacte que la CI avait rendue visible.

| scénario | résultat |
|---|---|
| **1** · `0059`→`0062` dans l'ordre | ✅ les quatre s'appliquent. Classement : `0031` → **abandonnee**, les 22 autres → **appliquee** |
| **2** · `0062` SEULE, sans `0059`/`0060`/`0061` | ✅ `0051`, `0054`, `0056`, `0059`, `0060`, `0061` → **redigee**. Les sondes des lignes 51-52 et suivantes ont été exécutées pour la PREMIÈRE fois, et elles discriminent |
| **3** · état du registre PENDANT la migration | ⚠️ voir ci-dessous |
| **4** · objet déjà présent, `0055` rejouée | ✅ échoue bruyamment : `relation "zabelie_admin_actions" already exists` |
| suite SQL complète | **28 verts, 2 rouges** — `commission_config` (réclame `0054`) et `points_caps` (réclame `0031`), tous deux ÉTRANGERS à ce lot |

**Scénario 3 — la réponse dépend de l'outil d'application, et ça se décide.**
`0062` procède en trois temps : colonne ajoutée *nullable*, remplie, puis
contrainte `not null`. Appliquée par `apply_migration`, le tout tient dans UNE
transaction : aucun lecteur ne voit d'état mi-classé. Appliquée par `psql`
sans `-1`, chaque instruction est sa propre transaction et une fenêtre existe
où `statut` est NULL pour certaines lignes. → **appliquer `0062` par
`apply_migration`**, pas au fil de l'eau.

**⚠️ DÉCOUVERTE que le plan ne prévoyait pas.** Après `0062`, insérer une
ligne de registre **sans `statut` est REFUSÉ** :

```
ERROR: null value in column "statut" violates not-null constraint
```

C'est fail-closed et c'est voulu — on ne peut plus ajouter une migration au
registre sans dire son état. Mais la conséquence est immédiate et pratique :
**les lignes de `0059`, `0060`, `0061` et `0062` elles-mêmes devront porter
`statut` à l'insertion.** Sans quoi le geste habituel échouera, bruyamment,
juste après l'application. C'est exactement le genre de chose qu'une
répétition existe pour trouver — le plan ne la contenait pas.

### 🧪 Scénarios que la répétition de `0060`/`0061`/`0062` DOIT couvrir

Sur socle prod-conforme à l'état appliqué réel, et pas seulement « ça passe » :

1. **`0062` appliquée après `0060`/`0061`** → les deux classées `appliquee`.
2. **`0062` appliquée SEULE**, sans `0060`/`0061` → les deux classées
   `redigee`, sans échec. Les sondes existent dans la migration ; elles n'ont
   **jamais été exécutées**.
3. **Ce que rend le registre PENDANT que `0062` le migre** — la colonne est
   ajoutée nullable, remplie, puis contrainte : vérifier qu'aucune lecture
   concurrente ne voit un état mi-classé.
4. **Objet déjà présent, version divergente** — le jour où #88 fusionne,
   `0055` sera rejouée sur une table qui existe. Elle utilise `create table`
   sans `if not exists` : elle **échouera bruyamment**, ce qui est le bon
   comportement — mais il faut l'avoir vu une fois plutôt que le découvrir.

### 🔬 Instrument CANDIDAT — revue des écrivains multiples par statut

**Non construit. Noté pendant que la liste est fraîche, à mesurer avant de
l'outiller — la même discipline que pour le reste.**

D'où ça vient : la meilleure prise du 2026-08-11 n'a été trouvée ni par la CI,
ni par le harnais de mutation, mais par une **question de forme fixe** —
*« combien de fois cette colonne de statut change-t-elle, et dans quelles
branches ? »*. Posée sur `payments.status`, elle a révélé que `confirm_payment`
écrit `'confirmed'` en DEUX endroits (`0038:176` et `0038:189`), et que le
premier est la branche de rupture de stock. Un trigger posé là aurait envoyé un
reçu de vente pour une marchandise que l'acheteur ne recevrait jamais.

Ce qui rend la question outillable : elle ne dépend d'aucune connaissance
métier. Elle se pose **mécaniquement sur n'importe quelle colonne de statut du
schéma** — `orders.status`, `payments.status`, `escrow_entries.status`,
`zabelie_fulfillment.status`, `zabelie_topup_orders`… : lister tous les sites
d'écriture, et pour chaque valeur cible, vérifier que les branches qui y mènent
sont bien celles qu'on croit.

**À faire tourner UNE FOIS avant le lancement**, à la main s'il le faut. Si la
passe manuelle trouve quelque chose, alors seulement écrire l'outil : un
instrument construit avant d'avoir mesuré son trou rendrait zéro et paraîtrait
sain.

### ⚠️ `confirm_payment` rouge peut vouloir dire « outbox », pas « MonCash »

**À savoir AVANT le premier incident, pas pendant.** Depuis `0061`, le dépôt du
reçu se fait par trigger DANS la transaction de `confirm_payment`. C'est ce qui
rend le reçu inséparable du commit de l'argent — et c'est donc du **fail-closed
sur le reçu** : si l'insertion en outbox échoue, `confirm_payment` échoue avec
elle, et le paiement n'est pas confirmé.

Choix assumé, pour une raison précise : un paiement **non confirmé** est
exactement le cas que le réconciliateur (`/api/reconcile`, 12:00) sait
reprendre — l'inverse du cas fermé par `0061`, où la commande déjà réclamée ne
repassait jamais. L'argent a bien quitté MonCash ; il sera confirmé au passage
suivant.

**Lecture d'incident.** Un `confirm_payment` en erreur ne désigne pas
forcément l'opérateur. Regarder aussi `zabelie_outbox` et `auth.users` (le
trigger y lit les adresses). Une adresse introuvable ne bloque rien — le
trigger n'insère alors aucune ligne, à dessein.

### Contrôle day-J — outbox des confirmations de vente (0061)

⚠️ **À lire dès le lendemain de l'application de `0061`, et pas plus tard.**
`RESEND_API_KEY` n'est pas posée : les lignes vont donc s'accumuler **par
construction**, et cette accumulation doit être un chiffre qu'on lit, pas un
silence. Un compteur à zéro sur cette requête ne voudra rien dire tant que la
clé manque — c'est « aucun cas possible », pas « aucun cas ».

```sql
-- Confirmations de vente en souffrance. Trois colonnes, trois lectures.
select
  count(*) filter (where sent_at is null and abandonne_a is null
                     and created_at < now() - interval '1 hour') as pendantes_1h,
  count(*) filter (where abandonne_a is not null)                as abandon_terminal,
  count(*) filter (where sent_at is not null)                    as parties
from zabelie_outbox;

-- Le détail de ce qui est mort, avec la raison — jamais un simple total.
select order_id, kind, attempts, left(last_error, 120) as erreur, abandonne_a
  from zabelie_outbox
 where abandonne_a is not null
 order by abandonne_a desc
 limit 20;
```

**Lecture.** `abandon_terminal > 0` veut dire qu'un acheteur a payé et n'a
jamais su que son argent était arrivé — cinq tentatives épuisées. Ce n'est pas
une statistique, c'est une liste de personnes à recontacter, et `last_error`
dit pourquoi. `pendantes_1h` élevé avec `abandon_terminal = 0` désigne le
fournisseur, pas les messages.
### Contrôle day-J — intentions d'audit orphelines (fail-closed 0055)

Le fail-closed écrit la trace AVANT la RPC : une ligne d'intention sans
résultat corrélé signifie « un admin a ordonné un acte d'argent qui n'a pas
abouti » — à lire au jour le jour, pas à découvrir en incident. La clé de
jointure est `target_id` = `orders.id` (qui joint `payments.idempotency_key`
et `orders.order_ref`). À exécuter chaque matin tant qu'un tableau de bord
ne le porte pas :

```sql
-- Intentions refund/confirm-zelle des dernières 24 h sans résultat corrélé.
-- 0 ligne = tout ce qui a été ordonné a abouti (ou était un doublon idempotent).
select a.created_at, a.action, a.actor_id, a.target_id, o.order_ref
from zabelie_admin_actions a
left join orders o on o.id::text = a.target_id
where a.created_at > now() - interval '24 hours'
  and (
    (a.action = 'order.refund'
       and (o.id is null or o.status <> 'refunded'))
    or
    (a.action = 'payment.confirm_zelle'
       and not exists (
         select 1 from payments p
         where p.idempotency_key = a.target_id
           and p.status = 'confirmed'))
  )
order by a.created_at desc;
```

Lecture : `order.refund` orphelin = la RPC a refusé (commande introuvable,
état invalide) APRÈS que l'ordre a été tracé — c'est le comportement voulu,
la tentative est l'événement. Un volume anormal d'orphelins, en revanche,
est un signal (admin qui insiste, bug de route, base qui refuse).


⚠️ **Trois contrôles restent NON ÉPROUVÉS** — la base était vide le jour de
l'application : le rapport de solvabilité à `ok=true` sur zéro ligne, le
contrôle croisé avant/après (zéro comparé à zéro), et le backfill de
`order_ref` (0 ligne touchée). Ils prouvent que le code s'exécute, pas qu'il
calcule juste. **Leur premier vrai test aura lieu à la première commande** —
relire les trois à ce moment-là, pas avant.

- [ ] **Corriger les empreintes du registre** — exécuter
      `ops/registre-empreintes-canoniques.sql` (8 lignes). Les empreintes
      enregistrées sont celles des fichiers alors que la chaîne appliquée
      avait des en-têtes abrégés : un signal de dérive qui se déclenche dès
      le premier jour est un signal qu'on apprend à ignorer.
- [ ] **Trancher l'accès en écriture de l'agent à la base de production.**
      Le connecteur Supabase a permis d'appliquer les migrations du 2026-07-26
      directement. Le « go » du porteur couvrait CES migrations ; il ne vaut
      pas autorisation permanente. À décider : on retire l'accès, on le garde
      en lecture seule, ou on le garde en écriture avec go explicite par lot.
      Tant que ce n'est pas tranché, aucune écriture supplémentaire.

Procédure : `docs/20-APPLICATION-MIGRATIONS-0032-0038.md` §B1.
La sortie de `zabelie_solvency_report()` va dans un **fichier horodaté**
(`ops/solvabilite-<phase>-<horodatage>.txt`), jamais seulement à l'écran :
c'est la référence de comparaison, elle doit survivre à la session.

- [ ] **`0046_policy_acceptance.sql` — attestation vendeur (R3).** Écrite,
      éprouvée sur Postgres jetable, **non appliquée**. Sans elle, les deux
      routes de création répondent 500 « Enregistrement de l'attestation
      impossible » : la case est déjà exigée côté serveur, mais la fonction
      `zabelie_record_policy_acceptance` n'existe pas encore en base.
      **Donc : appliquer 0046 AVANT de déployer, ou déployer et appliquer dans
      le même geste.** C'est le seul endroit de ce chantier où le code est en
      avance sur le schéma d'une façon qui BLOQUE, au lieu de dégrader.
      ⚠️ **Le coût d'une erreur d'ordre n'est pas une fiche, c'est une
      personne.** Les fiches qui échoueraient sont celles des vingt premiers
      vendeurs, recrutés un par un : un 500 à la publication devant l'un
      d'eux ne se répare pas par un correctif le lendemain.
      **Deux ceintures, qui ne remplacent pas l'ordre de déploiement :**
      `/api/admin/coherence` porte désormais `schemaRequis` — il crie si
      `0046` manque au journal, AVANT qu'un vendeur soit dans la pièce ; et
      si personne n'a regardé, la route de création journalise l'identifiant
      `0046` côté serveur pendant que le vendeur, lui, ne lit qu'une phrase
      courte (503, rien d'enregistré, réessayer).

- [ ] **`0047_search_demand.sql` — capteur de demande (lot S).** Écrite,
      éprouvée, **non appliquée**. Sans elle, la recherche fonctionne
      exactement comme avant : le rattrapage flou et le journal dégradent en
      silence (aucune erreur visible). Rien ne bloque.
      **Le cron de purge existe désormais** : `/api/search/purge`, déclaré dans
      `vercel.json` à 14 h 15 UTC. Il appelle `zabelie_purge_search_misses()`.
      Auparavant la fonction n'avait **aucun appelant** — elle était prouvée par
      les tests SQL et n'avait jamais tourné. Le croisement qui aurait dû le
      dire existe maintenant aussi : `tests/crons-appelants.test.ts`.
      **La sortie à lire chaque semaine** : `GET /api/admin/search-demand?jours=7`
      — et **au démarrage, `?jours=30&min_sessions=1`** : à faible trafic
      presque aucun terme n'atteint 3 sessions distinctes en 7 jours, la
      sortie par défaut resterait vide des mois durant et on croirait le
      capteur muet. Le mode ouvert est étiqueté `fiable: false` dans la
      réponse — il mélange demande réelle, robots et vendeurs qui testent
      leur fiche.
      ⛔ **NE PAS POSER LE POIVRE AVANT D'AVOIR LU LE JOURNAL DE LA PURGE.**
      L'ordre n'est pas un confort, c'est un préalable : poser le poivre ouvre
      la collecte de termes **en clair** à côté d'un `session_hash`, et la
      promesse de `0047` (« l'empreinte tourne chaque jour, ce n'est pas un
      suivi ») ne tient que si la rétention est effectivement bornée. Or **un
      cron déclaré n'est pas un cron exécuté** — secret absent, déploiement non
      promu, chemin renommé laissent tous l'entrée en place et ne produisent
      rien.
      ⚠️ **CE VERROU A UNE DÉPENDANCE QU'IL FAUT CONNAÎTRE MAINTENANT.** Le
      cron ne s'exécutera pas tant que le code n'est pas **déployé en
      Production**. Or ce cron vit sur `claude/api-v1-tool-ready` — la plus
      large et la moins relue des branches en attente. Le verrou place donc de
      fait le poivre **derrière la fusion d'une grosse PR**.
      Ce n'est pas un problème aujourd'hui : sans trafic, le capteur n'a rien à
      enregistrer avant la diffusion sur WhatsApp. Mais autant le savoir
      maintenant que le découvrir dans trois semaines. Si le poivre devient
      urgent avant cette fusion, la sortie est de porter les trois fichiers du
      cron (`app/api/search/purge/route.ts`, l'entrée `vercel.json`,
      `tests/crons-appelants.test.ts`) sur une branche minuscule et de fusionner
      celle-là — le cron ne dépend d'aucun autre morceau de cette branche.
      Préalable commun aux deux voies : **savoir quelle branche Vercel sert en
      Production** (première ligne des conditions ci-dessous).

      Ce qui compte comme preuve, et rien d'autre : dans les journaux Vercel,
      une ligne
      `[search/purge] {"at":"…","issue":"termine","purgees":N,"dureeMs":…}`
      — `N = 0` convient parfaitement, c'est la LIGNE qui prouve, pas le
      chiffre. La présence de `/api/search/purge` dans `vercel.json` ne prouve
      rien. Si rien n'apparaît le lendemain de la mise en production, vérifier
      `CRON_SECRET` puis déclencher à la main :
      `curl -X POST -H "Authorization: Bearer $RECONCILE_SECRET" https://…/api/search/purge`
      ⚠️ **`SEARCH_FINGERPRINT_SALT` — REQUISE (≥ 16 caractères), sans repli.**
      Sans elle, **rien n'est enregistré** et le journal reste vide : c'est
      voulu, mais ça se confond avec « personne ne cherche ». Le serveur
      journalise un avertissement au premier appel, et la réponse admin porte
      `collecte: "désactivée"` — regarde ce champ AVANT de conclure quoi que
      ce soit d'une liste vide.
      Aucun repli sur `SUPABASE_SERVICE_ROLE_KEY` : une rotation de clé
      casserait le comptage de sessions en milieu de fenêtre sans rien
      signaler, et une fuite reconstruirait rétroactivement les empreintes de
      tous les jours passés.
      **Rotation du poivre — au basculement de journée en Haïti, jamais en
      milieu d'après-midi.** Changer ce secret coupe le comptage de sessions
      distinctes des 7 jours suivants : une même personne compte deux fois de
      part et d'autre. En le faisant tourner à minuit America/Port-au-Prince,
      la discontinuité coïncide avec celle de l'empreinte quotidienne au lieu
      de s'y ajouter.
- [ ] **Après TOUTE modification de `zabelie_search_normalize`** : réindexer
      `zabelie_products_title_norm_trgm_idx` et `..._desc_norm_trgm_idx`, puis
      mettre à jour `zabelie_search_index_guard`. Sans ça les index gardent
      les valeurs de l'ancienne définition et le rattrapage écarte des
      produits **en silence** — PostgreSQL exige `IMMUTABLE` mais ne vérifie
      pas la promesse. Contrôle : `select * from zabelie_search_index_integrity();`
      **Il tourne déjà tous les jours** dans `/api/admin/coherence` (champ
      `indexRecherche`) : c'est le seul endroit où la dérive peut naître, la
      CI ne la verra jamais — sa base a toujours un index et une fonction
      fraîchement créés, donc toujours d'accord. **À relire juste après avoir
      appliqué une migration qui touche la fonction**, sans attendre le cron.
      — chaque terme vient avec un message Kreyòl prêt à coller dans WhatsApp.
      C'est le livrable, pas la recherche.
      ⚠️ **Ce capteur ne vaut rien à catalogue vide** : il mesurera que le
      catalogue est vide. Il devient utile entre 20 et 200 fiches — la fenêtre
      où une marketplace meurt d'habitude.

- [ ] **🔴 Protéger `main` — la CI existe et ne bloque rien.** Vérifié le
      2026-07-27 : `.github/workflows/ci.yml` exécute typecheck, tests, build,
      e2e et SQL ; et `main` est **`protected: false`**. Rien n'empêche donc
      de fusionner au rouge. C'est le détecteur non branché, une couche
      au-dessus du code — et le point de contrôle humain du dépôt est
      justement la PR.
      À faire dans les réglages GitHub : exiger les vérifications de statut
      avant fusion sur `main`.
- [ ] **⚠️ La branche par défaut du dépôt est `claude/install-skills-eGRxy`,
      pas `main` — et c'est un réglage égaré, pas une seconde ligne.**
      Mesuré le 2026-07-27 : `main` porte le dernier travail fusionné
      (« Merge pull request #54 », 2026-07-26) ; la branche marquée par défaut
      date du **2026-06-22** et ne contient même pas `lib/product-kind.ts`.
      **`main` est donc bien la ligne de production**, et le défaut pointe sur
      une branche abandonnée depuis un mois.
      Conséquence immédiate : une PR ouverte sans base explicite vise la
      mauvaise branche. **Remettre le défaut sur `main` AVANT de protéger quoi
      que ce soit** — protéger `main` pendant que le défaut est ailleurs ne
      protège rien.
      Bonne nouvelle pour l'ordre des gestes : la branche de travail est
      **42 commits en avance sur `main`, avec zéro divergence**. Protéger
      `main` maintenant ne bloque donc aucun travail en cours.
- [x] **`0048_objets_requis.sql`** — ✅ **APPLIQUÉE le 2026-07-31 23:30 UTC**
      (registre : `statut = appliquee`, `preuve = journal_supabase`).
      `/api/admin/coherence` répond donc bien `source: "présence"`.
      ⚠️ **Cette case est restée cochée « à faire » deux semaines de trop.**
      L'en-tête de la migration, lui, était corrigé dès le 2026-08-04 : les
      deux documents se contredisaient, et c'est ce fichier-ci qui avait tort.
      Constaté le 2026-08-18 en interrogeant le registre plutôt qu'un
      document. Rien de grave ici — mais c'est exactement la divergence
      déclaration/constat que `0048` existe pour traquer, reproduite un étage
      au-dessus, dans la prose.
      ⚠️ **Le vrai sujet : elle ne surveillait que 2 objets.** Écrite quand le
      dépôt comptait 48 migrations, jamais étendue depuis ; le code déployé en
      appelle **53**. Étendue à 54 par **`0085_objets_requis_v2.sql`**, et
      tenue synchrone du code par `tests/objets-requis-couverture.test.ts`,
      dans les deux sens.

## Les trois boucles manuelles — et leur somme

> Elles arrivent au même moment, sur la même personne. Le plafond de Zabelie
> n'est aucun des trois seuils pris isolément : **c'est leur somme.**

| Boucle | Coût unitaire | À 100 vendeurs actifs | À 300 |
|---|---|---|---|
| **Versements** MonCash (virement + consignation) | ~3 min | ~5 h/sem | ~25 h/sem |
| **Revue des fiches** (photo, prix, catégorie, politique) | ~3 min | ~2 h/sem | ~7 h/sem |
| **Litiges / `action_required`** (`0043`) | ~10 min | ~1 h/sem | ~3 h/sem |
| **Total** | — | **~8 h/sem** | **~35 h/sem** |

⚠️ **Ce tableau est de l'arithmétique, pas une mesure.** Les coûts unitaires
sont estimés ; 4 fiches/vendeur/mois et 1 retrait/vendeur/semaine sont des
hypothèses. La première commande réelle donnera le premier chiffre vrai.

**Conclusion opérationnelle** : le plafond d'une personne seule est autour de
**150 à 200 vendeurs actifs**, pas les 300 que le seul versement laissait
espérer.

### Seuil de la revue systématique — posé maintenant

**Au-delà de ~60 fiches par semaine**, la revue de chaque fiche cesse d'être
tenable en même temps que les deux autres boucles. À ce seuil, deux sorties,
et **une seule est honnête** :

- **un second relecteur** — la revue reste systématique, la promesse tient ;
- **une revue par échantillon** (priorité aux nouveaux vendeurs et aux
  catégories à risque) — mais alors **`/produits-interdits` §8 devient faux**.
  Ce paragraphe promet publiquement que chaque fiche est examinée avant sa
  mise en ligne. Le relâcher exige de **publier une v2 de la politique**, pas
  de changer discrètement de pratique : c'est précisément ce que la version
  sert à empêcher.

C'est la même mécanique que l'apurement manuel : une boucle qui ne casse
jamais franchement, qu'on saute une semaine chargée, puis deux.

## 🔒 CONDITIONS D'OUVERTURE — à lever AVANT la première transaction réelle

> Ce ne sont **pas des tâches**. Une tâche peut glisser d'une semaine à l'autre
> sans que rien ne se casse ; une condition d'ouverture a un moment de
> fermeture nommé, et ce moment est **la première commande réelle**
> (`docs/22-PREMIERE-COMMANDE-REELLE.md`).
>
> Pourquoi cette distinction plutôt qu'une case à cocher de plus : un écart
> consigné sans échéance devient une conformité par usure. Au bout de trois
> mois, plus personne ne se souvient que le contrôle n'a jamais tourné, et le
> vert de la CI se lit comme une preuve qu'il a tourné.

- [ ] **⚖️ D-4 — le sens de l'arrondi.** Déjà détaillée plus bas dans
      « Paiements ». Reprise ici parce qu'elle partage le même moment de
      fermeture : la ligne n°1 du registre doit dire sous quelle règle elle a
      été produite.

- [ ] **🔐 Isolation RLS des commandes — exécuter le test sous un VRAI JWT.**

      **Ce qui EST fait** (2026-08-02) : `supabase/tests/orders_rls_isolation.test.sql`
      exerce les policies réelles de `orders` sur un Postgres 16, avec six cas,
      et il est éprouvé par trois mutations qui le font tomber chacune sur le
      cas visé (policy acheteur retirée → cas 1 ; policy rendue permissive →
      cas 2 ; policy vendeur retirée → cas 4).

      **Ce qui N'EST PAS fait, et qu'il ne faut jamais présenter comme une
      conformité** : aucun JWT n'est émis, signé ni vérifié. `auth.uid()` est
      un **stub** qui lit un réglage de session (`supabase/tests/_bootstrap.sql`).
      Ce qui est exercé, c'est le **moteur de policies** avec une identité
      choisie — pas la chaîne complète « jeton GoTrue → PostgREST → policy ».

      **Pourquoi ça n'a pas été fait** : le test réel exige une branche
      Supabase, réservée au plan Pro (constaté le 2026-08-02 :
      `PaymentRequiredException — Branching is supported only on the Pro plan
      or above`). Le coût de la branche elle-même est négligeable —
      **0,01344 $/heure**, soit quatre centimes pour trois heures — mais
      l'abonnement mensuel ne l'est pas, et il a été jugé, à raison, un mauvais
      échange pour protéger un chemin que personne n'emprunte : **0 commande,
      0 produit, 1 profil** en base au moment de la décision.

      **Comment la lever, le jour venu** : passer le projet en Pro le temps
      d'une branche éphémère, y rejouer les migrations, créer deux acheteurs et
      un vendeur via GoTrue (vrais comptes, vrais jetons), appeler
      `/api/v1/get_user_orders` avec le jeton de chacun, vérifier qu'un
      acheteur ne voit que ses achats **et qu'un vendeur ne voit aucun achat**.
      Puis détruire la branche — et le **vérifier** par `list_branches`, pas le
      prévoir.

      **Ce que ça garde ouvert entre-temps** : si Supabase changeait la façon
      dont `auth.uid()` résout la revendication, ou si PostgREST cessait de
      propager le rôle `authenticated`, aucun test actuel ne le verrait.

- [ ] **💱 `USD_HTG_RATE` — POSER CETTE VARIABLE EST UN GESTE BLOQUÉ.**

      Aujourd'hui elle est vide (`.env.example:16`), et le checkout USD répond
      **422** plutôt que d'inventer un taux. C'est le bon comportement, et il
      rend le risque **dormant, pas absent**.

      **Le jour où tu la poses, tu fais trois choses d'un coup**, et rien dans
      le dépôt ne le dira à celui qui la posera — peut-être toi, dans trois
      mois, sans ce contexte : tu ouvres le rail **Stripe**, tu ouvres le rail
      **Zelle**, et tu **démarres une horloge** que personne ne surveille.

      **Deux préalables, à lever AVANT de renseigner la variable :**

      1. **Séparer les deux fonctions.** `usdCentsFromHtg` est aujourd'hui
         appelée sur un chemin d'AFFICHAGE (fiche produit, formulaire de
         recharge) **et** sur un chemin d'ÉCRITURE — `app/api/checkout/route.ts:209`
         → `payments.expected_usd_cents`, et
         `app/api/zabelie/topup/orders/route.ts:117` →
         `zabelie_topup_orders.expected_usd_cents`. Même fonction, même
         variable d'environnement, deux natures. Il faut deux fonctions
         distinctes, pour que le compilateur puisse dire laquelle est appelée
         où — sinon la garantie « affichage seulement » repose sur la
         vigilance.

      2. **Un mécanisme de fraîcheur.** Le bon comportement existe déjà, il
         suffit de l'étendre : ajouter `USD_HTG_RATE_AS_OF` à côté de la
         valeur, et rendre le **même 422** au-delà de N jours. Refuser plutôt
         qu'inventer, exactement comme le fait déjà l'absence de taux.

      **Pourquoi c'est plus grave qu'une réclamation.** `expected_usd_cents`
      est figé au checkout. La confirmation Zelle
      (`app/api/admin/confirm-zelle/route.ts:62`) et le webhook Stripe
      comparent le montant reçu à **ce chiffre figé**. Un taux périmé ne
      produit donc pas une erreur visible : il produit une **CONFIRMATION**.
      Le système déclare que tout va bien pendant que la plateforme absorbe
      l'écart de change.

- [ ] **⚖️ QUESTION OUVERTE — combien de temps `expected_usd_cents` reste-t-il
      opposable ?** (arbitrage porteur, du même genre que D-4)

      Un virement Zelle met plusieurs jours à arriver. Le montant en dollars
      est figé au moment du checkout. Donc :

      * **s'il n'expire jamais** — un acheteur peut virer trois semaines plus
        tard, au taux d'il y a trois semaines, et c'est la plateforme qui
        absorbe l'écart ;
      * **si le délai est trop court** — on invalide des paiements
        légitimement en route, ce qui est pire : l'argent est parti.

      Ce n'est pas un défaut à corriger, c'est un **nombre à choisir**. Et il
      doit être choisi **avant** d'écrire la séparation des deux fonctions,
      sinon la séparation sera à réécrire.

      Ni Claude ni personne d'autre que le porteur ne tranche ce nombre.

- [ ] **🧾 Première commande réelle** — `docs/22-PREMIERE-COMMANDE-REELLE.md`.
      C'est l'événement qui ferme les deux conditions ci-dessus. Il n'a pas
      lieu tant qu'elles ne sont pas levées **ou explicitement acceptées par
      écrit** — l'accepter est un choix légitime, l'oublier ne l'est pas.

- [x] **`sharp` — correction préparée le 2026-09-07.** Next 16.3.4 embarque
      sharp 0.35.4, corrigé pour GHSA-f88m-g3jw-g9cj. Browserslist 4.28.9 et
      nanoid 3.3.18 corrigent les autres avis détectés. `npm audit` : zéro
      vulnérabilité dans l'arbre installé. Le test surveille maintenant la
      version corrigée et le décodage/redimensionnement d'une image.
      L'audit de production devient bloquant en CI. Ce constat porte sur la
      branche de correction ; la mise en production reste à vérifier après fusion.
      L'acceptation du 2026-08-02 et son réexamen daté sont remplacés par cette
      correction ; l'historique reste consultable dans Git.

## ⚠️ Risque de FUSION — la promesse de livraison corrigée sur DEUX branches

La promesse « livraison instantanée » a été retirée à deux endroits, sur deux
branches différentes, à quelques heures d'intervalle :

* `claude/promesse-livraison-instantanee` (depuis `main`) — corrige
  `home.stat3.v`, `product.delivery` et `home.sub` en **fr** et **ht** ;
* `claude/api-v1-tool-ready` — corrige `product.delivery` en **fr**, **ht**,
  **en** et **es**, et porte la garde `tests/promesse-livraison.test.ts`.

**Les deux touchent les mêmes clés de `lib/i18n.ts`.** Une fusion mal résolue
peut donc RESSUSCITER la promesse — c'est exactement ce qui s'est déjà produit
une fois : `home.stat3.v` avait été corrigée, `product.delivery` oubliée, puis
traduite en anglais et en espagnol. La promesse a gagné deux langues pendant
qu'on la croyait supprimée.

**Ce qui protège** : `tests/promesse-livraison.test.ts` échoue si une clé de
livraison reprend une formule de délai, dans n'importe laquelle des quatre
langues. Il vit sur `api-v1-tool-ready` — donc **tant que cette branche n'est
pas fusionnée, `main` n'a aucune garde**. À vérifier au moment de la fusion :
la suite doit être verte APRÈS résolution des conflits, pas seulement avant.

**Question de fond qui n'appartient qu'au porteur** — voir aussi ci-dessous :
`main` porte encore, en kreyòl, la proposition de valeur d'AVANT le pivot
(« Modèl, fòmasyon, beat, akonpayman… »), quand le français décrit déjà une
marketplace de pièces détachées. Ce n'est pas une traduction en retard, c'est
le pivot à moitié propagé — et c'est la langue de référence du marché qui le
montre le plus. `home.h1.a` → `home.h1.d` (« Vendez vos produits digitaux et
vos talents ») portent la même chose dans les DEUX langues. La question n'est
pas « quel libellé » mais **quelle est la promesse d'accueil de Zabelie
maintenant, en kreyòl d'abord**.

## Rétention du capteur de demande — tranché à 90 jours

- [ ] **`0053_search_retention_90j.sql` — écrite, NON APPLIQUÉE.** Passe
      `zabelie_search_config.retention_days` de **180 à 90**.

      **Pourquoi ce n'est pas un arbitrage** : le seul lecteur de la table est
      déjà plafonné à 90 jours — `app/api/admin/search-demand/route.ts:40`,
      `Math.min(90, …)` — et `zabelie_search_demand` est révoquée pour `anon`
      et `authenticated` (`0047:248`), donc il n'existe aucun autre chemin de
      lecture. Les jours 91 à 180 étaient conservés **sans que quiconque
      puisse les voir** : que du risque, aucun usage. 180 n'avait d'ailleurs
      jamais été choisi — c'était le défaut écrit d'un trait avec
      `min_sessions` et `min_length`.

      Ce que ça réduit concrètement : la fenêtre pendant laquelle des termes
      **en clair** (`0047` nomme les cas — « klinik avòtman », « tès VIH »,
      « avoka pou divòs ») coexistent sous une même empreinte de session. À
      faible trafic, une suite de recherches reste distinctive même sans
      identifiant qui traverse les jours ; c'est le seul paramètre qu'on
      contrôle, on le divise par deux.

      **Si le plafond de la route bouge un jour, c'est LUI qu'il faudra
      rediscuter, et cette rétention avec.**

      La migration ne supprime rien elle-même : elle change un paramètre, et
      c'est le passage suivant de la purge qui applique la borne. Elle affiche
      le compte des lignes concernées **avant** de modifier quoi que ce soit,
      et échoue (`ZB053`) si `retention_days` ne vaut pas 90 après coup.

- [ ] **`zabelie_fulfillment_sweep` (`0043`) n'a toujours aucun appelant** —
      même défaut que la purge, encore ouvert. Elle est exemptée dans
      `tests/crons-appelants.test.ts` pour une raison précise : `0043` est
      **non appliquée** et porte trois valeurs à arbitrer (`docs/21`), donc un
      cron déclaré aujourd'hui appellerait une fonction absente de la base et
      échouerait chaque jour.
      **Condition, pas tâche : la route et l'entrée `vercel.json` se câblent
      DANS LE MÊME GESTE que l'application de `0043`**, et l'exemption se
      retire alors du test — qui échouera de lui-même si on l'oublie dans
      l'autre sens (une exemption dont la fonction a gagné un appelant est
      signalée comme périmée).

## Accueil — ce que le croisement des clés i18n a mis au jour

> `tests/i18n-cles-mortes.test.ts` croise chaque clé de `lib/i18n.ts` avec ses
> sites d'appel. Deux clés mortes ont produit des défauts VISIBLES, corrigés :
> `home.cta.sell` (bouton vendeur disparu du hero — c'est ce qui faisait lire
> le `h1` acheteur comme un choix de positionnement) et `nav.logout`
> (`sign-out-button.tsx` affichait « Déconnexion » **en dur**, donc en français
> à un utilisateur kreyòl). Restent **cinq clés à trancher**, exemptées avec
> leur raison dans le test — le test les rappelle à chaque exécution, et
> l'exemption échoue d'elle-même si la clé regagne un appelant.

- [ ] **`home.badge`** (« La marketplace haïtienne ») — résidu de
      l'assainissement du hero. Supprimer des quatre langues, ou rebrancher.
- [ ] **`sec.free.badge`** (« GRATUIT ») — `sec.free` et `sec.free.sub` sont
      rendues, la pastille ne l'est pas. Écart d'affichage, pas un résidu.
- [ ] **`product.pay.loading`** (« Redirection vers MonCash… ») — jamais rendu :
      le bouton ne montre rien pendant la redirection. **À vérifier sur le
      chemin réel** : sur 3G, un bouton qui ne réagit pas se reclique.
- [ ] **`order.ref`** (« N° de commande ») — la référence `ZB-…` de `0042` est
      lue et affichée, jamais avec ce libellé.
- [ ] **`status.draft`** — supplantée par une décision produit explicite
      (`app/vendre/page.tsx:126`), conservée si la revue humaine cesse un jour
      d'être systématique. La seule des cinq qui ne demande rien.

- [ ] **🔴 `components/account-actions.tsx` est un îlot entièrement en
      français** — « Supprimer votre compte ? », « Exporter mes données », et
      le texte du `window.confirm` qui explique l'anonymisation légale. Aucune
      clé i18n, donc **le croisement ne le voit pas** : il ferme « traduit mais
      jamais branché », pas « jamais traduit ». C'est l'écran de SUPPRESSION DE
      COMPTE — celui où un malentendu de langue coûte le plus cher.

- [ ] **Débord horizontal à 360 px en FR et ES** (`scrollWidth` 371 / 372 pour
      360 de viewport) — la barre de navigation : le bouton « Vendre » /
      « Vender » plus le sélecteur de langue. **Mesuré, et pré-existant** : la
      même mesure sur l'état d'avant ce chantier rend exactement 371 / 372.
      Ne se voit **ni en kreyòl ni en anglais** (« Vann », « Sell » tiennent,
      `scrollWidth` = 360 pile) — c'est la vérification en QUATRE langues qui
      le révèle, pas trois. Même famille que RES-01.
      Le `h1` nouveau, lui, tient dans les quatre : 320 px de large, bord droit
      340, et le bouton vendeur du hero fait 44 px de haut (seuil BL-124).
      Asymétrie connue et acceptée : le `h1` prend 2 lignes en kreyòl, 3 en
      anglais et espagnol, **4 en français** — la langue de référence est la
      plus courte, ce qui est le bon sens de l'écart.

## Observabilité — signaux non bloquants à ajouter

### Audit externe Codex (2026-08-10) — verdict après contre-vérification

> ⚠️ **L'audit a mélangé DEUX projets.** Les chemins qu'il cite
> (`C:/Users/Philippe/marketplace-hub/vite.config.ts`, `src/services/
> monCashService.ts`, React Router, 82 tests, 50 fichiers `@ts-nocheck`)
> appartiennent à **marketplace-hub** — l'application Vite de `zabely.com`,
> sur le poste du porteur. **AUCUN de ces fichiers n'existe dans
> `uniondigitale`** (vérifié : ni vite.config, ni src/, ni react-router,
> ni un seul `@ts-nocheck` ; 263 tests, pas 82). La base examinée, elle,
> est bien `zabelie-digi` (les comptes concordent). Le « feu rouge » agrège
> donc les défauts d'un AUTRE dépôt avec notre base.

- [ ] 🚨 **TRANCHÉ le 2026-08-10 : ARCHIVER `marketplace-hub` / zabely.com.**
      Décision demandée au connecteur par le porteur (« choisis la meilleure
      option »), rendue avec ses motifs — le porteur peut la casser, mais
      qu'elle soit écrite :

      **Pourquoi archiver plutôt que repointer.** (1) La décision d'identité
      du 2026-07-24 dit qu'il n'existe QU'UN projet Zabelie — ce dépôt, celui
      qui porte l'infrastructure financière ; repointer marketplace-hub vers
      une autre base le maintiendrait comme SECOND magasin sous une marque
      quasi identique, et tout ce que l'audit lui reproche (source map
      publique qui expose le code, CSP affaiblie, 50 fichiers hors typage,
      dernier commit GitHub le 27 AVRIL + 128 changements locaux jamais
      commités) resterait à corriger dans un dépôt que plus personne ne
      maintient. (2) Son nom public viole la règle de nommage (« Ne jamais
      écrire Zabely »). (3) Ses promesses sont celles que Zabelie a refusées
      pièce par pièce : NatCash (⛔), PayPal, « −20 % », « livraison rapide »,
      numéro WhatsApp faux. (4) Repointer coûte du travail récurrent ;
      archiver en coûte une fois.

      **Ce qui a été vérifié avant de trancher** : le dépôt GitHub est
      `eliezerphilippe0-spec/Zabelie` (privé, dernier push 2026-04-27 — la
      date exacte que l'audit cite). La liaison du bundle zabely.com à
      `zabelie-digi` n'a PAS pu être confirmée d'ici (réseau sortant du
      conteneur bloqué vers ce domaine) — c'est l'étape 0 ci-dessous.

      **Précision porteur (2026-08-10) : `zabelie.com` est LE domaine acheté
      du projet.** Il doit donc finir branché sur CE dépôt (uniondigitale sur
      Vercel) — et l'hypothèse la plus probable est qu'il sert AUJOURD'HUI la
      vieille application Vite : l'audit ouvre sur « zabelie.com est
      accessible » en décrivant le bundle de marketplace-hub, et l'incident
      « catalogue indisponible » du 2026-08-09 renvoyait le HTML du site
      Zabély quand l'app interrogeait sa variable `NEXT_PUBLIC_SUPABASE_URL` —
      ce qui arrive précisément si cette variable a reçu le domaine du site au
      lieu de l'URL Supabase. À VÉRIFIER à l'étape 0, pas à supposer.

      **Exécution — gestes du porteur, dans l'ordre :**
      ✅ **BASCULE FAITE le 2026-08-10, vérifiée de l'extérieur** : zabelie.com
      rend « Zabelie — La marketplace haïtienne » (`_next/` présent, zéro
      « Zabely »). Découverte en chemin : le vieux site Vite était hébergé
      sur VERCEL (pas Hostinger) depuis avril, domaine accroché à ce vieux
      projet — le geste réel a été un TRANSFERT de domaine entre projets du
      même compte, pas un changement DNS. Étape 3 réalisée par le transfert
      même (l'ancien projet a perdu le domaine). Étape 6 TOMBÉE : le vieux
      bundle (1 Mo, index-6JaXkId_.js) audité de l'extérieur — librairie
      supabase-js présente (8 mentions, grep à connu-positif) mais AUCUNE
      URL *.supabase.co, ni ddditxykopuxxqzgkqwy, ni oqnt : buildé sans
      base configurée (d'où sa page noire), rien à révoquer. Restent : (a)
      NEXT_PUBLIC_SITE_URL + Redeploy · (b) Site URL Supabase · (c) URLs
      MonCash (2 bis) · étapes 4-5 (archiver le dépôt Zabelie, pauser oqnt).
      0. Ce que sert `zabelie.com` aujourd'hui : afficher son code source.
         `/assets/index-….js` + « Zabély » = la vieille app Vite ;
         `/_next/` = déjà la bonne. Chercher aussi « supabase.co » : si
         `ddditxykopuxxqzgkqwy` figure dans le bundle VITE, il tourne sur
         NOTRE base → suite urgente.
      1. **Brancher `zabelie.com` sur le projet Vercel d'uniondigitale**
         (Vercel → Settings → Domains → Add). C'est un RATTACHEMENT, pas une
         redirection : le domaine acheté doit servir la vraie marketplace.
         Si `zabely.com` est aussi possédé : 301 → `zabelie.com`.
      2. Après rattachement : `NEXT_PUBLIC_SITE_URL=https://zabelie.com`
         (Vercel, Production+Preview) et Supabase Auth → Site URL =
         `https://zabelie.com`, puis REDÉPLOYER — variable NEXT_PUBLIC,
         inlinée au build.
      2 bis. **Revenir dans le portail MonCash Business** et remplacer les
         trois URLs posées avec le domaine `.vercel.app` :
         Website Url → `https://zabelie.com` ·
         Return Url → `https://zabelie.com/api/moncash/return` ·
         Alert Url → `https://zabelie.com/mes-achats`.
         ⚠️ Tant que ce geste n'est pas fait, un paiement lancé depuis
         `zabelie.com` renvoie l'acheteur vers l'ancien domaine — le
         paiement est confirmé (la vérité est serveur-à-serveur), mais
         l'acheteur atterrit ailleurs que là où il a payé.
      3. Mettre hors ligne l'ancien déploiement Vite (son hébergeur), une fois
         le domaine détaché.
      4. Archiver le dépôt GitHub `eliezerphilippe0-spec/Zabelie`
         (Settings → Danger Zone → Archive). Le dossier local
         `marketplace-hub` : zipper puis supprimer, ou garder hors de tout
         déploiement.
      5. Mettre en pause le projet Supabase « Zabelie » (`oqnt…`) — APRÈS
         l'étape 3, jamais avant.
      6. Si l'étape 0 a confirmé la liaison à `zabelie-digi` : la rotation de
         la clé anon legacy (déjà au registre via la migration vers les clés
         `sb_…`) fermera l'accès résiduel du vieux bundle.
- [x] **RPC facture par jeton sans garde de forme ni débit** — constat RETENU,
      corrigé côté application le 2026-08-10 : `estTokenFacture` (24 car.
      base64url exacts, vérifié contre 0 jeton historique) + 30 lectures/min
      par IP AVANT la RPC. `tests/facture-token.test.ts`, mutation au rouge.
- [ ] **Advisors performance Supabase** (~25 politiques RLS ré-évaluant
      `auth.uid()` par ligne, ~16 FK non indexées, ~15 politiques permissives
      multiples) — plausible, non bloquant à 0 commande. À traiter par UNE
      migration dédiée (index FK + `(select auth.uid())`) quand le trafic
      existera, jamais en catimini dans un autre lot.
- [ ] **Protection « mots de passe compromis » désactivée** (Supabase Auth →
      HaveIBeenPwned) — un interrupteur dans le tableau de bord, déjà relevé
      par notre propre passage d'advisors du 2026-08-09.

**Constats de l'audit NON retenus pour ce dépôt, et pourquoi** :
« Aucun cron » — les 7 crons Vercel existent et sont visibles dans le tableau
de bord (capture porteur du 2026-08-09) ; le compte de l'auditeur n'avait
simplement pas accès au projet Vercel. « Storage sans politique RLS » — par
CONSTRUCTION : les fichiers partent exclusivement en URL signée service-role
via /api/download, aucun client ne touche le bucket. « 400 sur in_stock /
label_es » — déjà documenté ici même : `label_es` corrigé (PR #80),
`in_stock` attend B2. « Source map publique, CSP unsafe-inline, npm audit
React Router/ws/nanoid, ESLint 54 erreurs » — marketplace-hub, pas nous
(constat historique : 3 high, toutes `sharp`/libvips ; correction préparée
le 2026-09-07, voir le suivi ci-dessus).

- [ ] **`/mes-achats` est encore à moitié en français en dur** — le bloc de
      remise ajouté par le lot « surfaces » passe par `lib/i18n.ts` (quatre
      langues), mais le titre de la page et les libellés statiques
      (« Remise à convenir avec le vendeur », « Service · mise en relation »)
      sont antérieurs et ne sont pas traduits. Un acheteur kreyòl voit donc une
      page mixte. Six clés à ajouter ; aucun mécanisme ne le signalera —
      `Record<I18nKey, string>` vérifie que chaque langue porte chaque clé,
      jamais qu'un écran passe par une clé.

- [ ] **Deux projets Supabase, et celui qui s'appelle « Zabelie » n'est PAS la
      base de Zabelie.** Constaté le 2026-08-09 en cherchant où appliquer
      `0043`. Le projet nommé **`Zabelie`** (`oqnt…`, us-east-1) porte un tout
      autre schéma — `vendors`, `affiliates`, `courses`, `rentals`,
      `registries` — sans aucune table `zabelie_*` ni registre de migrations.
      La production de ce dépôt est le projet nommé **`zabelie-digi`**
      (`dddi…`). Un jour de fatigue, l'éditeur SQL ouvert sur le mauvais
      projet, et une migration part dans une base étrangère : le nom est le
      seul repère visible dans l'interface, et il désigne l'inverse de ce
      qu'on croit. À renommer, ou à archiver s'il ne sert plus.

- [x] **Quatre fonctions de `0042` ont un `search_path` mutable** —
      `zabelie_order_ref_candidate`, `zabelie_assign_order_ref`,
      `zabelie_orders_ref_on_insert`, `zabelie_orders_ref_immutable`. Relevé
      par le linter Supabase (WARN), antérieur au 2026-08-09 et sans rapport
      avec `0043`. C'est la règle dure n°4 (« `search_path` épinglé ») non
      tenue sur un lot. Correctif : une migration qui refait les quatre avec
      `set search_path = public`, rien d'autre.

      **Résolu par `0093` (2026-09-03) — et le lot était de ONZE, pas quatre.**
      Mesuré dans `pg_proc.proconfig` : sept autres gardes avaient le même
      défaut, réparties sur `0055`, `0071`, `0073`, `0080`, `0081` ×2 et
      `0090` — sept migrations successives, chacune relue. Un défaut qui
      survit à sept revues ne se corrige pas en relisant mieux : il faut un
      contrôle qui le voie à la migration suivante. Il est GÉNÉRAL, pas une
      liste de onze noms : `supabase/tests/search_path_epingle.test.sql`
      refuse toute fonction de `public` hors extension sans `search_path`,
      et prouve d'abord qu'il sait en voir une (S1, cas fabriqué). Trois
      mutations rouges avant de lui faire confiance.

      ⚠️ **Et `0093` a coupé les commandes — 4 h 29 de panne totale, mesurée
      le 2026-09-03.** `zabelie_order_ref_candidate` appelle `gen_random_bytes`
      sans le qualifier ; sur Supabase pgcrypto vit dans `extensions`, et
      `search_path = public` seul ne l'y trouve plus. Chaque `insert into
      orders` levait 42883 dans le trigger. Le porteur l'a vu au premier achat
      réel : trois `POST /rest/v1/orders → 404` à 17:40 UTC, « Création de la
      commande impossible ». Corrigé par `0094` (`search_path = public,
      extensions` sur cette seule fonction — la seule de `public` qui appelle
      une fonction d'extension, mesuré par `prosrc`).

      **Le fait qui compte n'est pas la régression, c'est que la CI était
      verte.** `0001` crée pgcrypto sans schéma ; sur le Postgres nu du
      harnais elle tombe dans `public`, donc `search_path = public` y résout
      ce qu'il ne résout pas en production. `order_ref.test.sql` insérait bien
      dans `orders` — et ne pouvait pas échouer. Mesuré sur un Postgres 16
      local : harnais d'avant → 55 verts avec `pgcrypto@public` ; harnais
      fidèle (`_bootstrap.sql` pose pgcrypto dans `extensions` + `search_path`
      du rôle) sans `0094` → rouge dès `affiliation.test.sql` avec l'erreur
      exacte de production ; avec `0094` → vert ; pgcrypto remis dans `public`
      → `OR0` rouge. Ce dernier cas est le garde du harnais lui-même.

      ⚠️ **Écart de convention au registre, non corrigé** : les lignes de
      `0091` et `0092` portent dans `sha256` l'empreinte BRUTE du fichier
      (inscrites par `0092` et `0093`), là où `0089`, `0090` et la ligne de
      `0093` (par `0094`) portent l'empreinte CANONIQUE du script de `0041`.
      Une passe de registre les réalignera ; `scripts/zabelie-migration-hash.
      mjs --sql` sait produire les `update`.

- [x] **`seller_is_active` est exécutable par `anon` en `security definer`** —
      même relevé. Peut être délibéré (elle sert l'affichage public d'une
      fiche vendeur), mais aucune trace ne le dit. À confirmer ou révoquer,
      comme `0049` et `0050` l'ont fait pour deux oublis du même genre.

      **Confirmé par `0093` (2026-09-03), et la raison n'est pas celle qu'on
      croyait.** Elle ne sert pas « l'affichage d'une fiche » : elle est
      appelée par la policy `products_public_read_published` (`0017:80`), et
      une policy s'évalue sous le rôle du LECTEUR. Révoquer `anon` n'aurait
      fermé aucune fuite — il aurait vidé le catalogue public pour tout
      visiteur non connecté, en silence, puisque RLS filtre au lieu de lever.
      La nécessité est écrite dans `comment on function` et ASSERTÉE par la
      post-condition de `0093` et par S3 du test : une révocation future
      échoue avec sa raison sous les yeux.

- [ ] **`zabelie_biz_get_invoice_by_token` : le garde de débit est
      contournable — arbitrage porteur.** Elle est volontairement publique
      (`docs/13` §RPC, `docs/39` matrice : ✔ `anon`), et son seul appelant
      dans le code est `app/facture/[token]/page.tsx:93`, qui la passe par le
      client SERVICE derrière un `rateLimit(30/min par IP)`. Mesuré le
      2026-09-03 : `has_function_privilege('anon', …) = true`. Un appel
      direct à `/rest/v1/rpc/zabelie_biz_get_invoice_by_token` avec la clé
      `anon` **ne passe par aucune limite de débit** — le garde de l'app ne
      protège que l'app. Le jeton est opaque, la fenêtre est étroite, mais
      elle existe et rien ne la mesure. Deux options, **à trancher, pas à
      prendre** : (a) révoquer `anon` et `authenticated` — un `revoke` d'une
      ligne, et `docs/13` + `docs/39` à mettre d'accord dans la même PR ;
      (b) la garder publique et l'écrire comme telle avec sa raison. Le
      cas est différent de `seller_is_active` : ici aucune policy ne
      l'appelle, la révocation ne casserait rien de mesuré.

- [ ] **Catégories sans `label_es`** — la garde de `0052` est un contrôle
      PONCTUEL : elle ne voit que les catégories existant à sa position dans
      la suite des migrations. Une catégorie créée ensuite s'affichera en
      français **sans que rien ne le dise** — le repli `label_es || label_fr`
      est silencieux par construction.

      Y répondre en durcissant la garde transformerait le `nullable` en
      décoration et bloquerait une migration produit sur une question de
      vocabulaire. La bonne forme est un contrôle **quotidien et non
      bloquant**, du même genre que `zabelie_objets_requis` (`0048`) :
      compter et NOMMER les catégories non traduites dans
      `/api/admin/coherence`. Vaut aussi pour `label_en` et `label_kr`.

## Paiements (rappels)

> **Une seule de ces décisions bloque la première commande : D-4.** Un produit
> à 25 gourdes, sans coupon, sous la règle actuelle, traverse tout le parcours
> — D-5 (seuil zéro), D-6 (qui paie la remise de fidélité) et le palier Elite
> ne s'y opposent pas. Elles gagnent même à être tranchées **après**, avec ce
> que la vente aura appris.
>
> D-4 n'est pas plus bloquante — elle est seulement plus simple à prendre
> avant. Un registre append-only accueille très bien un changement de règle
> dans le temps : c'est même sa raison d'être. Ce qu'il exige, c'est que
> chaque ligne dise **sous quelle règle** elle a été produite — et ça, rien ne
> l'enregistre aujourd'hui. Donc deux chemins valables : trancher D-4 avant
> (le plus simple), ou **acheter d'abord et noter à la main que la ligne n°1 a
> été produite sous `round`**. Ce qu'il ne faut pas faire, c'est changer la
> règle sans que personne ne sache laquelle s'appliquait à quoi.

- [ ] **🔴 `0045_profile_on_signup.sql` — À APPLIQUER, et à vérifier AVANT la
      première commande.** Le profil n'était créé qu'à un seul endroit :
      l'insert côté client de `connexion-form.tsx`, et **uniquement** dans la
      branche où `signUp` renvoie une session — donc uniquement si la
      confirmation par e-mail est **désactivée**. Aucun déclencheur en base ne
      prenait le relais.
      **Si la confirmation est active : aucun acheteur n'obtient jamais de
      profil.** Ce n'est pas un cas de test, c'est le parcours d'inscription
      entier. Le réglage se lit en un clic dans les paramètres Auth de
      Supabase — commence par là.
      **Forme de l'échec, vérifiée** : `orders.buyer_id` référence
      `profiles(id)`, donc l'achat échoue en violation de clé étrangère et
      `/api/checkout` renvoie « Création commande échouée » (500). **Rien
      n'est écrit** — pas de commande orpheline, pas de ligne de grand livre.
      Bénin pour le registre, bloquant pour l'acheteur, et illisible pour lui.
      **⚠️ Ne PAS désactiver la confirmation e-mail pour débloquer** : toute
      la légitimité de l'auto-réception de `0043` repose sur un avis envoyé à
      une adresse joignable. Le contournement le plus tentant casse le
      mécanisme d'expédition.
      **Exposition de `display_name` — mesurée le 2026-07-27, avant d'allonger
      quoi que ce soit.** Le nom n'apparaît sur **aucune page publique** (ni
      fiche produit, ni avis) ; les e-mails vendeur ne portent **pas** le nom
      de l'acheteur ; il n'existe **aucune messagerie**. Donc aujourd'hui
      **aucun chemin ne mène d'un compte renommé à un autre utilisateur**, et
      l'usurpation a peu de portée. C'est pour ça que le filtre actuel suffit
      — et c'est aussi pourquoi allonger la liste (« MonCash », « Digicel »)
      serait du théâtre : `Zabelye`, un « I » à la place du « l » ou une
      lettre cyrillique passent tous.
      **Conséquence assumée, à ne pas découvrir plus tard** : le filtre est
      sans exemption de rôle, donc **la plateforme elle-même** ne peut plus
      créer de compte affiché « Zabelie » ou « Support Zabelie » — ni depuis
      l'app, ni en back-office avec la clé de service. C'est voulu. Si un
      compte support devient nécessaire, la voie n'est PAS de retirer le
      filtre : c'est d'ajouter une colonne de marquage officiel, de l'afficher
      partout où le nom l'est, puis de n'autoriser le nom réservé qu'aux
      lignes marquées. Le nom d'abord et le marqueur ensuite laisserait une
      fenêtre où « Support Zabelie » n'est vérifiable par personne.
      **À traiter DANS le même geste que le marqueur** : le repli d'inscription
      est « Kont » pour tout le monde. Invisible aujourd'hui, puisque le nom
      n'est exposé nulle part — mais le jour où il s'affiche, plusieurs
      comptes « Kont » indistinguables apparaîtront ensemble. La réponse
      (suffixe, nom déduit autrement, invitation à se nommer) se décide avec
      l'exposition, pas avant : c'est le même chantier.
      **⚖️ La vraie décision arrive avec la première exposition** : le jour où
      `display_name` s'affiche sur une fiche boutique, dans un avis ou dans un
      message reçu par un vendeur, aucune liste ne suffira — il faudra un
      **marqueur visuel de compte officiel**. À trancher AVANT d'exposer le
      nom, pas après.
      Le nom affiché vient du navigateur, sans validation serveur : un compte
      « Support Zabelie » qui écrit à des vendeurs est le scénario le plus
      coûteux sur un marché où la confiance passe par WhatsApp. `0045` refuse
      les variantes de `zabelie`/`zabely` (comparaison sur une forme
      normalisée, donc « Z-a-b-e-l-i-e » aussi) et **replie** sur l'e-mail
      plutôt que de rejeter — un rejet fermerait l'inscription, ce qu'un
      déclencheur ne doit jamais faire. Restent deux choix qui te
      reviennent : **la liste** (faut-il y ajouter « MonCash », « Digicel »,
      des noms d'employés ?) et **la sanction** (repli silencieux, ou refus
      explicite en amont, côté formulaire, où l'on peut expliquer).
      Contrôle à passer une fois appliquée :
      `select u.email, u.email_confirmed_at, p.id as profil from auth.users u
       left join profiles p on p.id = u.id order by u.created_at desc limit 5;`
      — aucun `profil` à `null`.
- [ ] **⚖️ D-4 — TRANCHER LE SENS DE L'ARRONDI (décision porteur).** `round`
      (état actuel, la fraction va à la plateforme) ou `floor` (elle va au
      vendeur, ≤ 1 HTG par vente). Personne n'a tranché : le porteur a donné
      un avis (`floor`) sans « go », l'agent recommande `floor`. À décider
      **avant la première vente** — le registre est append-only, chaque ligne
      écrite avant porte l'ancienne règle pour toujours. Analyse chiffrée :
      `docs/02` §D-4.
      **Si `floor` : trois gestes, et l'ORDRE est la sécurité** —
      (1) appliquer `0044_commission_floor.sql` ; (2) passer
      `ROUNDING_IN_FORCE` à `"floor"` dans `lib/commission.ts` ;
      (3) redéployer. Dans cet ordre, l'intervalle donne au vendeur **plus**
      que ce qui lui est annoncé. Dans l'autre, il lui promet une gourde qu'on
      ne verse pas. Puis inscrire l'empreinte au registre `0041` — c'est ce
      que lit la sonde d'arrondi de `/api/admin/coherence`, qui signale un
      désaccord entre la constante et le journal. Les annonces (FAQ,
      estimation vendeur, console pro, FR + KR) suivent automatiquement la
      constante — rien à réécrire à la main.
      **Si `round` : rien à faire**, `0044` reste au dépôt.
- [ ] **📋 Jour J `0043` + PR 2/2 — les contrôles du premier passage,
      écrits AVANT d'en avoir besoin** (revue 2026-08-08). L'ordre gravé :
      #70 → #71 → #64 rebasée → appliquer `0043` (registre `0041` vérifié) →
      signal à l'agent → PR 2/2 le même jour → déploiement → `docs/22`.
      Trois lectures au premier passage du balayage, dans cet ordre :

      **(0) Noter ICI l'horodatage exact du déploiement de la PR 2/2** — il
      n'existe qu'à cet instant et ne se reconstruit pas après coup :
      `DEPLOIEMENT_PR22 = ____-__-__T__:__:__Z`

      **(1) Le journal du balayage** : les six compteurs existent (clé
      absente = `null`, jamais « rien à faire ») ; `orphelins_repares` =
      nombre de commandes physiques payées pendant la fenêtre ;
      `orphelins_tardifs` **= 0, sinon SIGNAL D'ARRÊT** — un tardif au
      premier passage contredit l'hypothèse même de la fenêtre courte et
      invalide le déroulé, pas une ligne.

      **(2) L'ancrage, instrument calibré** — deux régimes, et le seuil est
      une TOLÉRANCE PRAGMATIQUE (retries, routes lentes), pas la frontière
      exacte : une ligne à 2 min n'appartient à aucun régime et passe sans
      signal — l'instrument ne la voit pas, c'est dit ici pour être su :
      ```sql
      -- réparée (F16) : delta = 0 exactement · nominale : quelques secondes
      select f.order_id, f.created_at, f.created_at - a.ancre as delta
        from zabelie_fulfillment f
        cross join lateral (
          select min(p.confirmed_at) as ancre from payments p
           where p.order_id = f.order_id and p.status = 'confirmed') a
       where f.created_at < a.ancre
          or f.created_at - a.ancre > interval '5 minutes';
      -- zéro ligne attendu
      ```

      **(3) Le contrôle de fenêtre, EXÉCUTABLE** — remplacer le paramètre
      par la valeur du (0) : toute ligne née de la fenêtre n'a pu venir que
      du filet, donc delta = 0 exactement :
      ```sql
      select f.order_id, f.created_at - a.ancre as delta
        from zabelie_fulfillment f
        cross join lateral (
          select min(p.confirmed_at) as ancre from payments p
           where p.order_id = f.order_id and p.status = 'confirmed') a
       where a.ancre < 'DEPLOIEMENT_PR22'::timestamptz
         and f.created_at <> a.ancre;
      -- zéro ligne attendu ; toute ligne = F16 réel ≠ F16 testé
      ```
- [ ] **🔐 Audit transversal des routes service-role (chantier, pas urgent
      avant lancement — inscrit 2026-08-08, revue PR #71).** Les 13 routes
      `app/api/admin/**` (menu-counts compris) tiennent toutes sur le même
      étage unique : garde applicative `getCurrentUser()` puis
      `createAdminClient()` — c'est-à-dire sur l'hypothèse « la garde est
      correcte et la clé service-role ne fuit jamais ».
      `protect_profile_privileges` (0015) ferme le chemin « devenir admin »,
      pas le chemin « contourner la garde » : un bug de garde ou une clé dans
      un journal = lecture-écriture totale. Le point a été jugé NON bloquant
      pour menu-counts (compteurs agrégés, sans PII ni montants) précisément
      parce que durcir la route la moins sensible en laissant refund et
      confirm-zelle sur l'étage unique serait du théâtre. Périmètre du
      chantier, arbitré en revue :
      (1) inventaire des routes service-role ; (2) classement par sensibilité
      — les MUTATIONS FINANCIÈRES d'abord (refund, confirm-zelle, payouts,
      topup) ; (3) décision PAR CLASSE : garde renforcée, RLS admin, ou statu
      quo documenté. ⚠️ Piège connu à ne pas reproduire : une RPC à contrôle
      `auth.uid()` interne appelée via service role ne vérifie rien —
      `auth.uid()` y est NULL. Les deux étages n'existent qu'avec le client
      SESSION. C'est exactement le genre de dette qui devient invisible parce
      que « c'est le motif du dépôt ».
- [ ] **⚖️ D-6 — Qui paie la remise de fidélité ? (décision porteur).** La
      commission porte sur `orders.amount_htg`, le prix **remisé**. Pour un
      coupon vendeur (`zabelie_coupons`) c'est juste : il l'a créé lui-même.
      Pour un coupon de fidélité (`coupons`, `0021`) il n'y a **pas de
      vendeur** — c'est un engagement de la plateforme, et le vendeur en
      paierait la note sans l'avoir choisi ni pouvoir le distinguer d'une
      baisse de prix. Rien n'est câblé aujourd'hui (vérifié) et aucun point
      n'a jamais été émis : la décision est encore **gratuite**, elle ne le
      sera plus après une ligne de grand livre. Trois sorties dans `docs/02`
      §D-6. Garde en place : `tests/fidelite-discipline.test.ts` empêche le
      câblage par inadvertance, pas le programme.
- [ ] **⚖️ D-5 — Commission minimale de 1 gourde ? (décision porteur).** Une
      vente assez petite ne rapporte rien à la plateforme : moins de 5 HTG
      sous `round`, moins de 10 (17 en Elite) sous `floor`. Sur un marché où
      des recharges à 25 gourdes existent, découper une vente en petites
      unités devient une stratégie. Deux sorties : **prix plancher** ou
      **commission minimale de 1 HTG dès qu'il y a vente** — la seconde ferme
      le seuil sans abîmer l'argument « l'arrondi va au vendeur ». Aucune
      n'est codée : c'est une règle commerciale. L'interface, elle, n'annonce
      plus « aucune commission à ce prix » — ne pas enseigner le
      contournement n'est pas le fermer.
- [ ] **Formulaire `/vendre/physique` — français en dur, sur une plateforme
      Kreyòl-first.** Tout le formulaire (libellés, aides, messages d'erreur)
      est écrit en FR dans `components/physical-product-form.tsx`, sans passer
      par `lib/i18n.ts`. C'est la surface vendeur du chantier physique. La
      ligne financière ajoutée le 2026-07-27 (estimation du net) passe, elle,
      par i18n — mais le reste reste à traduire, et c'est un chantier à part
      entière, à faire avant l'ouverture de la vente physique.
- [ ] **Palier Elite — décision porteur en attente (V-16).** Le taux 6 % n'est
      plus annoncé nulle part : `tier` est gelé côté client (`0015`/`0017`) et
      **aucun chemin n'attribue `elite`** — ni code, ni écran d'admin — et
      aucun document ne dit ce qui y donne droit. Pour le réannoncer il faut
      d'abord **écrire le critère** (ancienneté ? volume ? sélection à la
      main ?), puis la porte qui l'applique. Règle commerciale : c'est ta
      décision, pas la mienne. Sans urgence — aucun vendeur n'est concerné.

- [x] Migrations `0001` → `0019` appliquées sur Supabase (dont `0009`/`0010`
      topup) — `supabase/schema.sql` reste la concaténation à jour si besoin
      de rejouer sur un nouvel environnement.
- [x] Migrations `0020` → `0023` **appliquées** sur la prod Supabase le
      2026-07-13 (page service, points, Zabelie Business, durcissement du trigger
      fidélité) — via le SQL Editor (`docs/14-MIGRATIONS-SUPABASE.md`). Scan
      sécurité Supabase (`get_advisors`) : **propre** (alertes restantes = par
      conception, cf. session).
- [ ] **`NEXT_PUBLIC_SITE_URL` en Production AVANT tout test WhatsApp** —
      variable, redéploiement, puis UN lien envoyé. L'ordre est imposé par le
      cache d'aperçu persistant de WhatsApp (`docs/20`, § vérification
      production) : tester avant de la poser fige un aperçu `*.vercel.app`.
- [ ] **Transformations d'image Supabase** — vérifier qu'elles sont incluses
      dans le plan (Storage → Image Transformations). Si oui, poser
      `NEXT_PUBLIC_SUPABASE_IMAGE_TRANSFORM=1` : les photos produits passent
      d'une taille brute (jusqu'à 5 Mo) à ~40 Ko servis par le CDN, sans quota
      Vercel. Sans la variable, l'URL d'origine est servie telle quelle — plus
      lourd, jamais cassé. **Ne pas activer sans vérifier le plan** :
      l'endpoint `render/image` répond en erreur s'il n'est pas inclus, et les
      photos disparaîtraient.
- [ ] **⭐ LA PREMIÈRE COMMANDE RÉELLE — priorité n°1, ne dépend de rien.**
      Publier un produit digital à 25 HTG et l'acheter soi-même en MonCash
      réel. Éprouve d'un coup les SEPT choses qui n'ont jamais traversé la
      production : `order_ref` sur une vraie ligne, `zabelie_solvency_report()`
      sur des données non nulles, l'identité de `0033`, la maturation d'escrow,
      le webhook MonCash réel, `/mes-achats` et les e-mails, la carte de
      partage WhatsApp. Un seul préalable, D-4 (l'arrondi), et il est
      décisionnel, pas technique — ni B2 ni B3. Mode d'emploi complet :
      `docs/22-PREMIERE-COMMANDE-REELLE.md`. **À faire avant tout nouveau
      développement.**
- [ ] **⚠️ D-4 avant la première vente** — voir §Paiements. `0044` est écrite,
      éprouvée et **non appliquée** ; elle est sûre dans les deux ordres (son
      remplacement de `confirm_payment` est conditionnel et s'abstient si une
      version B2/B3 avec stock est déjà en place). Ce qui manque n'est pas le
      code, c'est l'arbitrage.
- [ ] **Garde anti-auto-achat — avant toute mise en avant par le volume.**
      Vérifié : `app/api/checkout/route.ts` ne compare jamais
      `product.seller_id` à `user.id`. Un vendeur peut acheter son propre
      produit et gonfler ventes et avis. Sans conséquence aujourd'hui (aucun
      classement ne s'appuie sur le volume) — c'est précisément pourquoi
      « meilleures ventes / meilleurs vendeurs » doit rester hors périmètre
      tant que la garde n'existe pas.
- [ ] **Checkout invité — décision autonome.** Le checkout exige aujourd'hui
      une inscription. Ce que `0043` exige réellement n'est pas un COMPTE mais
      **un contact joignable enregistré à la commande** — ce qu'un checkout
      invité standard collecte. La décision peut donc se prendre **sans
      attendre** celle du canal, à la condition unique que le champ contact
      reste **obligatoire**. ⚠️ Non démontré comme contrainte active : il n'y
      a aujourd'hui aucun produit publié et **un seul compte** (le porteur) —
      personne n'a atteint le formulaire. Le chiffre à surveiller quand des
      liens circuleront : comptes créés **sans commande aboutie**.
- [ ] **Canal des avis acheteur — décision distincte, avant B3.** L'e-mail
      existe mais une adresse créée pour acheter n'est pas une adresse lue :
      l'acheteur type vit sur WhatsApp. SMS/WhatsApp = fournisseur, interdit
      sans validation (règle du dépôt). Voir `docs/21` §3 bis.
- [ ] Zelle : `USD_HTG_RATE`, `ZELLE_RECIPIENT`, `ZELLE_RECIPIENT_NAME`.
- [ ] Stripe (optionnel) : nécessite une entité US — voir `docs/04 §2 bis`.

## 🚨 Incidents de secrets — journal (`docs/11-SECRETS.md` §5)

> Une ligne par incident. **Jamais la valeur de la clé**, même partielle, même
> « juste le début » : un préfixe suffit souvent à identifier le projet, et ce
> fichier est dans Git.

### 2026-08-04 — clé secrète Supabase collée dans une conversation

| | |
|---|---|
| **Clé** | `SUPABASE_SERVICE_ROLE_KEY`, forme `sb_secret_…` |
| **Cause** | collée en clair dans un échange, pour illustrer une consigne |
| **Portée** | contourne toute la RLS : comptes, commandes, grand livre, en lecture **et** en écriture |
| **Dépôt touché ?** | **Non** — vérifié, aucune occurrence dans les fichiers suivis par Git |

- [ ] **1. Révoquer et regénérer** — Supabase → *Settings › API Keys*.
- [ ] **2. Remplacer** dans Vercel → *Environment Variables*, **Production ET
      Preview** (deux environnements distincts, l'un ne met pas l'autre à jour).
- [ ] **3. Redéployer** — la variable n'est lue qu'au démarrage.
- [ ] **4. Vérifier** que `/api/admin/coherence` répond encore : c'est la route
      qui utilise la clé de service. Si elle rend 500, la nouvelle valeur n'est
      pas arrivée.

**Ce qui rend cet incident sournois** : rien ne casse. Le site tourne
exactement pareil avec une clé compromise qu'avec une clé saine — il n'y a
aucun symptôme à attendre, aucune alerte à guetter. C'est pourquoi la rotation
se fait **maintenant** et pas « quand on aura le temps ».

**Ce qui n'aurait servi à rien** : supprimer le message. Une clé sortie du
coffre est sortie. La seule protection est de la rendre inutile.

## Écarts de réconciliation topup

_(à compléter au fil de l'eau — date, order_id, nature de l'écart, résolution)_

## Dossiers juridiques — REPORTÉS par le porteur (2026-08-01)

Les deux existaient en prose (`docs/17`, `docs/03`) mais dans **aucune liste
d'action**. C'est la façon la plus sûre d'oublier quelque chose : le texte
reste juste, et personne ne le rouvre. Ils sont donc inscrits ici, au statut
que le porteur leur a donné — **reportés, pas clos**.

- [ ] **Encaissement USD par Zelle** — `ZELLE_RECIPIENT` est un e-mail ou
      téléphone **US** enrôlé Zelle, adossé à un compte bancaire américain.
      Les fonds diaspora atterrissent donc aux États-Unis, ce qui appelle le
      même *merchant of record* que Stripe. La différence entre les deux rails
      est **opérationnelle** (API contre confirmation manuelle), pas juridique
      — ouvrir Zelle ne contourne pas le blocage Stripe. → `docs/03` §1 et
      « Rails diaspora USD ».
      ⚠️ **À instruire en premier des deux** : c'est le seul des deux flux qui
      dépend d'un tiers — la banque — **qui n'a jamais été consulté**. Un flux
      dont une partie ignore qu'elle y participe n'a pas d'accord à révoquer,
      donc rien ne l'a jamais validé. La rétention, elle, est mal cadrée mais
      interne : on sait qui décide.
- [ ] **Rétention des fonds vendeurs (escrow, maturation J+7)** — compte
      marchand unique, fonds vendeurs et revenus plateforme mêlés, aucun
      cantonnement. → `docs/17`.

**Ce que ces deux dossiers ont en commun, et qui interdit de les « corriger »
côté texte** : les phrases de façade qui les décrivent sont **vraies**.
`why.1.b` (escrow), `why.3.b` (Zelle), `faq.a1` (Zelle), `faq.a4` (J+7) —
dans les deux langues — décrivent fidèlement ce que le code fait. Les
réécrire sans changer le flux ne réduirait pas le risque : ça le déplacerait
vers l'écart entre la page et la réalité, qui est le pire endroit où le
loger, parce que plus personne ne l'y voit.

Ne rien construire qui **aggrave** l'un ou l'autre sans avis écrit.

## Création physique — type JSON des quantités (23 octobre 2026)

Objectif vérifiable sur fix/quantites-json-physique, base main b14e40fb :
refuser toute quantité JSON non numérique, en base (400) comme en variante
(422), avant tout INSERT produit/extension/variante/stock. Préserver les
entiers de 0 à 100 000, les variantes, prix, options, identifiants de stock,
ordre des contrôles et création en brouillon. La cadence garde son effet
existant ; une variante invalide reste refusée après attestation et catégorie.

Inventaire : une route et un formulaire physiques, qui envoie déjà de vrais
nombres ; aucun doublon de PR. #399 traite la reprise, #404 les prix JSON.
La coercition Number accepte encore true, null, chaînes et tableaux. Stock
entier déjà contrôlé en SQL 0036 ; aucune vente/rupture réelle démontrée : P2.
Réutiliser les 18 contrats du vrai handler et les parcours physiques existants.

Périmètre : quatre lignes de route, sept contrats supplémentaires dans le test
existant, ce journal et docs/67 §19.1. Arrêt ferme : cinq tours de correction
au plus. Contrepreuves avant patch, bornes et variantes positives, refus sans
INSERT y compris après une variante valide, suite unitaire, lint, build puis
types, parcours existants et CI exacte sans retry. Revue indépendante.
Prix, fitment, réservations, SQL, publication et interfaces hors périmètre.
Aucun service, paquet, helper, migration distante, donnée de production,
secret ou paiement réel. Vendredi : PR préparée, aucune fusion sans exception
explicite à la règle PRE-DEPLOY de la skill zabelie-maintenance.

Contrepreuves acquises avant patch : 200 avec stock 1 pour true en quantité
produit, 200 et stocks [2, 1] pour une seconde variante true ; trois témoins
positifs passent. Après patch : 25/25 contrats physiques, 2 324/2 324 unités,
build Next 16.4.2 puis types, lint zéro erreur et dix alertes préexistantes.
Revue indépendante favorable. Parcours physiques et CI de tête exacte restent
à consigner dans la PR. Les quatre lignes sont le seul changement applicatif.

## Création physique — entrées structurées (23 octobre 2026)

Objectif vérifiable sur `fix/physique-entrees-structurees`, base main 2098b312 :
refuser une entrée variante ou fitment non objet avant lecture de propriété,
avec les messages 422 existants. P2 de robustesse, aucune perte réelle ou
faille RLS démontrée. #399, #404, #413 et #103 restent préservées.

Contrepreuves avant correction : 31 tests du vrai handler, 29 succès et deux
échecs TypeError sur `label` / `modelId` avec `[null]`, pas un faux retour 500.
Deux gardes locales d'objet non nul et non tableau, douze lignes de route ;
aucun helper, service, paquet, table ou migration ajouté.

Après correction : 33/33 ciblés (31 physiques, deux assertions de source
fitment-doublon), sans exécution PostgreSQL ou preuve de RLS déduite.
Les matrices exercent null et les autres formes invalides, d'abord seules
puis après une entrée valide ; limites 20/40, priorités et nominal exact.
Réutiliser le fichier de contrats et les parcours physiques existants.

Auth, compte, identité, cadence, attestation et catégorie gardent leur ordre.
Cadence et attestation conservent leurs effets : pas de promesse d'absence
globale d'écriture. Les racines variants/fitment non tableaux restent ignorées.
Prix, quantités, années normalisées, draft, 23505 et prudence Form422 inchangés.

Périmètre limité à quatre fichiers : route, test existant, docs/67 §19.2 et
ce journal. Arrêt ferme : cinq tours de correction. Validation locale :
2 347 unités, build puis types, lint sans erreur (dix avertissements existants),
12 parcours physiques en 12 tentatives sans retry/échec/ignoré. CI exacte à confirmer.
PR préparée pour validation ; aucune fusion ou livraison annoncée. L'exception
du vendredi précédente était limitée à #412/#413, pas une autorisation générale.
Aucune donnée de production, secret, migration distante ou paiement réel.
