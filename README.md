# Auto-École Virtuelle — Simulateur 3D & Examens Officiels (SAAQ / MTO G1)

Application web et mobile (PWA hors-ligne / Capacitor) combinant un **simulateur de conduite 3D autonome guidé**, une **borne d'examens officiels** (Québec SAAQ Classe 5, Ontario MTO G1, France Permis B) et un **examen pratique sur route** avec détection des fautes éliminatoires.

---

## Fonctionnalités principales

### 1. Examens théoriques officiels (> 50 questions uniques par section)
- **Québec — SAAQ (Classe 5)** : 3 sections évaluées indépendamment (*Code de la sécurité routière*, *Signalisation routière*, *Comportements sécuritaires*), validation exigeant **≥ 75 % dans chaque section**, borne réaliste sans retour immédiat avant soumission finale.
- **Ontario — MTO (Test écrit G1)** : 2 sections évaluées indépendamment (*Règles de la route* et *Signalisation*), validation exigeant **≥ 80 % dans chaque section**.
- **France — Code de la route (Permis B)** : 40 questions officielles (< 5 fautes).
- **Examen pratique sur route (Évaluateur)** : grille SAAQ Classe 5 / MTO G2-G exigeant **≥ 75 % et 0 faute éliminatoire** (angles morts, arrêts complets, virages, stationnement, autoroute).
- **Anti-répétition & Mes erreurs** : tirage prioritaire des questions jamais vues et révision ciblée des erreurs jusqu'à maîtrise complète.

### 2. Simulateur de conduite 3D autonome guidé
- Vue poste de conduite 3D (Three.js) avec 3 trajets progressifs (*Ville & Zones scolaires*, *Carrefours & Ronds-points*, *Autoroute & Hiver*), panneaux 3D texturés, rétroviseur dynamique, essuie-glaces animés sous pluie/neige et **6 scènes photoréalistes** lors des arrêts-décisions.
- Suivi de progression complet en **5 étapes (0 % → 100 %)** synchronisé en temps réel entre l'accueil, le centre d'apprentissage et le simulateur 3D.

### 3. Ergonomie mobile, Hors-ligne (PWA) & Confidentialité (Loi 25)
- Responsive natif iOS Safari / Android (`100dvh`, feuille inférieure *Bottom Sheet*, cibles tactiles ≥ 44–48 px, thème clair anti-fatigue + thème sombre mat).
- **Mode 100 % hors-ligne** grâce au Service Worker ([public/sw.js](public/sw.js)) et au chargement différé des banques de questions.
- **Espace Confidentialité & Données** conforme à la **Loi 25 (Québec)** et à la **LPRPDE (Canada)** : zéro compte requis, consentement révocable pour les conseils en ligne, export JSON et effacement définitif ([public/privacy.html](public/privacy.html)).

---

## Architecture & Sécurité

Consultez [ARCHITECTURE.md](ARCHITECTURE.md) et le contrat d'API formel [protocol/instructor-api.v1.json](protocol/instructor-api.v1.json).

- **Zéro secret côté client** : `GEMINI_API_KEY` reste exclusivement côté serveur ([server/index.mjs](server/index.mjs)).
- **Durcissement serveur** : rate-limiting par IP (30 req/min), limite de taille `413` (> 16 Ko), validation stricte, CSP sans `'unsafe-eval'`, logs JSON structurés (`requestId`, `durationMs`, zéro PII) et routes honeypot défensives avec IP hachée SHA-256.
- **CI/CD & Conteneurisation** : [Dockerfile](Dockerfile) multi-étapes non-root (`USER 10001:10001`), [railway.toml](railway.toml) Zero-Downtime (`/health/live`) et [.github/workflows/ci.yml](.github/workflows/ci.yml) avec actions épinglées par SHA et génération `SHA256SUMS`.

---

## Démarrage local & Qualité

Prérequis : **Node.js 22+** (voir [.nvmrc](.nvmrc)).

```bash
npm ci
cp .env.example .env.local   # Optionnel : sans clé API, les explications locales prennent le relais
npm run server               # Backend API + SPA sur http://127.0.0.1:3001
npm run dev                  # Frontend Vite sur http://127.0.0.1:3000
```

| Commande | Rôle |
| :--- | :--- |
| `npm run typecheck` | Vérification TypeScript stricte (`tsc --noEmit`) |
| `npm test` | Suite complète hors-ligne (domaine pur, invariants anti-monolithe, contrats serveur) |
| `npm run build` | Compilation production avec code-splitting et `drop_console` |
| `make ci` / `npm run ci` | Merge gate complet (`typecheck` + `test` + `build` + `npm audit`) |

---

## Déploiement & Packaging Mobile

### Docker / Railway
```bash
docker build -t autoecole-qc-on .
docker run -p 3001:3001 -e PORT=3001 autoecole-qc-on
```

### Capacitor (iOS / Android)
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npm run build && npx cap add android && npx cap add ios && npx cap sync
```

---

## Avis d'indépendance

Auto-École Virtuelle est un outil pédagogique indépendant. Cette application n'est ni affiliée, ni commanditée, ni approuvée par la **SAAQ** (Québec), le **MTO** (Ontario) ou tout organisme gouvernemental.
