---
name: world-class-ui-ux
description: >-
  Skill d'ingénierie UI/UX de niveau Principal Product Designer (standards Stripe, Linear, Apple HIG,
  Ornikar) pour concevoir des interfaces web et mobiles commerciales irréprochables : hiérarchie
  éditoriale claire, surfaces anti-fatigue, mise en page asymétrique 2 colonnes, instrumentation SVG
  haute précision, séparation thème clair pédagogique / cockpit sombre immersif, accessibilité WCAG AA/AAA
  et zéro esthétique « prototype IA ».
---

# World-Class UI/UX & Product Craft Skill

Ce skill garantit un rendu visuel indiscernable d'un logiciel commercial conçu par une équipe produit senior. Il interdit les mises en page centrées simplistes, les effets néon et les composants bricolés.

---

## 1. Principes Fondamentaux (Anti-Prototype)

1. **Structure de Produit Réel (App Shell) :**
   - Toujours ancrer l'application avec une barre supérieure fonctionnelle (`h-14` ou `h-16`) regroupant la marque, la navigation ou le sélecteur de contexte (juridiction, espace de travail) et les actions secondaires.
   - Sur desktop (`>= 1024px`), privilégier les mises en page **asymétriques en 2 colonnes** (proposition de valeur + actions à gauche, tableau de bord / aperçu temps réel à droite) plutôt qu'une colonne unique centrée dans le vide.
2. **Adaptation Contextuelle de la Luminosité :**
   - **Interfaces de lecture, d'examen, formulaires et tableaux de bord :** utiliser un **mode clair anti-fatigue** (fond gris albâtre/titane `#F4F6F9`, cartes blanches `#FFFFFF`, bordures nettes `#E2E8F0`, texte ardoise `#0F172A`, ratio de contraste > 12:1).
   - **Interfaces immersives (cockpit automobile, carte temps réel, vidéo) :** réserver un **cockpit sombre mat** (`#11151C` / `#181D26`) afin de maximiser le contraste de la scène active.
3. **Hiérarchie d'Action Stricte :**
   - Un seul bouton primaire plein par vue (accent institutionnel unique, ex. bleu cobalt `#1D4ED8`).
   - Les actions secondaires utilisent des surfaces neutres bordées (`bg-white border-slate-300`), jamais deux boutons saturés côte à côte.

---

## 2. Système de Tokens & Grille 8pt

- **Grille stricte :** tous les espacements, hauteurs et rayons sont des multiples de 4px / 8px (`gap-3`, `gap-4`, `gap-6`, `p-6`, `rounded-xl`).
- **Typographie :**
  - Sans-serif géométrique lisible (`Plus Jakarta Sans` / `Inter` / système) avec `tracking-tight` sur les titres (`H1`–`H2`).
  - Monospace (`IBM Plex Mono`) avec `font-variant-numeric: tabular-nums` obligatoire sur tous les compteurs, chronomètres, pourcentages et scores.
- **Élévation subtile :** utiliser des bordures nettes `1px` et des ombres très légères (`0 1px 2px rgba(15,23,42,0.06)`), jamais d'ombres colorées néon.

---

## 3. Instrumentation SVG & Visuels Métier

- **Zéro jauge CSS bricolée :** tout compteur de vitesse, jauge circulaire ou graphique de progression doit être rendu en **SVG vectoriel précis** (`stroke-dasharray`, `stroke-dashoffset`, graduations nettes).
- **Visuels pédagogiques haute lisibilité :** les schémas techniques, panneaux routiers et diagrammes doivent posséder un contraste élevé, des légendes claires et un attribut `role="img"` + `aria-label`.

---

## 4. Ergonomie Mobile, Accessibilité & 5 États

- **Cibles tactiles :** `min-h-[44px]` à `min-h-[48px]` sur tous les boutons interactifs ; zone du pouce (*Thumb Zone*) respectée sur mobile ; Safe Areas (`env(safe-area-inset-*)`).
- **Accessibilité WCAG AA/AAA :** `focus-visible:ring-2` systématique, `aria-label` sur chaque bouton icône, support `@media (prefers-reduced-motion: reduce)`.
- **5 États complets :** nominal, chargement (skeleton), vide (empty state actionnable), erreur (langage humain clair + action), et confirmation (anti-double clic).

---

## 5. Gate de Revue Design Avant Livraison

Avant de valider un écran, vérifier ces 5 critères :
1. **Test des 3 secondes :** l'objectif principal, la progression et l'action prioritaire sont-ils immédiatement évidents ?
2. **Cohérence des surfaces :** aucun fond pur `#000000` ni dégradé criard ; séparation nette entre fond de page et cartes.
3. **Alignement & respiration :** aucune boîte flottante qui chevauche du contenu actif ; alignements cohérents sur desktop et mobile.
4. **Crédibilité métier :** l'interface inspire-t-elle immédiatement confiance pour un usage officiel (examen, finance, santé, éducation) ?
5. **Performance visuelle :** animations GPU uniquement (`transform`, `opacity`), zéro saccade.
