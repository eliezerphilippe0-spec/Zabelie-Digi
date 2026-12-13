# Parcours acheteur du 13 décembre 2026

## Objectif et périmètre

Le visiteur doit pouvoir choisir une offre en Haïti pour lui ou un proche, la comparer, puis préparer un panier avant de se connecter. Le cahier des charges 26 reste la référence. Cette tranche de l’audit concerne le web mobile et l’ordinateur. Le point de départ est d184812.

Philippe garde les paiements, les informations juridiques, les produits et la fiche de test. Aucune modification des prix, des règles de paiement ou de remise, de la base de production, des comptes ni des données publiées. Pas de nouveau service, de collecte, de communication sortante ou de promesse de livraison. Les autres évolutions qui demandent des données commerciales, un prestataire, des permissions ou une décision de lancement restent séparées.

## Plan et critères de recette

1. Accueil. Montrer une première offre et son prix à 360 × 800 quand le catalogue est disponible. Préserver les états vide et indisponible. Permettre de chercher par zone ou pour un proche. Diversifier les offres entre vendeurs sans répéter les mêmes identifiants. Ne rien inventer lorsque le catalogue est maigre.
2. Découverte. Rendre accessibles les filtres, les catégories et la comparaison de deux ou trois offres distinctes. Préserver les paramètres de recherche et les synonymes. Ne pas confondre des références homonymes ni promettre de disponibilité locale non déclarée.
3. Fiche. Afficher des informations qui correspondent au type d’offre et à sa disponibilité. Expliquer les engagements du vendeur, distinguer la prise de contact et la remise, éviter les indications contradictoires. Conserver l’accès aux actions existantes.
4. Panier. Permettre au visiteur de préparer et modifier une liste locale de références publiques. Revalider côté serveur à la connexion. Ne pas provoquer d’achat ni écraser un panier existant. Prévoir la reprise après erreur.
5. Intégration. Vérifier les retours de navigation et la reprise des consultations, les quatre langues, le clavier, la lisibilité et les tailles d’écran. Ne pas simuler des ventes, des notes ni des délais.

## Organisation et vérification

Étendre les pages du dossier app, les composants accessibles de components et les fonctions pures de lib. Utiliser les types et les libellés existants, par exemple `t(lang, "product.by")`. Respecter le thème et la hauteur tactile de 44 px. Aucun nouveau paquet. Les tests dans tests et les parcours Playwright utilisent des données locales. Contrôler les cas positifs et négatifs, corriger sans réduire les assertions et faire relire la branche avant fusion.

Commandes prévues dans la copie locale

    npm run typecheck
    npm run lint
    npm run check:contrast
    npm test
    npm run build
    npm run test:e2e
    npx playwright test --config=playwright.marketplace.config.ts

Rejouer aussi les configurations spécialisées de la CI avec les serveurs simulés correspondants et une compilation distincte pour la configuration auth.

## Points à vérifier en revue

- À 360 × 800, le premier prix doit rester en entier au-dessus de la barre fixe. Refaire la mesure avec et sans la liste des communes, puis à 1 280 × 720. Le test navigateur mesure la position du prix après le chargement des polices.
- Le choix d’une destination sur l’accueil construit un lien. Seuls le catalogue et l’assistant lisent la zone que la personne a choisi de mémoriser. L’accueil ne collecte ni coordonnées ni adresse du destinataire.
- Le catalogue conserve la recherche quand on retire le plafond de prix. Deux ou trois références de la page courante se comparent. Le changement de page ou de filtre réinitialise la sélection.
- Une prestation dont la date reste à confirmer doit le dire. Le délai saisi dans l’engagement du vendeur prime sur le délai général en cas de divergence. Un délai de zéro jour garde le sens « le jour même ».
- Le panier visiteur contient jusqu’à 24 identifiants dans le stockage de session de l’onglet. La fermeture de l’onglet peut les effacer. Après connexion, le transfert exige une confirmation. En cas d’interruption, seules les références ajoutées avec succès quittent le panier local.
- L’accueil propose au plus cinq liens issus de l’historique hors ligne existant. Le bouton d’effacement supprime cet historique en entier. Les liens ne reprennent aucun prix ancien.

Ces vérifications se font avec les données de démonstration et les serveurs locaux de Playwright. Elles ne valident ni un paiement réel ni la disponibilité des produits d’un vendeur.
