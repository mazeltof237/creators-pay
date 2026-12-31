# Brancher les API Mobile Money

Aujourd'hui, l'action `demo_payment` de la fonction `app_action` (fichier `database/02-platform.sql`)
crée la transaction et active l'abonnement immédiatement. Avec un vrai opérateur, le paiement est
asynchrone : on le demande, le client valide sur son téléphone, puis l'opérateur notifie le résultat.

## Ce qu'il faut obtenir

- MTN MoMo : un compte développeur et l'accès au produit « Collection » (clé d'abonnement, utilisateur et clé API).
- Orange Money : un compte marchand et les identifiants de l'API de paiement web.

Ces identifiants sont secrets : ils vont dans des variables d'environnement du serveur
(jamais préfixées par `VITE_`, jamais dans le code du navigateur).

## Étapes

1. **Route serveur de demande** — créer `src/routes/api/payments.request.ts` (route serveur TanStack Start).
   Elle vérifie le jeton de l'utilisateur, relit le prix de l'offre dans la base, enregistre une
   transaction au statut `en attente` avec son identifiant de requête, puis appelle l'API de l'opérateur.
2. **Route serveur de notification** — créer `src/routes/api/payments.callback.ts`. Elle vérifie
   l'authenticité de l'appel (signature ou relecture du statut auprès de l'opérateur), puis passe la
   transaction à `confirmé` ou `échoué`. À la confirmation seulement, elle crée ou prolonge l'abonnement.
3. **Base** — ajouter le statut `en attente` et une action interne réservée au serveur pour confirmer
   une transaction ; passer `demo_mode` à `false` dans `platform_settings`.
4. **Écran** — dans `src/components/app/PaySheet.tsx`, remplacer l'appel `recordPayment` par l'appel à la
   route de demande, puis relire le statut toutes les quelques secondes jusqu'à la réponse.

## Règles à conserver

- Le montant vient toujours de la base, jamais du navigateur.
- Un identifiant de requête unique par tentative, pour qu'une relance ne débite pas deux fois.
- L'abonnement n'est activé qu'après confirmation par l'opérateur.
- Tester d'abord dans l'environnement de test (sandbox) de chaque opérateur.
