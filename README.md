# 🧔 Les Blagues de Papa — Le Duel

Une **Progressive Web App (PWA)** festive, ludique et installable sur téléphone ou tablette pour jouer au célèbre face-à-face **« Les Blagues de Papa »** en famille ou entre amis — **100 % jouable hors-ligne**.

👉 **Jouer en ligne : [https://ovarloud.github.io/blagues-de-papa/](https://ovarloud.github.io/blagues-de-papa/)**

![Modes Pass & Play et Face-à-Face Tablette](public/favicon.svg)

## ✨ Fonctionnalités

- **Deux modes de jeu au choix** :
  - **Pass & Play** (idéal téléphone en mode portrait) : on se passe l’appareil à tour de rôle, en 1 vs 1 ou en équipes.
  - **Face-à-Face Tablette** : l’appareil reste posé à plat au centre, avec scores tête-bêche et rotation fluide à 180° de la carte active vers le lecteur du tour.
- **500 blagues francophones courtes et drôles** réparties en 5 catégories :
  - 🧔 **Classiques de Papa** : 110 blagues (tout public)
  - 🎭 **Jeux de mots** : 125 blagues (tout public)
  - 🦆 **Animaux & Nature** : 105 blagues (tout public)
  - 🤪 **Absurde & Courtes** : 90 blagues (tout public)
  - 🌶️ **Entre amis / Plus piquant** : 70 blagues (désactivé par défaut, activable via un interrupteur dédié)
- **Combat de blagues complet** :
  - Carte tactile interactive avec **retournement 3D** pour révéler la chute.
  - Compteur de points visuel (objectif **5**, **7** ou **10 points**), séries/combos (`🔥 ×2`), bouton **Passer** et mise en **Favori**.
  - Écran de victoire festif avec **confettis**, titre humoristique, statistiques de partie, **blague star** copiable et **Revanche rapide**.
- **Audio & haptique autonomes (Web Audio API)** : effets sonores synthétisés sans fichier externe (*ba-dum-tss*, retournement de carte, *poker face*, fanfare de victoire) avec bouton muet toujours accessible.
- **Hors-ligne & sans répétition** : Service Worker mettant en cache l’ensemble de l’application + mémorisation locale (`localStorage`) des blagues déjà jouées, des favoris et des préférences.

## 📲 Installer sur téléphone ou tablette

1. Ouvrez le lien de l’application dans **Safari** (iPhone/iPad) ou **Chrome** (Android).
2. Ajoutez-la sur l’écran d’accueil :
   - **iOS (Safari)** : bouton **Partager** → **« Sur l’écran d’accueil »** → **Ajouter**.
   - **Android (Chrome)** : menu **⋮** → **« Installer l’application »** (ou via le bouton dans *Règles & App*).

## 🛠️ Développement local

```bash
# Installer les dépendances
npm install   # ou bun install

# Lancer le serveur de développement
npm run dev   # ou bun run dev

# Exécuter les tests unitaires
npm test      # ou bun run test

# Compiler pour la production
npm run build # ou bun run build

# Lancer le serveur de production (port 8080 par défaut)
npm start
```

## 🧪 Tests automatisés

Les tests couvrent :
- L’intégrité du catalogue (500 blagues exactes, identifiants uniques, aucun doublon normalisé, longueur courte, répartition équilibrée, séparation stricte `spicy`).
- Le moteur de jeu (filtrage strict de la catégorie *Entre amis* par défaut, tirage Fisher-Yates sans répétition avec remise à zéro du cycle, calcul des scores, combos, rotation des joueurs et condition de victoire).

## 📄 Licence

Projet personnel et open-source partagé librement.
