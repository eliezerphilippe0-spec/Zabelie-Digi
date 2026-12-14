# Parcours acheteur du 14 décembre

## Objectif et critères de réception

Le visiteur trouve une offre par besoin ou commune, comprend ses conditions et retrouve sa sélection après un détour. Les quatre langues, la lecture sans JavaScript et les téléphones partagés font partie du parcours.

| Module | Dépendance | Contrôle |
| --- | --- | --- |
| recherche | catalogue | IA, intelligence artificielle, créole et fautes. Distinguer suggestions, aucune offre et rayon vide. Alerte locale consentie. |
| destination | recherche | Retour avec critères et position. Delmas et Cap-Haïtien pour un proche sans écraser le lieu personnel. |
| offre | statut du site | Prix, disponibilité, conditions et action visibles. Assistant fidèle au besoin. Aucune promesse commerciale sur un essai. |
| panier | offre | Décompte, sous-total serveur, durée et effacement sur demande, reprise du compte sans doublons. |
| vitrine | offre | Mettre en avant les rayons actifs et les preuves vendeur, alléger les images et les raccourcis, rendre le clavier utilisable. |
| suivi | commandes | Prochaine étape, recours et partage limité au destinataire. Mesurer la qualité et les échecs sans coordonnées. |

## Plan et vérification

1. Tester les exemples de l’audit dans tests/ puis modifier lib/, app/ et components/ en TypeScript avec les composants existants, par exemple `<Prix montant={prix} />` selon la signature locale. Couvrir les quatre premiers modules en parallèle.
2. Contrôler la vitrine et le suivi sur les états disponibles, les données structurées, les destinations et la protection des visiteurs. Vérifier avec des données simulées pour les parcours privés.
3. Lancer `npm run typecheck`, `npm run lint -- --max-warnings 0`, `npm test`, `npm run check:contrast`, `npm run build`, puis les scénarios Playwright en local et toutes les configurations de la CI.
4. Relire les changements, ouvrir la PR, attendre les contrôles avant fusion, vérifier main, la version active et les parcours publics en production.

## Limites

Conserver le catalogue et les comptes réels intacts. Aucun paiement, changement juridique, service externe ajouté, message envoyé ou donnée de test créée sur le site. Distinguer la commune du vendeur d’une promesse de remise. Utiliser les données disponibles et expliciter les limites quand un délai ou un coût manque.
