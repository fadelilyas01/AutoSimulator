# Auto-École Virtuelle — Simulateur de Conduite & Examens SAAQ / MTO G1

Application web et mobile-ready (PWA / Capacitor) combinant un **simulateur de conduite 2D temps réel** avec moniteur vocal IA et un **centre d'entraînement aux examens théoriques** conforme aux normes du **Québec (SAAQ — Classe 5)**, de **l'Ontario (MTO — G1)** et de la **France (Code de la route)**.

---

## Fonctionnalités principales

### 1. Examens théoriques multi-juridictions
- **Québec — SAAQ (Classe 5)** :
  - 3 sections évaluées indépendamment : *Code de la sécurité routière*, *Signalisation routière* et *Comportements sécuritaires*.
  - Validation officielle exigeant **75 % minimum dans chaque section**.
  - Scénarios réels : virage à droite au feu rouge et Île de Montréal, corridor de sécurité, autobus scolaire (> 5 m), pneus d'hiver (1er déc. – 15 mars), tolérance zéro alcool, 4 points d'inaptitude probatoire, arrêts multiples, aquaplanage, feux verts clignotants.
- **Ontario — MTO (Test écrit G1)** :
  - 2 sections évaluées indépendamment : *Règles de la route (Rules)* et *Signalisation (Road Signs)*.
  - Validation officielle exigeant **80 % minimum dans chaque section**.
  - Scénarios réels : restrictions G1 (0 h–5 h, autoroutes série 400, accompagnateur G 4+ ans), 6 *demerit points* novice, tramways (*streetcars*), autobus scolaire, loi *Move Over*, passages à niveau.
- **France — Code de la route (Permis B)** : entraînement libre, thématique, scénarios chronométrés et examen blanc.
- **Mode « Mes erreurs »** : mémorise localement les questions ratées pour une révision ciblée jusqu'à maîtrise complète.
- **Signalisation vectorielle authentique** : panneaux MTQ/MUTCD (`ARRÊT`, `STOP`, `MAXIMUM 50/80`, interdiction de virage à droite au feu rouge, zone scolaire pentagonale jaune-vert, losanges jaunes, corridor de sécurité, passage à niveau, tramway) et panneaux européens.

### 2. Simulateur de conduite 2D (Canvas HiDPI)
- Physique indépendante du taux de rafraîchissement (`deltaTime`), trafic bidirectionnel, feux tricolores, passages piétons, météo dynamique (clair, pluie, brouillard) et synthèse audio moteur/klaxon (Web Audio API).
- Détection des collisions véhicules, piétons, panneaux, excès de vitesse et franchissements de feux rouges.
- Système de points adapté à la juridiction choisie : **points d'inaptitude** (`0 / 4` au Québec, `0 / 6` en Ontario) ou solde de permis (`12 / 12` en France).
- **Moniteur vocal adaptatif** : 3 profils pédagogiques (*Strict*, *Zen*, *Technique*) via Gemini `2.5-flash` avec synthèse vocale (Web Speech API) et fallbacks pédagogiques locaux hors-ligne.

### 3. Ergonomie mobile & Confidentialité (Loi 25)
- Contrôles tactiles *Thumb Zone* (cibles ≥ 48–64 px), gestion des Safe Areas (`viewport-fit=cover`), retours haptiques, manifeste PWA (`public/manifest.webmanifest`) et configuration [capacitor.config.ts](capacitor.config.ts) prête pour iOS et Android.
- **Espace Confidentialité & Données** intégré (et page publique [public/privacy.html](public/privacy.html)) conforme à la **Loi 25 (Québec)** et à la **LPRPDE (Canada)** :
  - Stockage 100 % local sans création de compte.
  - Bouton pour désactiver le Moniteur IA en ligne (mode 100 % hors-ligne).
  - Export des données locales en JSON (droit à la portabilité) et suppression définitive avec confirmation (droit à l'effacement).

---

## Architecture & Sécurité

- **Zéro secret côté client** : la clé `GEMINI_API_KEY` n'est jamais exposée dans le bundle frontend. Toutes les requêtes IA transitent par le proxy backend [server/index.mjs](server/index.mjs).
- **Durcissement serveur** : rate-limiting par IP (30 req/min), limite de taille de requête (`413` > 16 Ko), validation stricte des paramètres, vérification `Host`/`Origin`, timeouts 8s et en-têtes HTTP (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy`).
- **CSP stricte** dans [index.html](index.html) (sans `'unsafe-eval'`, `connect-src 'self'`).
- **Validation runtime** : parsing défensif des données `localStorage` et des réponses API dans [src/utils/validation.ts](src/utils/validation.ts).
- **CI/CD & Conteneurisation** :
  - [Dockerfile](Dockerfile) multi-étapes non-root (`USER 10001:10001`, image `node:22-alpine`, `HEALTHCHECK` sur `/health/live`).
  - [railway.toml](railway.toml) configuré pour un déploiement Zero-Downtime sur Railway.
  - [.github/workflows/ci.yml](.github/workflows/ci.yml) avec `permissions: contents: read`, actions épinglées par SHA complet, `npm audit` et scan anti-secrets sur `dist/`.

---

## Prérequis & Démarrage local

- **Node.js 22+** et **npm**

1. **Installer les dépendances** :
   ```bash
   npm ci
   ```
2. **Configurer l'environnement** :
   Copiez `.env.example` vers `.env.local` et renseignez votre clé Gemini (optionnelle : sans clé, l'application fonctionne avec ses conseils locaux hors-ligne) :
   ```bash
   cp .env.example .env.local
   ```
3. **Lancer le proxy backend et le frontend** (dans deux terminaux) :
   ```bash
   npm run server   # Proxy IA sur http://127.0.0.1:3001
   npm run dev      # Frontend Vite sur http://127.0.0.1:3000
   ```

---

## Commandes & Qualité

| Commande | Rôle |
| :--- | :--- |
| `npm run typecheck` | Vérification TypeScript stricte (`tsc --noEmit`) |
| `npm test` | Suite de tests déterministes hors-ligne (`node --test`) |
| `npm run build` | Compilation de production dans `dist/` |
| `npm run ci` | Merge gate complet (`typecheck` + `test` + `build`) |
| `npm run server` | Démarre le serveur Node.js (API + SPA `dist/` en production) |

---

## Contrôles du simulateur

| Action | Clavier | Mobile (tactile) |
| :--- | :--- | :--- |
| Accélérer / Freiner | `↑` / `↓` (ou `Espace`) | Boutons *Gaz* / *Frein* (pouce droit) |
| Tourner gauche / droite | `←` / `→` | Boutons `‹` / `›` (pouce gauche) |
| Boîte de vitesses (`P/R/N/D`) | `1` `2` `3` `4` ou clic sur le tableau de bord | Clic direct sur `P / R / N / D` |
| Clignotants gauche / droite | `Q` (ou `A`) / `E` | Boutons *Clig.* (pouce gauche) |
| Klaxon | `H` | Bouton *Klaxon* (pouce droit) |
| Pause | `Échap` | Bouton Pause dans le HUD |

---

## Déploiement Production & Packaging Mobile

### Déploiement Web + API (Railway / Docker)
Le conteneur Docker construit `dist/` et sert à la fois l'application SPA et l'API `/api/instructor/*` via `server/index.mjs` sur `$PORT` :
```bash
docker build -t autoecole-simulator .
docker run -p 3001:3001 -e PORT=3001 -e GEMINI_API_KEY=votre_cle autoecole-simulator
```
Sur **Railway**, connectez le dépôt GitHub : [railway.toml](railway.toml) sélectionne automatiquement le `Dockerfile` et vérifie `/health/live`.

### Packaging Mobile iOS & Android (Capacitor)
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npm run build
npx cap add android
npx cap add ios
npx cap sync
```
Ouvrez ensuite Android Studio (`npx cap open android`) pour générer un `.aab` signé (Google Play Console) ou Xcode (`npx cap open ios`) pour archiver vers App Store Connect / TestFlight.

---

## Avis d'indépendance

Auto-École Virtuelle est un outil pédagogique indépendant. Cette application n'est ni affiliée, ni commanditée, ni approuvée par la **SAAQ** (Québec), le **MTO** (Ontario) ou tout organisme gouvernemental. Référez-vous toujours aux guides officiels en vigueur avant votre examen.
