# Creators Pay — application mobile

Cette application Expo reprend l'identité et les parcours de la version web Creators Pay :
- thème sombre violet, accent vert citron et logo du projet ;
- Découvrir : recherche, catégories, créateur à la une, créateurs populaires et contenus ;
- fiches créateurs, formules d'abonnement et historique ;
- espace Musique, Studio créateur et Profil ;
- authentification Supabase et appels aux mêmes RPC `app_snapshot` / `app_action` que le web.

## Configuration

Copier `.env.example` vers `.env` et renseigner les mêmes valeurs que dans le `.env` du web :
- `EXPO_PUBLIC_SUPABASE_URL` = `VITE_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` = `VITE_SUPABASE_PUBLISHABLE_KEY`

Puis lancer `npm install` et `npx expo start`.

## Important

Le parcours d'abonnement appelle `app_action('demo_payment', ...)` comme le web. Il reste explicitement en mode démonstration : aucun débit MTN MoMo / Orange Money réel n'est effectué tant qu'un prestataire n'est pas intégré côté serveur. Le Studio appelle `save_content`, `toggle_publish` et `withdraw`.


## Lecture vidéo intégrée

Les vidéos s'ouvrent dans le lecteur intégré à l'écran de lecture Creators Pay.
La navigation vers des pages externes et l'ouverture de nouvelles fenêtres depuis
le lecteur sont bloquées ; seuls le lecteur intégré et les domaines techniques
nécessaires au flux vidéo sont autorisés. Les contrôles d'accès Premium restent
centralisés dans `canOpenContent`, utilisé aussi bien depuis Découvrir que depuis
le profil d'un créateur.

## Correctifs mobiles et nouvelles fonctions

Les correctifs ajoutent :
- sélection de plusieurs fichiers audio locaux, lecture en playlist et ajout de liens MP3/M4A/AAC/WAV/OGG directs ;
- lecture vidéo YouTube dans une page HTML embarquée, avec ouverture de secours dans YouTube si un contenu refuse l'intégration (erreur 153) ;
- sélection de la photo de profil dans la galerie du téléphone ;
- publication de photos dans le Studio créateur ;
- panneau d'administration mobile (commission, validation des créateurs, comptes, modération, transactions et reversements).

### Migration Supabase obligatoire

Avant de tester les nouvelles fonctions, exécuter une seule fois le fichier `../database/04-mobile-fixes.sql` dans **Supabase → SQL Editor**. Cette migration :
1. crée les lignes `profiles` manquantes pour les anciens comptes, ce qui corrige les erreurs de clés étrangères lors des paiements et de la création des créateurs ;
2. sécurise la création des profils pour les prochaines inscriptions ;
3. crée le bucket public `creator-media` avec des règles d'envoi limitées au dossier de chaque utilisateur ;
4. ajoute la fonction RPC `app_save_photo` pour publier des photos.

### Installation et lancement

Dans le dossier `mobile` :

```bash
npm install
npx expo start -c
```

Le projet utilise les mêmes variables `EXPO_PUBLIC_SUPABASE_URL` et `EXPO_PUBLIC_SUPABASE_ANON_KEY` que la version web. Copier `mobile/.env.example` vers `mobile/.env` et renseigner ces valeurs.

Pour tester les permissions galerie, la sélection de fichiers et les lecteurs natifs, utiliser Expo Go compatible avec le SDK du projet ou un development build. La lecture de certaines vidéos YouTube peut rester indisponible si le propriétaire bloque l'intégration ou si YouTube refuse le contexte WebView ; le bouton de secours ouvre alors la vidéo dans l'application/site YouTube.

**Paiements :** le parcours existant reste en démonstration. Cette mise à jour ne déclenche aucun paiement Mobile Money réel.
