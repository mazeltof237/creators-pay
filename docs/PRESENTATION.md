# Guide de présentation

## Avant la soutenance

1. `npm install` puis `npm run dev`, ouvrir http://localhost:3000.
2. Créer trois comptes (page « Se connecter » → « Créer un compte ») : un abonné, un créateur, un administrateur.
3. Donner le rôle administrateur au troisième compte. Dans l'éditeur SQL du backend :

   ```sql
   insert into public.user_roles (user_id, role)
   select id, 'admin' from auth.users where email = 'admin@exemple.com';
   ```

   Ensuite, un administrateur peut en nommer d'autres depuis l'écran Administration.
4. Vérifier la connexion internet de la salle : les vidéos sont lues depuis YouTube.

## Scénario conseillé (environ 8 minutes)

1. **Visiteur** — Découverte : recherche, filtres, profil d'un créateur. Ouvrir un contenu premium : il est verrouillé.
2. **Abonné** — Se connecter, « S'abonner avec Mobile Money », choisir l'offre et l'opérateur,
   saisir `677123456` : paiement confirmé, reçu, la vidéo se lance.
3. **Échec** — Recommencer chez un autre créateur avec `677123450` : paiement refusé, rien n'est débloqué.
4. **Abonnements** — Montrer l'abonnement actif et l'historique (confirmé + échoué).
5. **Créateur** — Studio : créer le profil (il reste « en attente »), ajouter une vidéo par son lien YouTube.
6. **Administrateur** — Valider le créateur, montrer la commission, les transactions, la modération, la suspension d'un compte.
7. **Créateur** — Publier le contenu, voir les revenus nets (prix − commission − frais), demander un retrait.
8. **Sécurité** — Avec le compte abonné, ouvrir `/admin` : accès refusé.

## Points à annoncer honnêtement

- Les paiements sont simulés ; l'intégration réelle demande un compte marchand chez l'opérateur.
- Les retraits sont enregistrés et clôturés par l'administrateur, sans virement réel.
