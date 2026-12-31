# Creators Pay

Plateforme de monétisation pour créateurs de contenu : les fans s'abonnent par Mobile Money
(MTN MoMo, Orange Money) et débloquent les contenus exclusifs de leurs créateurs.

Projet 1 — INP3286 Développement mobile (L3 ISI).

## Fonctionnalités

| Rôle | Ce qu'il peut faire |
| --- | --- |
| Visiteur | Parcourir le catalogue, chercher, filtrer par catégorie, regarder les contenus gratuits |
| Abonné | Créer un compte, s'abonner à un créateur, regarder les contenus premium, consulter ses abonnements et ses reçus |
| Créateur | Créer son profil et ses offres, publier des vidéos (lien YouTube), suivre ses revenus, demander un retrait |
| Administrateur | Valider les créateurs, modérer les contenus, suspendre un compte, fixer la commission, suivre les transactions et les retraits |

## Pile technique

- React 19, TypeScript, TanStack Start / Router / Query (rendu serveur, routage par fichiers)
- Tailwind CSS 4, Radix UI, lucide-react
- Backend : PostgreSQL + authentification (Supabase), sécurité au niveau des lignes (RLS)
- Tests : Vitest

## Lancer le projet

Prérequis : Node.js 20 ou plus récent.

```sh
npm install
npm run dev        # http://localhost:3000
```

Version de production :

```sh
npm run build
npm run start      # http://localhost:3000
```

Autres commandes : `npm run test` (tests), `npm run lint`.

## Configuration

Le fichier `.env` contient l'adresse et la clé publique du backend. Ces deux valeurs sont
publiques par nature (elles sont envoyées au navigateur) ; la protection des données repose sur
les règles de la base, pas sur leur secret.

Pour utiliser votre propre backend :

1. Créer un projet sur https://supabase.com.
2. Dans l'éditeur SQL, exécuter dans l'ordre les fichiers du dossier `database/`.
3. Exécuter aussi `database/04-mobile-fixes.sql` après les migrations 01 à 03 (rattrapage des profils, stockage des images et publication de photos).
4. Dans Authentication → Sign In / Providers → Email, désactiver « Confirm email » (accès immédiat après inscription).
4. Copier l'URL du projet et la clé publique dans `.env` (modèle : `.env.example`).

## Version mobile Expo et musique

Une application React Native indépendante est fournie dans `mobile/`. Elle utilise Expo SDK 58, Supabase et `expo-audio`. Elle propose les onglets Découvrir, Musique, Abonnements, Studio, Profil et Administration (pour les comptes autorisés). Le Studio accepte les vidéos YouTube et les publications photo. L'onglet Musique permet d'ajouter plusieurs fichiers audio locaux et des liens audio directs.

```sh
cd mobile
npm install
npx expo start -c
```

Copier `mobile/.env.example` vers `mobile/.env` et reprendre les valeurs Supabase de la version web. Avant le premier test des correctifs, exécuter `database/04-mobile-fixes.sql` dans Supabase SQL Editor. Scanne le QR code avec Expo Go compatible SDK 58 ou un development build. Les paiements Mobile Money restent en mode démonstration tant qu'un prestataire réel n'est pas intégré côté serveur.

Le guide complet (Word et Markdown) se trouve dans `docs/`. Les détails de configuration mobile et de migration sont documentés dans `mobile/README.md`.

## Organisation du code

```
src/routes/            écrans (un fichier = une page)
  index.tsx            découverte : recherche, catégories, créateurs
  creator.$id.tsx      profil d'un créateur et ses offres
  watch.$id.tsx        lecture d'une vidéo (verrouillée si premium sans abonnement)
  library.tsx          mes abonnements et mes reçus
  studio.tsx           espace créateur
  admin.tsx            administration
  auth.tsx, account.tsx, reset-password.tsx   comptes
src/components/app/    cadre de l'application, carte de contenu, feuille de paiement
src/lib/store.tsx      accès aux données (lecture + actions)
src/lib/auth.tsx       session utilisateur
src/lib/data.ts        types et fonctions pures (montants, liens YouTube)
database/              schéma, règles de sécurité et données de départ
docs/                  guide de présentation et intégration Mobile Money
```

## Sécurité

- Les tables ne sont pas modifiables directement depuis le navigateur. Toute écriture passe par la
  fonction `app_action`, qui vérifie l'identité, le rôle et la propriété avant d'agir.
- Les montants, la commission et les frais sont calculés côté base à partir de l'offre enregistrée ;
  le navigateur n'envoie jamais de prix.
- L'identifiant d'une vidéo premium n'est transmis qu'au propriétaire, à un administrateur ou à un
  abonné actif.
- Chaque paiement porte un identifiant de requête unique : un double clic ne crée pas deux transactions.
- Les rôles sont stockés dans une table dédiée (`user_roles`), jamais dans le profil.

## État des paiements

Les paiements fonctionnent en **mode démonstration** : aucun débit réel. Un numéro valide
(9 chiffres commençant par 6) est confirmé ; un numéro qui se termine par 0 simule un refus.
Le branchement des API réelles est décrit dans `docs/INTEGRATION-MOBILE-MONEY.md`.
