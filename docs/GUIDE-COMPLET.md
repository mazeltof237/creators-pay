# CREATORS PAY — Guide complet de l'application

**Projet académique : INP3286 — Développement mobile (L3 ISI)**  
**Version du dossier : 1.1 — Décembre 2026**

## 1. Présentation générale

Creators Pay est une plateforme de mise en relation entre créateurs de contenus et personnes qui souhaitent les soutenir. Un visiteur découvre les créateurs et leurs publications. Un abonné paie une offre pour accéder aux contenus réservés. Un créateur présente son profil, publie des contenus et suit ses revenus. Un administrateur supervise les comptes, les publications, les transactions et les retraits.

Le projet livré contient deux clients :

- **Web** : application React 19 / TypeScript / TanStack Start, avec le catalogue, les profils, les abonnements, la lecture vidéo YouTube, le studio créateur et l'administration.
- **Mobile Expo** : application React Native organisée dans `mobile/`, avec navigation mobile, catalogue de démonstration, connexion Supabase optionnelle et lecteur audio natif `expo-audio`.

Les deux clients sont des applications séparées. Le web est le client fonctionnel principal du projet d'origine. La version Expo est une base mobile exécutable pour démonstration et évolution ; elle ne reproduit pas encore toutes les opérations métier du web.

## 2. Identité visuelle

Le nom est **Creators Pay**. Le symbole combine la lettre C et un signe de lecture/paiement. La palette principale est bleu profond, bleu électrique, turquoise et violet. Les fichiers de marque sont :

- `public/creators-pay-logo.svg` : logo vectoriel web ;
- `public/creators-pay-icon.png` : icône PNG web ;
- `mobile/assets/creators-pay-icon.png` : icône Expo / Android / iOS.

Le logo est utilisé dans l'en-tête web et comme icône de l'application mobile.

## 3. Profils et fonctionnalités

### Visiteur
- Parcourir les créateurs et leurs contenus publiés.
- Rechercher et filtrer par catégorie (Musique, Tech, Cuisine, Business, Humour, Sport).
- Consulter un profil de créateur.
- Regarder les contenus gratuits.
- Voir qu'un contenu premium est verrouillé lorsqu'il n'existe pas d'abonnement actif.

### Abonné
- Créer un compte et se connecter.
- Choisir une offre d'un créateur.
- Effectuer un paiement Mobile Money en mode démonstration.
- Consulter les abonnements et l'historique des transactions / reçus.
- Accéder aux contenus premium lorsque l'abonnement est actif.

### Créateur
- Créer et gérer son profil.
- Créer des offres d'abonnement.
- Ajouter une vidéo à partir d'un lien YouTube.
- Publier, dépublier, modifier et supprimer ses contenus.
- Consulter son solde et demander un retrait (enregistrement de demande, sans virement réel).

### Administrateur
- Valider les créateurs.
- Modérer les contenus.
- Superviser les transactions et les retraits.
- Gérer les comptes et les rôles.
- Régler les paramètres de commission disponibles dans l'interface.

## 4. Lecture vidéo et lecture musicale

### Vidéos
Le lecteur vidéo web intègre une vidéo YouTube via le lecteur `youtube-nocookie.com`. Le créateur doit fournir un lien YouTube valide. L'accès aux contenus premium est contrôlé par le statut d'abonnement et les règles côté base.

### Musique
Une page **Musique** a été ajoutée au web (`/music`) et à la navigation. Elle propose :

- une piste instrumentale originale de démonstration, stockée dans `public/assets/creators-pay-demo.wav` ;
- les commandes natives du navigateur (lecture, pause, volume, progression, plein écran audio selon navigateur) ;
- l'ajout d'une piste à la playlist en collant une URL audio publique HTTP/HTTPS ;
- la sélection d'une piste de la playlist.

La version Expo embarque le même fichier WAV et le lit avec `expo-audio` : lecture/pause, retour au début et progression. La configuration permet la lecture en arrière-plan sur les plateformes natives compatibles.

**Limites audio actuelles :** la page web ne téléverse pas de fichiers et ne stocke pas encore une bibliothèque musicale dans Supabase. Les URL ajoutées sont conservées uniquement dans l'état de la page. La version mobile embarque la piste de démonstration ; la gestion d'une bibliothèque distante et l'ajout dynamique de fichiers sont à développer. Il faut utiliser uniquement des fichiers dont le créateur possède les droits ou une licence de diffusion.

## 5. Paiements : état réel du projet

Les paiements fournis sont **simulés**. Un numéro de démonstration valide de neuf chiffres commençant par 6 est accepté, sauf le numéro terminant par 0 qui simule un refus. Aucun compte MTN MoMo ou Orange Money n'est débité.

Pour brancher les paiements réels, il faut obtenir les accès marchands MTN MoMo Collection et Orange Money, créer des routes serveur de demande et de callback, vérifier les signatures ou statuts opérateurs, puis n'activer l'abonnement qu'après confirmation. Les clés privées opérateur doivent rester côté serveur et ne jamais être ajoutées à une variable `VITE_` ou `EXPO_PUBLIC_`.

Les demandes de retrait sont également des enregistrements de démonstration ; aucun virement réel n'est envoyé.

## 6. Architecture technique web

| Partie | Technologie / emplacement |
|---|---|
| Interface | React 19, TypeScript, Tailwind CSS 4, Radix UI |
| Routage | TanStack Start / Router |
| Données serveur | Supabase PostgreSQL |
| Authentification | Supabase Auth |
| Sécurité données | Row Level Security (RLS), fonction `app_action` |
| Pages | `src/routes/` |
| Composants métier | `src/components/app/` |
| Accès aux données | `src/lib/store.tsx`, `src/lib/data.ts` |
| Client Supabase | `src/integrations/supabase/client.ts` |
| Schéma SQL | `database/01-profiles.sql`, `02-platform.sql`, `03-hide-payer-phone.sql` |
| Tests | Vitest dans `src/test/` |

Les écritures métier passent par la fonction `app_action` qui vérifie l'utilisateur, son rôle et ses droits. Les montants sont recalculés côté base à partir de l'offre enregistrée. L'identifiant de la vidéo premium est soumis aux contrôles d'accès documentés dans le projet.

## 7. Architecture mobile Expo

Le dossier `mobile/` est une application React Native indépendante :

- `mobile/App.tsx` : navigation et écrans principaux ;
- `mobile/src/components/AudioPlayer.tsx` : lecteur audio `expo-audio` ;
- `mobile/src/lib.ts` : données de démonstration et client Supabase optionnel ;
- `mobile/assets/` : icône et fichier WAV ;
- `mobile/app.json` : nom, icônes, configuration Expo et lecture audio en arrière-plan.

La connexion par e-mail utilise Supabase Auth lorsque les variables mobiles sont renseignées. Le catalogue mobile livré est actuellement un catalogue de démonstration local. Les paiements et le studio complet sont à connecter aux mêmes actions sécurisées Supabase avant une mise en production.

## 8. Pré-requis

- Node.js 22 LTS recommandé (Node.js 22.13 ou supérieur pour SDK Expo 58).
- npm.
- Connexion Internet pour installer les dépendances, accéder à Supabase et charger les vidéos YouTube.
- Pour tester sur téléphone Android : Expo Go compatible avec le SDK du projet et le téléphone sur le même réseau Wi-Fi que l'ordinateur.
- Pour iOS : Expo Go sur iPhone ; la génération native iOS finale nécessite l'environnement Apple approprié.

## 9. Lancer la version web

1. Extraire l'archive ZIP.
2. Ouvrir un terminal dans `creators-pay/`.
3. Copier `.env.example` vers `.env`.
4. Renseigner `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY` avec les valeurs de ton propre projet Supabase.
5. Dans Supabase SQL Editor, exécuter les scripts dans cet ordre :
   - `database/01-profiles.sql`
   - `database/02-platform.sql`
   - `database/03-hide-payer-phone.sql`
6. Installer et démarrer :

```bash
npm install
npm run dev
```

7. Ouvrir `http://localhost:3000`.
8. Pour tester le lecteur audio, ouvrir `http://localhost:3000/music`.

Autres commandes :

```bash
npm run test
npm run lint
npm run build
npm run start
```

Le fichier `.env` original n'est volontairement pas inclus dans cette archive : il peut contenir les identifiants de ton backend. Utilise `.env.example` et tes propres clés.

## 10. Lancer la version mobile Expo

1. Ouvrir un deuxième terminal dans `creators-pay/mobile/`.
2. Installer les dépendances :

```bash
npm install
```

3. (Facultatif pour l'authentification) copier `.env.example` vers `.env` et remplir `EXPO_PUBLIC_SUPABASE_URL` et `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
4. Démarrer Expo :

```bash
npx expo start
```

5. Installer Expo Go sur le téléphone Android.
6. Scanner le QR code affiché dans le terminal ou le navigateur Expo. Le téléphone et l'ordinateur doivent être sur le même réseau Wi-Fi. Si le réseau bloque la connexion locale, lancer :

```bash
npx expo start --tunnel
```

7. Dans Expo Go, ouvrir l'application **Creators Pay**. Aller sur l'onglet **Musique**, puis appuyer sur Lecture.

Raccourcis utiles dans le terminal Expo : `a` pour Android Emulator, `w` pour la version web, `r` pour recharger. Pour un appareil Android physique, le QR code est le moyen le plus direct.

## 11. Comment tester l'application — scénario de démonstration

### Web (scénario de soutenance)
1. Visiteur : parcourir les créateurs, rechercher et filtrer.
2. Ouvrir un contenu premium sans abonnement : il doit être verrouillé.
3. Créer un compte abonné et se connecter.
4. Depuis un profil créateur, choisir une offre et tester le paiement de démonstration avec `677123456`.
5. Vérifier que le reçu et l'abonnement apparaissent ; ouvrir le contenu premium.
6. Tester un refus avec `677123450` : le contenu ne doit pas être débloqué.
7. Ouvrir `/music` et tester lecture/pause. Ajouter une URL audio directe publique si souhaité.
8. Créer un compte créateur, ouvrir Studio, créer un profil et publier une vidéo YouTube.
9. Valider le créateur avec un compte administrateur et vérifier la modération.
10. Vérifier qu'un abonné ordinaire ne peut pas ouvrir `/admin`.

### Mobile Expo
1. Lancer Expo et ouvrir l'application avec Expo Go.
2. Parcourir l'onglet Découvrir et rechercher Amina Beats ou Kevin Codes.
3. Ouvrir Musique et appuyer sur Lecture ; la barre de progression doit avancer.
4. Tester pause et retour au début.
5. Ouvrir Profil. Sans configuration Supabase, l'écran indique le mode démonstration ; avec les variables, tester la connexion.
6. Explorer les onglets Abonnements et Studio pour voir les écrans mobiles de base.

## 12. Configuration Supabase et sécurité

Le web nécessite un projet Supabase configuré. Les clés publiques sont destinées au client, mais elles ne remplacent jamais les politiques RLS. Ne jamais désactiver les politiques pour « faire fonctionner » l'application. Ne pas utiliser une clé `service_role` dans le navigateur ou dans l'application mobile.

Pour nommer un compte administrateur initial, utiliser la procédure SQL indiquée dans `docs/PRESENTATION.md` après création du compte, et uniquement dans ton propre projet Supabase. Ne partage pas les clés de production dans une archive publique.

## 13. Limites connues et prochaines évolutions

1. Les paiements MTN MoMo / Orange Money ne sont pas encore réels.
2. Les retraits ne déclenchent pas de virement bancaire ou Mobile Money.
3. La page web musique accepte une URL audio publique, mais ne stocke pas de bibliothèque dans Supabase.
4. La version Expo est une base mobile démontrable, mais les écrans métier avancés (abonnements réels, gestion de contenus, paiements, retraits, administration) doivent encore être raccordés aux fonctions Supabase sécurisées.
5. Les contenus vidéo sont fournis par des liens YouTube ; la disponibilité dépend de YouTube et des droits de diffusion.
6. Les URL audio externes peuvent être bloquées par CORS, l'hébergement ou les formats non pris en charge. Préférer un hébergeur HTTPS qui autorise le streaming et les requêtes Range.

## 14. Publication et mise en production

Avant publication : compléter les écrans mobiles, tester les rôles RLS, brancher les API marchandes via le serveur, mettre en place les callbacks signés, ajouter des tests de sécurité, configurer les politiques de stockage audio et vidéo, renseigner les mentions légales et la politique de confidentialité, puis générer les builds Android/iOS avec EAS Build. Expo Go sert au développement et à la démonstration ; ce n'est pas le fichier APK/AAB final de publication.

## 15. Références techniques

- Expo SDK 58 : https://expo.dev/sdk
- Expo Audio : https://docs.expo.dev/versions/latest/sdk/audio/
- Supabase : https://supabase.com/docs
- Expo Go : https://expo.dev/go
