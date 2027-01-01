# Architecture — Auto-École Virtuelle (QC / ON / FR)

Ce document cartographie les frontières architecturales, les contrats de données et les invariants de sécurité du dépôt.

## 1. Couches & Séparation des Responsabilités

```text
┌─────────────────────────────────────────────────────────────────────┐
│ Présentation (React 19 + Tailwind CSS + Three.js)                   │
│  - src/App.tsx, src/components/*, src/components/simulator/*        │
│  - ErrorBoundary global, iOS/Android responsive (100dvh, BottomSheet)│
├─────────────────────────────────────────────────────────────────────┤
│ Domaine Pur (Zéro React, Zéro I/O — 100 % testable offline)         │
│  - src/domain/quizEngine.ts (tirage anti-répétition, scoring SAAQ)  │
│  - src/utils/validation.ts (parsing défensif, anti-prototype-poll.) │
├─────────────────────────────────────────────────────────────────────┤
│ Données & Lazy-Loading (Code-Splitting par juridiction)             │
│  - src/data/questionLoader.ts (import() dynamique QC / ON / FR)     │
│  - >50 questions uniques par section officielle (316+ questions)    │
├─────────────────────────────────────────────────────────────────────┤
│ Adaptateurs & Persistance Locale (Loi 25 — Zéro compte requis)      │
│  - src/hooks/useProgress.ts (sync temps réel localStorage)          │
│  - src/services/geminiService.ts (timeout 8s + retry/jitter)        │
│  - public/sw.js (cache PWA hors-ligne assets + banques de quiz)     │
├─────────────────────────────────────────────────────────────────────┤
│ Backend Proxy Zéro-Secret (Node.js HTTP natif — server/index.mjs)   │
│  - Contrat formel : protocol/instructor-api.v1.json                 │
│  - Rate-limit, validation stricte, 16 KB max body, headers sécurité │
│  - Logs structurés JSON (requestId, status, durationMs — 0 PII)     │
└─────────────────────────────────────────────────────────────────────┘
```

## 2. Invariants d'Ingénierie (Vérifiés en CI)

1. **Zéro secret côté client** : `GEMINI_API_KEY` ne quitte jamais `server/index.mjs`. La CI vérifie l'absence totale de fuite dans `dist/`.
2. **Zéro monolithe (> 800 lignes)** : chaque module source respecte une séparation claire des responsabilités (vérifié automatiquement dans `tests/invariants.test.mjs`).
3. **Tests 100 % offline et déterministes** : `npm test` exécute la suite complète (invariants statiques, domaine pur, contrats backend sur `127.0.0.1:0`) sans accès Internet ni clé API, avec timeout strict (`--test-timeout=30000`).
4. **Conformité Loi 25** : consentement IA révocable, export JSON, effacement complet, politique publique dans `public/privacy.html`.
5. **Déploiement durci** : image Docker multi-stage non-root (`USER 10001:10001`), sonde `/health/live`, compatibilité Railway (`$PORT`, `RAILWAY_PUBLIC_DOMAIN`).
