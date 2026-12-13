# Zabelie, de la découverte au prochain achat

## Périmètre de la version

Le parcours de départ est celui de la branche codex/parcours-acheteur au commit 4dde807. Le visiteur doit pouvoir reconnaître une offre pertinente, comprendre ce que le vendeur a déjà livré, trouver un article selon son budget et sa commune, puis revenir sans perdre le fil de ses achats.

## Plan et critères de validation

1. Découverte. La recherche de l’accueil et du catalogue propose des offres publiques déjà affichables, sans requête pour chaque lettre. La sélection personnelle utilise l’historique hors ligne sur demande, ignore les offres déjà vues et explique les rapprochements. Les tendances comparent deux périodes de sept jours et exigent plusieurs acheteurs réels. Masquer tout résultat dont les données sont incomplètes.
2. Confiance. Présenter des avis vérifiés, la répartition et les réponses sur les surfaces publiques, avec des seuils et la portée exacte des observations. Conserver le repli sans avis. Ne jamais afficher une note calculée à partir de données manquantes.
3. Animation commerciale. Choisir les offres saisonnières d’après la date en Haïti et le catalogue disponible. Les promotions proviennent des ventes flash actives. Les alertes de baisse de prix et de nouvelles publications sont individuelles, facultatives, révocables et internes à Zabelie.
4. Assistant. Extraire les critères de la phrase sur l’appareil, permettre leur correction, préserver le budget, le besoin et le choix explicite de commune. L’occasion affine le classement. Conserver la vérification des offres et les limites du fournisseur optionnel. Aucun appel payant nécessaire.
5. Fidélisation. Depuis Mes achats, permettre de retrouver une offre disponible au prix actuel et de voir des compléments pertinents. Aucune commande automatique. Mesurer, pour le vendeur connecté, la part des commandes commencées qui sont confirmées, à partir des données existantes. Séparer ce ratio des commandes pour cent vues.

## Mise en œuvre et limites

Les pages Next de app composent les données lues au serveur. Les composants interactifs de components reçoivent les textes en français, créole haïtien, anglais et espagnol. Les calculs purs de lib se testent indépendamment, comme `purchaseIsConfirmed(o.status)`. Réutiliser les composants de recherche, de prix, de ventes flash et d’offres associées. Les liens vers une offre reprennent le circuit de découverte de la boutique.

Le panier, les paiements, la publication des offres et les informations légales ne changent pas. Aucun envoi à un client, aucune écriture sur la production, aucun modèle payant activé. Les statistiques ne requièrent ni nouveau traceur ni transfert d’historique de navigation.

## Choix à revoir avec le catalogue réel

- Sur `/decouvertes`, les cinq visites les plus récentes servent au classement. Les fiches déjà consultées restent exclues tant qu’elles sont dans l’historique public de ce navigateur, limité à 20 fiches sur sept jours. La sélection saisonnière s’appuie sur le titre et le rayon. Elle suit le calendrier en Haïti.
- Une offre récente apparaît dans « En hausse » à partir de cinq acheteurs distincts sur sept jours, avec une hausse par rapport aux sept jours précédents. Une commande ne compte comme vente que si son statut est payé ou livré et si une confirmation existe. Les comptes d’essai, les comptes suspendus et les achats de ses propres offres sont exclus.
- Le vendeur voit sur `/tableau-de-bord/boutique` la part des commandes payantes commencées dans les trente derniers jours qui sont confirmées. Une commande en attente reste au dénominateur. Pour les deux indicateurs, au-delà de 1 000 lignes ou en cas de réponse tronquée, le calcul est suspendu. Une agrégation en base sera nécessaire pour les volumes supérieurs.
- Sur `/alertes-achat`, chaque compte peut suivre 24 prix catalogue en HTG, hors coupons et ventes flash. Les nouveautés proviennent des 40 boutiques suivies le plus récemment, à raison de 12 résultats au plus parmi les 60 dernières fiches disponibles. La fiche doit avoir été créée après le suivi et l’activation. Le centre vérifie les changements à l’ouverture, au retour dans l’onglet et sur demande. Le navigateur conserve les préférences et permet leur retrait.
- Dans `/assistant`, le budget limite le prix affiché, hors frais éventuels. La commune dépend du référentiel des zones et des déclarations des vendeurs. L’occasion affine l’ordre des résultats sans élargir le budget. L’assistant propose au plus trois offres sur les 24 examinées.
- Sur `/mes-achats`, le réachat mène à la fiche courante d’un article physique ou d’une prestation. Les compléments partent de la première offre confirmée encore disponible sur la page. Les autres achats de cette page sont exclus. Aucun fichier numérique n’est proposé au réachat.

## Recette locale

    npm run typecheck
    npm run lint
    npm run check:contrast
    npm test
    npm run build
    npm run test:e2e
    npx playwright test --config=playwright.marketplace.config.ts
    npx playwright test --config=playwright.flash.config.ts

La configuration flash contient un scénario positif avec des données locales. Vérifier le prix de 1 050 HTG, cinq avis dont deux réponses, cinq acheteurs distincts et cinq confirmations pour huit commandes. Le vendeur doit lire 62,5 %. Ni la page publique ni le taux ne doivent exposer les identifiants des acheteurs. La configuration ordinaire vérifie aussi le cas sans vente flash, sans tendance et sans note publiable.

Rejouer les configurations spécialisées de la CI et compiler séparément pour les tests de connexion. Les parcours navigateur utilisent les données fictives du dépôt. Contrôler les faibles volumes, les refus d’accès au stockage, la navigation au clavier, les changements de compte et l’absence de prix ou de disponibilité inventés. La branche reste en revue locale.
