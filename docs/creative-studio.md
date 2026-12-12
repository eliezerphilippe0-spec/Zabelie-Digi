# Studio Créatif — R-STUDIO-01

Route vendeur : /studio-creatif, accessible depuis /vendre. Interface Kreyòl-first, langues publicitaires indépendantes (ht/fr/en/es). Valeurs initiales : Haïti + diaspora, personnages auto, direction auto, ht + fr. Pour l'international, le vendeur choisit explicitement sa langue.

## Fidélité et texte

Le moteur génère uniquement le décor. Zabelie conserve une copie privée de la photo catalogue et la compose sans déformation ni recadrage. Le texte est saisi par le vendeur, puis composé en Manrope/Inter dans le navigateur, avec le même rendu pour l'aperçu et le PNG. Il n'entre jamais dans la requête image. Aucun slogan, prix, rabais ou argument commercial n'est inventé.

La photo catalogue peut contenir son propre logo ou texte d'emballage : ceux-ci restent intacts. Si elle représente une personne réelle, le vendeur doit choisir une autre photo pour respecter l'interdiction des personnes identifiables. Le générateur n'est pas un détecteur infaillible de visages ou de stéréotypes ; la validation humaine reste indispensable.

Le catalogue actuel n'a qu'un prix HTG. L'affichage est donc permis uniquement pour Haïti et sans variantes. Pour les autres audiences et les produits à variantes, créer sans prix jusqu'à disponibilité d'un prix catalogue natif validé. Aucun taux de change de paiement n'est utilisé comme prix publicitaire. Pas de création automatique de promotion.

## Provider et sécurité

CreativeProvider sépare le contrat de génération du Prompt Builder. Adaptateur Higgsfield : marketing-studio/image, mode direct, enhance_prompt=false. Le champ négatif n'étant pas documenté par cet endpoint, les exclusions sont ajoutées explicitement à la fin du prompt, et enregistrées séparément dans le journal. Formats 1:1, 9:16, 16:9 natifs ; 4:5 depuis un décor 3:4, recadré par le compositeur. Seul le décor est recadré.

Sources vérifiées le 23 septembre 2026 :
- https://open.higgsfield.ai/models/marketing-studio/image/api-reference
- https://docs.higgsfield.ai/docs/authentication.md
- https://docs.higgsfield.ai/docs/api-reference/requests/get-request-status.md

Variables serveur, à renseigner dans le gestionnaire de secrets :
- HF_API_KEY_ID
- HF_API_KEY_SECRET
- CREATIVE_IMAGE_HOSTS : noms exacts des CDN de sortie officiellement vérifiés pour le compte, séparés par des virgules. Aucun joker, localhost ou IP. Ne jamais ajouter un domaine fourni par un vendeur.

Les téléchargements refusent les redirections, les types non image, les images >12 Mio ou >5000 pixels. Les deux images sont copiées dans le bucket privé défini par CREATIVE_BUCKET et servies par une route authentifiée avec contrôle du propriétaire. Les URLs et tickets du provider ne sont pas renvoyés par l'API de l'application.

La migration 0114 crée une configuration DÉSACTIVÉE avec un quota nul. L'administrateur doit fixer enabled et daily_limit après revue des coûts du compte, du fournisseur et du jeu de validation. Aucun tarif vendeur n'est inventé. Aucun appel payant n'a lieu tant que cette configuration et les secrets sont absents. L'activation de cette fonctionnalité est distincte du déploiement du code.

L'identifiant de demande réserve atomiquement le quota avant l'appel payant. Un même identifiant n'est jamais soumis deux fois. Toute soumission ambiguë passe en unknown ; une demande submitting/unknown bloque les nouveaux appels de ce vendeur jusqu'à réconciliation. Si un ticket a été conservé, le bouton de vérification peut reprendre le suivi. Sinon, consulter le compte fournisseur, retrouver la demande et renseigner son ticket vérifié, ou confirmer l'absence de demande avant de marquer failed. Ne jamais relancer automatiquement un POST payant.

Le vendeur doit vérifier sept points avant acceptation. Chaque décision est ajoutée au journal, y compris un rejet ultérieur. L'export revérifie l'acceptation, la disponibilité des images, la version de règle et l'état du catalogue. Les paramètres et textes d'une génération sont figés ; une modification exige un nouveau brouillon. Les fichiers déjà téléchargés ne peuvent pas être révoqués.

## Validation humaine requise avant activation générale

Les tests déterministes vérifient les invariants et les protections, PAS la qualité des images réelles. Le jeu demandé comprend 80 générations réelles : 20 par audience, revues humainement. Aucun résultat simulé ne compte comme génération réelle.

Préparer pour chaque audience les 20 cas du fichier creative-studio-validation.csv, avec de vraies photos catalogue autorisées. Renseigner l'identifiant de génération, le nom du réviseur, la date et la décision. Examiner toutes les variantes linguistiques. Chaque lot doit avoir zéro caricature, zéro pauvreté non demandée et zéro produit déformé ; un échec impose correction et nouvelle validation du lot. Ne pas déclarer un score de réussite tant que les 80 lignes ne sont pas réellement revues.

Le mode initial refuse les décors de pauvreté dans tous les cas. L'exception « demande explicite et justifiée » n'est pas exposée dans cette première version : elle nécessiterait un parcours de justification et de revue dédié. Pas de publication automatique sur les réseaux sociaux : uniquement un export après validation.

## Maintenance

Les jobs et décisions contiennent des données privées de campagne. Ils sont lisibles uniquement par leur propriétaire ou le serveur. La conservation longue durée et une procédure de suppression RGPD coordonnée entre jobs, journal et stockage doivent être définies avant une utilisation générale. Les sorties fournisseur temporaires sont copiées à la première vérification complétée ; rouvrir le Studio pour terminer une génération interrompue. Une tâche de fond de réconciliation serait nécessaire pour garantir une copie même si le vendeur ne revient jamais.
