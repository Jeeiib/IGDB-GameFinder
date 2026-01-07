# GameFinder

Application web de recherche de jeux vidéo utilisant l'API IGDB.

## Fonctionnalités

- Recherche de jeux avec filtres (genre, plateforme, année)
- Fiche détaillée avec screenshots, vidéos, liens
- Gestion des favoris avec export JSON/CSV
- Comparaison de jeux (jusqu'à 4)
- Historique de recherche
- Thème clair/sombre
- Partage de fiches

## Prérequis

- Node.js 18+
- Compte Twitch Developer (pour les credentials IGDB)

## Installation

```bash
npm install
```

## Configuration

Créer un fichier `.env` à la racine :

```
TWITCH_CLIENT_ID=votre_client_id
TWITCH_CLIENT_SECRET=votre_client_secret
```

## Lancement

Mode développement (watch + serveur) :

```bash
npm run dev
```

Ou séparément :

```bash
npm run build   # Compile le TypeScript
npm run serve   # Lance le serveur
```

L'app est accessible sur `http://localhost:3000`

## Structure

```
src/
├── index.html
├── styles/
│   ├── main.css        # Variables, reset, layout
│   ├── components.css  # Composants réutilisables
│   └── pages.css       # Styles spécifiques aux pages
├── ts/
│   ├── main.ts         # Point d'entrée
│   ├── router.ts       # Router SPA hash-based
│   ├── types/          # Interfaces TypeScript
│   ├── services/       # API, auth, storage
│   ├── utils/          # Helpers DOM, formatage
│   ├── components/     # Composants UI
│   └── pages/          # Pages de l'app
└── js/                 # Fichiers compilés (généré)
```

## Technologies

- TypeScript (strict mode)
- CSS custom properties
- localStorage
- API IGDB via proxy CORS

## API

L'application utilise l'API IGDB (Internet Game Database) de Twitch.

- Authentification OAuth2 Client Credentials
- Rate limit : 4 requêtes/seconde
- Cache en mémoire pour optimiser les appels
