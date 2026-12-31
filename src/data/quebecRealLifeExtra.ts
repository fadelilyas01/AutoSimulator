import { OfficialQuestion } from '../types';

export const QUEBEC_REAL_LIFE_EXTRA: OfficialQuestion[] = [
  // === CSR EXTRA (Vie active & Examens SAAQ) ===
  {
    id: 'qc_csr_9',
    jurisdiction: 'qc',
    section: 'csr',
    category: 'circulation',
    realLifeTag: 'Vie active · Stationnement urbain',
    scenario:
      'Vous cherchez une place de stationnement dans une rue résidentielle à Québec et repérez une borne-fontaine sur le trottoir.',
    question: 'À quelle distance minimale d’une borne-fontaine devez-vous vous stationner ?',
    options: [
      'À au moins 1 mètre',
      'À au moins 3 mètres',
      'À au moins 5 mètres (en amont et en aval)',
      'À au moins 10 mètres',
    ],
    correctIndex: 2,
    explanation:
      'Au Québec, il est interdit d’immobiliser ou de stationner un véhicule à moins de 5 mètres d’une borne-fontaine, d’un panneau d’arrêt ou d’une intersection.',
    reference: 'CSR, art. 386',
    timeLimit: 12,
    difficulty: 'facile',
  },
  {
    id: 'qc_csr_10',
    jurisdiction: 'qc',
    section: 'csr',
    category: 'circulation',
    realLifeTag: 'Examen officiel · SAAQ',
    scenario:
      'Vous venez de réussir votre examen pratique Classe 5 à 19 ans et recevez votre permis probatoire.',
    question: 'Quelle est la durée minimale de la période du permis probatoire au Québec ?',
    options: ['6 mois', '12 mois', '24 mois', '36 mois'],
    correctIndex: 2,
    explanation:
      'Après 12 mois de permis d’apprenti conducteur, le permis probatoire est valide pendant 24 mois (avec un plafond de 4 points d’inaptitude et la règle du zéro alcool).',
    reference: 'SAAQ — Accès graduel à la conduite',
    timeLimit: 12,
    difficulty: 'facile',
  },
  {
    id: 'qc_csr_11',
    jurisdiction: 'qc',
    section: 'csr',
    category: 'partage',
    sceneType: 'school_bus_divided',
    realLifeTag: 'Vie active · Boulevard divisé',
    scenario:
      'Un autobus scolaire est immobilisé dans la direction opposée avec ses feux rouges intermittents, mais un terre-plein physique sépare les deux chaussées.',
    question: 'Devez-vous obligatoirement vous immobiliser dans ce cas précis ?',
    options: [
      'Oui, l’arrêt est toujours obligatoire même avec un terre-plein',
      'Non, l’obligation d’arrêt en sens inverse ne s’applique pas lorsqu’un terre-plein sépare les chaussées',
      'Oui, uniquement en zone scolaire',
      'Oui, à moins de 5 mètres',
    ],
    correctIndex: 1,
    explanation:
      'Selon l’article 460 du CSR, vous n’avez pas à vous immobiliser si vous croisez l’autobus scolaire sur une chaussée séparée par un terre-plein physique. Restez tout de même très vigilant.',
    reference: 'CSR, art. 460 (exception terre-plein)',
    timeLimit: 15,
    difficulty: 'moyen',
  },
  {
    id: 'qc_csr_12',
    jurisdiction: 'qc',
    section: 'csr',
    category: 'circulation',
    realLifeTag: 'Vie active · Stationnement parallèle',
    scenario:
      'Vous terminez votre stationnement parallèle le long d’un trottoir en ville.',
    question: 'À quelle distance maximale du bord du trottoir vos roues doivent-elles se trouver ?',
    options: [
      'Maximum 15 cm',
      'Maximum 30 cm',
      'Maximum 50 cm',
      'Aucune distance réglementaire',
    ],
    correctIndex: 1,
    explanation:
      'Au Québec, un véhicule stationné en parallèle doit être placé dans le sens de la circulation à au plus 30 cm de la bordure du trottoir.',
    reference: 'CSR, art. 383',
    timeLimit: 12,
    difficulty: 'moyen',
  },

  // === SIGNALISATION EXTRA (Chantiers & Panonceaux composites) ===
  {
    id: 'qc_sig_9',
    jurisdiction: 'qc',
    section: 'signalisation',
    category: 'signalisation',
    signType: 'qc_construction',
    subPlate: 'AMENDES DOUBLÉES',
    realLifeTag: 'Vie active · Zone de travaux',
    question: 'Que vous impose ce panneau losange orange avec panonceau dans une zone de travaux ?',
    options: [
      'Maintenir votre vitesse habituelle s’il n’y a aucun travailleur visible',
      'Ralentir et respecter la limite temporaire — les amendes pour excès de vitesse sont doublées en zone de travaux',
      'Vous arrêter obligatoirement avant les cônes',
      'Allumer vos feux de détresse sur toute la zone',
    ],
    correctIndex: 1,
    explanation:
      'Les panneaux orange signalent des travaux routiers. Au Québec, les amendes pour excès de vitesse dans une zone de travaux routiers sont automatiquement doublées.',
    reference: 'CSR, art. 303.1 & 516.1',
    difficulty: 'facile',
  },
  {
    id: 'qc_sig_10',
    jurisdiction: 'qc',
    section: 'signalisation',
    category: 'signalisation',
    signType: 'qc_no_right_on_red',
    subPlate: 'LUN–VEN 7h–17h',
    realLifeTag: 'Vie active · Panonceau horaire',
    question: 'Il est samedi à 14 h à Laval (hors île de Montréal). Pouvez-vous tourner à droite au feu rouge devant ce panneau composite ?',
    options: [
      'Non, l’interdiction s’applique 7 jours sur 7',
      'Oui, après un arrêt complet et vérification de la sécurité, car le panonceau limite l’interdiction du lundi au vendredi de 7 h à 17 h',
      'Oui, sans marquer d’arrêt',
      'Non, seulement après 20 h',
    ],
    correctIndex: 1,
    explanation:
      'Un panonceau précise toujours la portée du panneau principal. En dehors de la plage horaire indiquée (et hors île de Montréal), le virage à droite au feu rouge redevient permis après arrêt complet.',
    reference: 'MTQ — Panneaux et panonceaux',
    difficulty: 'moyen',
  },

  // === COMPORTEMENTS EXTRA (Vie active hivernale, autoroute & urgences) ===
  {
    id: 'qc_comp_13',
    jurisdiction: 'qc',
    section: 'comportements',
    category: 'situations',
    sceneType: 'winter_skid',
    realLifeTag: 'Vie active · Hiver québécois',
    scenario:
      'Vous circulez sur l’autoroute 40 en tempête de neige derrière deux déneigeuses en échelon qui créent un nuage de poudrerie.',
    question: 'Quelle est la décision la plus sécuritaire ?',
    options: [
      'Les dépasser rapidement par la droite pour retrouver une bonne visibilité',
      'Rester à bonne distance derrière les déneigeuses et ne jamais dépasser dans un nuage de poudrerie',
      'Coller la déneigeuse de gauche pour profiter de la chaussée dégagée',
      'Allumer vos feux de route (hautes) pour percer la neige',
    ],
    correctIndex: 1,
    explanation:
      'Dépasser une déneigeuse en hiver est extrêmement dangereux (visibilité nulle, lame large, chaussée non déneigée devant). De plus, les feux de route créent un effet miroir dans la neige : gardez les feux de croisement.',
    reference: 'MTQ / SAAQ — Conduite hivernale',
    timeLimit: 12,
    difficulty: 'facile',
  },
  {
    id: 'qc_comp_14',
    jurisdiction: 'qc',
    section: 'comportements',
    category: 'situations',
    realLifeTag: 'Vie active · Urgence mécanique',
    scenario:
      'Votre véhicule tombe subitement en panne sur une autoroute achalandée. Vous réussissez à vous ranger sur l’accotement de droite.',
    question: 'Quelle séquence de sécurité devez-vous suivre ?',
    options: [
      'Rester debout devant la voiture pour faire signe aux autres conducteurs',
      'Activer les feux de détresse, sortir du côté opposé à la circulation et vous placer derrière la glissière de sécurité avant d’appeler les secours',
      'Tenter de traverser l’autoroute à pied',
      'Rester assis sans ceinture sur la voie de droite',
    ],
    correctIndex: 1,
    explanation:
      'Sur l’accotement d’une autoroute, le risque de collision arrière est élevé. Allumez vos feux de détresse, sortez par le côté droit (passager) et éloignez-vous derrière la glissière de sécurité.',
    reference: 'SAAQ — Sécurité sur autoroute',
    timeLimit: 15,
    difficulty: 'facile',
  },
  {
    id: 'qc_comp_15',
    jurisdiction: 'qc',
    section: 'comportements',
    category: 'circulation',
    realLifeTag: 'Vie active · Fatigue au volant',
    scenario:
      'Vous conduisez depuis 3 heures sur la route 175. Vous commencez à bâiller fréquemment et ne vous souvenez plus des derniers kilomètres parcourus.',
    question: 'Quelle est la seule mesure réellement efficace contre la somnolence ?',
    options: [
      'Ouvrir la fenêtre pour faire entrer l’air froid et monter le volume de la radio',
      'Vous arrêter dans une aire de repos sécuritaire pour dormir 15 à 20 minutes (ou changer de conducteur)',
      'Accélérer légèrement pour maintenir votre concentration',
      'Boire de l’eau froide en continuant de rouler',
    ],
    correctIndex: 1,
    explanation:
      'L’air froid et la musique n’éliminent pas la fatigue physiologique. Dès les premiers signes (bâillements, paupières lourdes, trous de mémoire), une micro-sieste de 15–20 min dans un endroit sûr est indispensable.',
    reference: 'SAAQ — Fatigue au volant',
    timeLimit: 12,
    difficulty: 'facile',
  },
  {
    id: 'qc_comp_16',
    jurisdiction: 'qc',
    section: 'comportements',
    category: 'partage',
    realLifeTag: 'Vie active · Ligne jaune double',
    scenario:
      'Vous suivez un tracteur agricole lent (25 km/h) sur une route rurale séparée par une ligne jaune double continue. La visibilité est dégagée sur 500 mètres.',
    question: 'Pouvez-vous franchir la ligne jaune double continue pour dépasser ce véhicule lent au Québec ?',
    options: [
      'Jamais en aucune circonstance',
      'Oui, exceptionnellement pour dépasser un véhicule lent, une machinerie agricole ou un cycliste, uniquement si la manœuvre peut se faire en toute sécurité',
      'Oui, seulement si vous klaxonnez pendant tout le dépassement',
      'Oui, même dans une courbe sans visibilité',
    ],
    correctIndex: 1,
    explanation:
      'Au Québec, l’article 326.1 du CSR autorise exceptionnellement le franchissement d’une ligne continue pour dépasser une machinerie agricole, un véhicule muni d’un panneau de véhicule lent ou un cycliste, à condition que la voie inverse soit totalement libre et sécuritaire.',
    reference: 'CSR, art. 326.1',
    timeLimit: 15,
    difficulty: 'difficile',
  },
];
