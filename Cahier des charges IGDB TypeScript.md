# 📘 Cahier des Charges - Projet TypeScript IGDB

## Projet TypeScript -- Application de Recherche de Jeux Vidéo avec IGDB API

------------------------------------------------------------------------

## 1️⃣ Contexte

Vous travaillez pour une entreprise qui souhaite développer une **application web de recherche et de consultation de jeux vidéo** en utilisant l'API **IGDB** (Internet Game Database).

Ce projet a un double objectif :
1. Réaliser une application **fonctionnelle et bien structurée en TypeScript**
2. Apprendre à intégrer une **API REST externe** avec gestion d'authentification
3. Maîtriser la **manipulation de données complexes** et l'**affichage dynamique**

------------------------------------------------------------------------

## 2️⃣ Objectifs

- Structurer un projet TypeScript de A à Z
- Intégrer une API REST externe (IGDB)
- Gérer l'authentification OAuth2
- Manipuler des données complexes (jeux, genres, plateformes)
- Créer une interface utilisateur moderne et responsive
- Gérer les états de chargement et les erreurs
- Utiliser les types TypeScript pour sécuriser les appels API
- Comprendre l'architecture client-serveur

------------------------------------------------------------------------

## 3️⃣ Présentation de l'API IGDB

### 3.1 Qu'est-ce qu'IGDB ?

**IGDB** (Internet Game Database) est une base de données complète sur les jeux vidéo, développée par Twitch. Elle contient des informations sur :
- Des milliers de jeux vidéo
- Les plateformes (PC, PlayStation, Xbox, Nintendo, etc.)
- Les genres, les développeurs, les éditeurs
- Les images, vidéos, descriptions
- Les notes et avis

### 3.2 Authentification

L'API IGDB utilise **OAuth2** via Twitch :
1. Inscription sur https://dev.twitch.tv/
2. Création d'une application
3. Obtention d'un `Client ID` et d'un `Client Secret`
4. Génération d'un token d'accès (valide 60 jours)

### 3.3 Endpoints Principaux

L'API IGDB propose de nombreux endpoints. Pour ce projet, vous utiliserez :

- **Games** : `/games` - Recherche et détails des jeux
- **Genres** : `/genres` - Liste des genres
- **Platforms** : `/platforms` - Liste des plateformes
- **Covers** : `/covers` - Images de couverture
- **Screenshots** : `/screenshots` - Captures d'écran
- **Videos** : `/videos` - Vidéos de gameplay

### 3.4 Documentation

- **Documentation officielle** : https://api-docs.igdb.com/
- **Getting Started** : https://api-docs.igdb.com/?javascript#getting-started
- **Endpoints** : https://api-docs.igdb.com/#endpoints

------------------------------------------------------------------------

## 4️⃣ Description de l'Application

L'application permet aux utilisateurs de :

### 4.1 Recherche de Jeux

- Rechercher des jeux par **titre**
- Filtrer par **genre** (Action, Aventure, RPG, etc.)
- Filtrer par **plateforme** (PC, PlayStation, Xbox, etc.)
- Filtrer par **année de sortie**
- Trier les résultats (par popularité, date, note)

### 4.2 Affichage des Résultats

- Liste de jeux avec :
  - Image de couverture
  - Titre
  - Genres
  - Plateformes
  - Note (si disponible)
  - Année de sortie

### 4.3 Détails d'un Jeu

Page détaillée affichant :
- **Informations principales** : Titre, description, date de sortie
- **Médias** : Images de couverture, captures d'écran, vidéos
- **Métadonnées** : Genres, plateformes, développeur, éditeur
- **Notes** : Note moyenne (si disponible)
- **Liens** : Vers les stores (Steam, Epic Games, etc.)

### 4.4 Favoris (Optionnel - Phase 2)

- Créer une liste de jeux favoris
- Sauvegarder localement (localStorage) ou via un backend
- Consulter ses favoris

------------------------------------------------------------------------

## 5️⃣ Fonctionnalités Obligatoires -- Phase 1 (TypeScript)

### 5.1 Authentification IGDB

- ✅ Configuration de l'authentification OAuth2
- ✅ Gestion du token d'accès
- ✅ Rafraîchissement automatique du token
- ✅ Gestion des erreurs d'authentification

### 5.2 Recherche

- ✅ Barre de recherche fonctionnelle
- ✅ Filtres par genre
- ✅ Filtres par plateforme
- ✅ Filtres par année
- ✅ Tri des résultats

### 5.3 Affichage

- ✅ Liste des résultats de recherche
- ✅ Pagination (limite : 20 jeux par page)
- ✅ Page de détails d'un jeu
- ✅ Gestion des états de chargement
- ✅ Gestion des erreurs (API indisponible, jeu non trouvé)

### 5.4 Interface Utilisateur

- ✅ Design moderne et responsive
- ✅ Navigation intuitive
- ✅ Indicateurs de chargement
- ✅ Messages d'erreur clairs
- ✅ Responsive (mobile, tablette, desktop)

------------------------------------------------------------------------

## 6️⃣ Contraintes Techniques

### 6.1 Technologies Imposées

- ✅ **TypeScript** : Langage principal (strict mode)
- ✅ **Modules ES6** : Import/export
- ✅ **Fetch API** : Pour les appels HTTP
- ✅ **Pas de framework** : Vanilla TypeScript
- ✅ **Aucune variable globale** : Tout dans des modules
- ✅ **Typage strict** : Aucun `any` autorisé (sauf cas exceptionnel justifié)


### 6.2 Gestion des Erreurs

- ✅ Tous les appels API doivent gérer les erreurs
- ✅ Messages d'erreur clairs pour l'utilisateur
- ✅ Logging des erreurs en console (mode développement)

### 6.3 Performance

- ✅ Limitation des appels API (rate limiting)
- ✅ Cache des résultats (optionnel)
- ✅ Lazy loading des images
- ✅ Pagination obligatoire

------------------------------------------------------------------------

## 9️⃣ Fonctionnalités Bonus -- Phase 2

- ⭐ **Favoris** : Sauvegarder des jeux en favoris (localStorage)
- ⭐ **Comparaison** : Comparer plusieurs jeux côte à côte
- ⭐ **Historique** : Historique des recherches
- ⭐ **Export** : Exporter une liste de jeux en JSON/CSV
- ⭐ **Thèmes** : Mode sombre/clair
- ⭐ **Partage** : Partager un jeu sur les réseaux sociaux


------------------------------------------------------------------------

## 1️⃣0️⃣ Livrables

### Code Source

- ✅ Projet TypeScript complet
- ✅ Code documenté et commenté
- ✅ Gestion d'erreurs complète

### Documentation

- ✅ README.md avec :
  - Instructions d'installation
  - Configuration de l'API
  - Guide d'utilisation
  - Architecture du projet
- ✅ Commentaires dans le code
- ✅ Documentation des types

### Démonstration

- ✅ Application fonctionnelle
- ✅ Démonstration des fonctionnalités

------------------------------------------------------------------------

## 1️⃣1️⃣ Ressources et Références

### Documentation Officielle

- **IGDB API Docs** : https://api-docs.igdb.com/
- **Getting Started** : https://api-docs.igdb.com/?javascript#getting-started
- **Twitch Developer Portal** : https://dev.twitch.tv/
- **IGDB Endpoints** : https://api-docs.igdb.com/#endpoints

### Outils Utiles

- **IGDB API Explorer** : Pour tester les requêtes
- **Postman** : Pour tester l'authentification
- **TypeScript Playground** : Pour tester les types

------------------------------------------------------------------------

## 1️⃣2️⃣ Notes Importantes

### Limitations de l'API

- **Rate Limiting** : 4 requêtes par seconde, 8 requêtes par seconde en burst
- **Token** : Valide 60 jours, doit être rafraîchi
- **Données** : Certains jeux peuvent avoir des champs manquants

### Bonnes Pratiques

- ✅ Toujours vérifier la présence des données avant affichage
- ✅ Gérer les cas où l'image/vidéo n'existe pas
- ✅ Implémenter un cache pour éviter les appels répétés
- ✅ Respecter les rate limits de l'API

### Sécurité

- ⚠️ **Ne JAMAIS** commiter les clés API dans le repository
- ⚠️ Utiliser des variables d'environnement
- ⚠️ Ajouter `.env` au `.gitignore`

------------------------------------------------------------------------

**Bon courage ! 🎮🚀**