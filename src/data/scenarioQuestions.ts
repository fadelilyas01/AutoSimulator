import { QuizCategory } from './quizCategories';

// Questions basées sur des scénarios réalistes
export interface ScenarioQuestion {
    id: string;
    category: QuizCategory;
    scenario: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    timeLimit?: number; // Seconds to answer (for timed mode)
    difficulty: 'facile' | 'moyen' | 'difficile';
}

export const SCENARIO_QUESTIONS: ScenarioQuestion[] = [
    // === SIGNALISATION ===
    {
        id: 'scenario_sign_1',
        category: 'signalisation',
        scenario: "Vous approchez d'une intersection. Un panneau STOP est partiellement caché par une branche d'arbre.",
        question: "Que devez-vous faire ?",
        options: [
            "Passer car le panneau n'est pas visible",
            "Ralentir et passer si la voie est libre",
            "Vous arrêter quand même car vous avez vu le panneau",
            "Klaxonner pour prévenir"
        ],
        correctIndex: 2,
        explanation: "Même partiellement visible, un panneau STOP impose l'arrêt absolu. L'ignorance de la signalisation ne vous dégage pas de votre responsabilité.",
        timeLimit: 15,
        difficulty: 'moyen'
    },
    {
        id: 'scenario_sign_2',
        category: 'signalisation',
        scenario: "Vous roulez sur une route limitée à 90 km/h. Vous passez un panneau indiquant '50' en agglomération.",
        question: "À partir de quand la limitation s'applique-t-elle ?",
        options: [
            "À partir du panneau d'entrée d'agglomération",
            "50 mètres après le panneau",
            "Dès que vous voyez le panneau de limitation",
            "À la prochaine intersection"
        ],
        correctIndex: 0,
        explanation: "En France, la limitation de 50 km/h s'applique dès le panneau d'entrée d'agglomération (nom de la ville). Le panneau '50' est souvent un rappel.",
        difficulty: 'moyen'
    },
    {
        id: 'scenario_sign_3',
        category: 'signalisation',
        scenario: "Un panneau rond à fond bleu avec une flèche vers le haut est devant vous.",
        question: "Que signifie ce panneau ?",
        options: [
            "Sens unique vers le haut",
            "Direction obligatoire tout droit",
            "Priorité dans cette direction",
            "Fin de limitation"
        ],
        correctIndex: 1,
        explanation: "Les panneaux ronds bleus sont des panneaux d'OBLIGATION. La flèche indique une direction obligatoire - ici, tout droit.",
        difficulty: 'facile'
    },

    // === PRIORITÉS ===
    {
        id: 'scenario_prio_1',
        category: 'priorites',
        scenario: "Vous arrivez à un carrefour sans signalisation. Une voiture arrive de votre droite.",
        question: "Qui a la priorité ?",
        options: [
            "Vous, car vous êtes arrivé en premier",
            "Le véhicule venant de droite",
            "Le véhicule le plus rapide",
            "Personne, premier arrivé premier servi"
        ],
        correctIndex: 1,
        explanation: "En l'absence de signalisation, c'est la règle de la priorité à droite qui s'applique. Vous devez laisser passer le véhicule venant de votre droite.",
        timeLimit: 10,
        difficulty: 'facile'
    },
    {
        id: 'scenario_prio_2',
        category: 'priorites',
        scenario: "Vous êtes sur un rond-point et une voiture veut s'insérer.",
        question: "Qui est prioritaire ?",
        options: [
            "La voiture qui s'insère (priorité à droite)",
            "Vous, car vous êtes sur l'anneau",
            "Le véhicule le plus gros",
            "Celui qui klaxonne en premier"
        ],
        correctIndex: 1,
        explanation: "Sur un rond-point (carrefour giratoire), les véhicules sur l'anneau ont toujours la priorité. Celui qui entre doit céder le passage.",
        timeLimit: 12,
        difficulty: 'facile'
    },
    {
        id: 'scenario_prio_3',
        category: 'priorites',
        scenario: "Un feu tricolore passe au vert, mais un piéton termine sa traversée sur le passage.",
        question: "Que faites-vous ?",
        options: [
            "Klaxonner pour le presser",
            "Avancer lentement pour le pousser à accélérer",
            "Attendre qu'il ait fini de traverser",
            "Le contourner prudemment"
        ],
        correctIndex: 2,
        explanation: "Le piéton engagé a toujours la priorité, même si le feu est vert. Vous devez attendre qu'il ait terminé sa traversée en toute sécurité.",
        timeLimit: 10,
        difficulty: 'facile'
    },
    {
        id: 'scenario_prio_4',
        category: 'priorites',
        scenario: "Vous voulez tourner à gauche à une intersection. Un véhicule en face va tout droit.",
        question: "Qui passe en premier ?",
        options: [
            "Vous, car vous tournez",
            "Le véhicule en face qui va tout droit",
            "Celui qui est arrivé en premier",
            "Le véhicule de droite"
        ],
        correctIndex: 1,
        explanation: "Quand vous tournez à gauche, vous devez céder le passage aux véhicules venant en face qui vont tout droit ou tournent à droite.",
        timeLimit: 12,
        difficulty: 'moyen'
    },
    {
        id: 'scenario_prio_5',
        category: 'priorites',
        scenario: "Un véhicule d'urgence (SAMU) arrive derrière vous, gyrophare allumé et sirène en marche.",
        question: "Que devez-vous faire ?",
        options: [
            "Accélérer pour vous éloigner",
            "Vous arrêter immédiatement où vous êtes",
            "Vous ranger sur le côté pour le laisser passer",
            "Continuer normalement, il vous dépassera"
        ],
        correctIndex: 2,
        explanation: "Les véhicules prioritaires (pompiers, SAMU, police) avec sirène et gyrophare ont la priorité absolue. Rangez-vous sur le côté dès que possible.",
        timeLimit: 10,
        difficulty: 'facile'
    },

    // === CIRCULATION ===
    {
        id: 'scenario_circ_1',
        category: 'circulation',
        scenario: "Vous roulez à 130 km/h sur autoroute. Il commence à pleuvoir fortement.",
        question: "Quelle vitesse devez-vous adopter ?",
        options: [
            "Maintenir 130 km/h, c'est la limite",
            "Ralentir à 110 km/h maximum",
            "Passer à 80 km/h",
            "S'arrêter sur la bande d'arrêt d'urgence"
        ],
        correctIndex: 1,
        explanation: "Par temps de pluie, la vitesse maximale sur autoroute passe de 130 à 110 km/h. En cas de très mauvaise visibilité (< 50m), elle descend à 50 km/h.",
        timeLimit: 12,
        difficulty: 'moyen'
    },
    {
        id: 'scenario_circ_2',
        category: 'circulation',
        scenario: "Vous voulez dépasser un camion sur une route à deux voies. Une ligne continue commence 100m plus loin.",
        question: "Pouvez-vous dépasser ?",
        options: [
            "Oui, si je commence avant la ligne",
            "Oui, seulement si j'ai le temps de finir avant",
            "Non, je dois attendre la fin de la ligne continue",
            "Oui, les camions sont lents"
        ],
        correctIndex: 2,
        explanation: "Vous ne devez entreprendre un dépassement que si vous êtes certain de pouvoir le terminer AVANT la ligne continue. Dans le doute, attendez.",
        timeLimit: 15,
        difficulty: 'moyen'
    },
    {
        id: 'scenario_circ_3',
        category: 'circulation',
        scenario: "Vous roulez à 50 km/h derrière une voiture. Elle freine brusquement.",
        question: "Quelle aurait dû être votre distance de sécurité minimale ?",
        options: [
            "5 mètres",
            "10 mètres",
            "2 secondes (environ 28 mètres)",
            "50 mètres"
        ],
        correctIndex: 2,
        explanation: "La règle des 2 secondes permet de calculer la distance de sécurité. À 50 km/h, cela représente environ 28 mètres. Doublez par temps de pluie.",
        difficulty: 'moyen'
    },
    {
        id: 'scenario_circ_4',
        category: 'circulation',
        scenario: "Vous êtes sur la voie de gauche de l'autoroute depuis plusieurs kilomètres sans dépasser personne.",
        question: "Est-ce autorisé ?",
        options: [
            "Oui, si je roule à la vitesse maximale",
            "Non, je dois me rabattre à droite",
            "Oui, c'est la voie rapide",
            "Seulement si il n'y a personne derrière moi"
        ],
        correctIndex: 1,
        explanation: "La voie de gauche est réservée au dépassement. Une fois le dépassement terminé, vous devez vous rabattre sur la voie de droite.",
        difficulty: 'facile'
    },
    {
        id: 'scenario_circ_5',
        category: 'circulation',
        scenario: "Vous êtes nouveau conducteur (permis probatoire). La route indique 90 km/h.",
        question: "À quelle vitesse pouvez-vous rouler ?",
        options: [
            "90 km/h, comme indiqué",
            "80 km/h maximum",
            "70 km/h pour être prudent",
            "100 km/h car la route est vide"
        ],
        correctIndex: 1,
        explanation: "Pendant la période probatoire (3 ans, ou 2 avec conduite accompagnée), vous devez rouler 10 km/h en dessous des limitations : 80 au lieu de 90, 110 au lieu de 130.",
        difficulty: 'moyen'
    },

    // === SITUATIONS ===
    {
        id: 'scenario_sit_1',
        category: 'situations',
        scenario: "Vous conduisez de nuit sur une route de campagne. Une voiture arrive en face avec ses pleins phares.",
        question: "Que faites-vous ?",
        options: [
            "Allumer vos pleins phares en représailles",
            "Regarder le bord droit de la route et ralentir",
            "Klaxonner et faire des appels de phares",
            "Fermer les yeux quelques secondes"
        ],
        correctIndex: 1,
        explanation: "Ne jamais fixer les phares en face ! Regardez le bord droit de la route pour garder votre trajectoire et ralentissez jusqu'au croisement.",
        timeLimit: 10,
        difficulty: 'moyen'
    },
    {
        id: 'scenario_sit_2',
        category: 'situations',
        scenario: "En hiver, le sol est gelé. Vous sentez que votre voiture commence à déraper.",
        question: "Quelle est la bonne réaction ?",
        options: [
            "Freiner fort pour s'arrêter",
            "Accélérer pour reprendre le contrôle",
            "Lever le pied et tourner doucement dans le sens du dérapage",
            "Tourner le volant dans le sens opposé"
        ],
        correctIndex: 2,
        explanation: "En cas de dérapage, levez le pied de l'accélérateur et contre-braquez doucement (tournez dans le sens du dérapage). Ne freinez jamais brutalement !",
        timeLimit: 12,
        difficulty: 'difficile'
    },
    {
        id: 'scenario_sit_3',
        category: 'situations',
        scenario: "Un enfant court après son ballon qui roule sur la chaussée.",
        question: "Quelle est votre première action ?",
        options: [
            "Klaxonner pour l'avertir",
            "Freiner immédiatement et anticiper qu'il va traverser",
            "Accélérer pour passer avant lui",
            "Continuer, il va s'arrêter"
        ],
        correctIndex: 1,
        explanation: "Les enfants sont imprévisibles. Freinez immédiatement et soyez prêt à un arrêt d'urgence. L'enfant ne voit que son ballon et peut surgir sans regarder.",
        timeLimit: 8,
        difficulty: 'facile'
    },
    {
        id: 'scenario_sit_4',
        category: 'situations',
        scenario: "Vous êtes bloqué dans un embouteillage sous un tunnel.",
        question: "Que devez-vous faire ?",
        options: [
            "Couper le moteur pour économiser du carburant",
            "Sortir de la voiture pour prendre l'air",
            "Rester dans le véhicule et écouter les consignes",
            "Faire demi-tour"
        ],
        correctIndex: 2,
        explanation: "En tunnel, restez dans votre véhicule, coupez le moteur si bloqué longtemps, et écoutez les consignes de sécurité (radio 107.7 sur autoroute).",
        difficulty: 'moyen'
    },
    {
        id: 'scenario_sit_5',
        category: 'situations',
        scenario: "En plein brouillard, la visibilité est inférieure à 50 mètres.",
        question: "Quelle vitesse maximale devez-vous respecter ?",
        options: [
            "90 km/h avec feux de brouillard",
            "70 km/h",
            "50 km/h",
            "30 km/h"
        ],
        correctIndex: 2,
        explanation: "Quand la visibilité est inférieure à 50 mètres (brouillard épais), la vitesse maximale est de 50 km/h, quel que soit le type de route.",
        timeLimit: 12,
        difficulty: 'moyen'
    },
    {
        id: 'scenario_sit_6',
        category: 'situations',
        scenario: "Votre pneu avant droit éclate à 110 km/h sur l'autoroute.",
        question: "Comment réagir ?",
        options: [
            "Freiner immédiatement à fond",
            "Tenir fermement le volant, lever le pied, freiner progressivement",
            "Lâcher le volant et mettre les warnings",
            "Accélérer pour garder le contrôle"
        ],
        correctIndex: 1,
        explanation: "Tenez fermement le volant (la voiture va tirer d'un côté), levez le pied sans freiner brutalement, puis freinez progressivement et garez-vous en sécurité.",
        timeLimit: 10,
        difficulty: 'difficile'
    },

    // === PARTAGE DE LA ROUTE ===
    {
        id: 'scenario_part_1',
        category: 'partage',
        scenario: "Vous approchez d'un passage piéton. Un piéton attend sur le trottoir et semble vouloir traverser.",
        question: "Que devez-vous faire ?",
        options: [
            "Continuer, il n'est pas encore sur la chaussée",
            "Klaxonner pour le prévenir de votre arrivée",
            "Ralentir et vous arrêter pour le laisser passer",
            "Accélérer pour passer avant qu'il ne s'engage"
        ],
        correctIndex: 2,
        explanation: "Depuis 2018, vous devez vous arrêter dès qu'un piéton manifeste l'intention de traverser, même s'il n'a pas encore mis un pied sur la chaussée.",
        timeLimit: 10,
        difficulty: 'facile'
    },
    {
        id: 'scenario_part_2',
        category: 'partage',
        scenario: "Vous doublez un cycliste sur une route étroite.",
        question: "Quelle distance latérale minimale devez-vous laisser ?",
        options: [
            "50 centimètres",
            "1 mètre en agglomération, 1,50 m hors agglomération",
            "2 mètres partout",
            "Aucune distance imposée"
        ],
        correctIndex: 1,
        explanation: "La loi impose 1 mètre minimum en agglomération et 1,50 mètre hors agglomération pour dépasser un cycliste. Attendez si la route est trop étroite.",
        timeLimit: 12,
        difficulty: 'moyen'
    },
    {
        id: 'scenario_part_3',
        category: 'partage',
        scenario: "Un bus scolaire est à l'arrêt avec ses feux de détresse. Des enfants descendent.",
        question: "Que devez-vous faire ?",
        options: [
            "Dépasser doucement en faisant attention",
            "Vous arrêter et attendre que le bus reparte",
            "Klaxonner pour avertir les enfants",
            "Passer vite pour ne pas bloquer le trafic"
        ],
        correctIndex: 1,
        explanation: "Devant un bus scolaire à l'arrêt, la prudence maximale s'impose. Les enfants peuvent surgir de n'importe où. Ralentissez fortement ou arrêtez-vous.",
        timeLimit: 10,
        difficulty: 'facile'
    },
    {
        id: 'scenario_part_4',
        category: 'partage',
        scenario: "Vous roulez dans une zone 30. Un groupe de piétons marche sur la chaussée.",
        question: "Qu'est-ce qui caractérise une zone 30 ?",
        options: [
            "Les piétons peuvent marcher sur la chaussée librement",
            "Vitesse limitée à 30, mais règles normales",
            "C'est une aire piétonne où les voitures sont interdites",
            "Seuls les vélos peuvent circuler"
        ],
        correctIndex: 1,
        explanation: "En zone 30, la vitesse est limitée mais les règles de circulation restent normales. Les piétons doivent utiliser les trottoirs (contrairement à la zone de rencontre).",
        difficulty: 'moyen'
    },
    {
        id: 'scenario_part_5',
        category: 'partage',
        scenario: "Une personne en fauteuil roulant traverse lentement au passage piéton.",
        question: "Comment réagissez-vous ?",
        options: [
            "Vous patientez sans manifester d'impatience",
            "Vous klaxonnez pour le presser",
            "Vous le contournez prudemment",
            "Vous avancez lentement pour lui signaler de se dépêcher"
        ],
        correctIndex: 0,
        explanation: "Les personnes à mobilité réduite ont le droit de prendre le temps nécessaire. Patientez calmement et avec respect.",
        timeLimit: 10,
        difficulty: 'facile'
    },

    // === QUESTIONS SUPPLÉMENTAIRES ===
    {
        id: 'scenario_alc_1',
        category: 'situations',
        scenario: "Vous avez bu 2 verres de vin au restaurant. Votre permis date de moins de 3 ans.",
        question: "Pouvez-vous conduire ?",
        options: [
            "Oui, 2 verres c'est acceptable",
            "Non, le taux autorisé pour les jeunes permis est de 0,2 g/l",
            "Oui, si je me sens bien",
            "Oui, la limite est de 0,5 g/l pour tous"
        ],
        correctIndex: 1,
        explanation: "Pour les permis probatoires, le taux d'alcoolémie maximal est de 0,2 g/l (quasi zéro). 2 verres dépassent largement cette limite.",
        difficulty: 'moyen'
    },
    {
        id: 'scenario_fat_1',
        category: 'situations',
        scenario: "Vous ressentez une forte fatigue au volant après 2 heures de route.",
        question: "Que devez-vous faire ?",
        options: [
            "Ouvrir la fenêtre et monter la musique",
            "Boire un café et continuer",
            "Vous arrêter pour une pause d'au moins 15-20 minutes",
            "Accélérer pour arriver plus vite"
        ],
        correctIndex: 2,
        explanation: "Seul le repos permet de lutter contre la fatigue. Ni le café ni la musique ne sont efficaces. Arrêtez-vous toutes les 2 heures minimum.",
        timeLimit: 12,
        difficulty: 'facile'
    },
    {
        id: 'scenario_tel_1',
        category: 'situations',
        scenario: "Votre téléphone sonne pendant que vous conduisez.",
        question: "Que pouvez-vous faire légalement ?",
        options: [
            "Répondre rapidement car c'est peut-être urgent",
            "Utiliser le kit mains-libres intégré",
            "Tenir le téléphone d'une main",
            "Aucune des réponses n'est légale"
        ],
        correctIndex: 1,
        explanation: "Seul le kit mains-libres intégré au véhicule est toléré. Tenir le téléphone en main est interdit et passible de 135€ d'amende et 3 points.",
        difficulty: 'moyen'
    },
    {
        id: 'scenario_stat_1',
        category: 'signalisation',
        scenario: "Une ligne jaune continue est peinte sur le bord du trottoir.",
        question: "Que signifie-t-elle ?",
        options: [
            "Stationnement payant",
            "Stationnement interdit",
            "Arrêt interdit",
            "Réservé aux livraisons"
        ],
        correctIndex: 2,
        explanation: "La ligne jaune continue sur le trottoir signifie ARRÊT INTERDIT (et donc stationnement interdit aussi). La ligne discontinue signifie stationnement interdit seulement.",
        difficulty: 'moyen'
    },
    {
        id: 'scenario_eco_1',
        category: 'circulation',
        scenario: "Vous voulez adopter une conduite éco-responsable.",
        question: "Quelle pratique est la plus efficace ?",
        options: [
            "Accélérer fort puis lever le pied",
            "Anticiper et maintenir une vitesse stable",
            "Rouler au point mort le plus possible",
            "Couper le moteur dans les descentes"
        ],
        correctIndex: 1,
        explanation: "L'éco-conduite consiste à anticiper pour éviter les freinages et accélérations inutiles. Maintenir une vitesse stable réduit la consommation de 15 à 25%.",
        difficulty: 'moyen'
    },
];

// Get questions by category
export const getQuestionsByCategory = (category: QuizCategory): ScenarioQuestion[] => {
    return SCENARIO_QUESTIONS.filter(q => q.category === category);
};

// Get random questions for exam mode
export const getExamQuestions = (count: number = 40): ScenarioQuestion[] => {
    const shuffled = [...SCENARIO_QUESTIONS].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, Math.min(count, shuffled.length));
};

// Get questions by difficulty
export const getQuestionsByDifficulty = (difficulty: 'facile' | 'moyen' | 'difficile'): ScenarioQuestion[] => {
    return SCENARIO_QUESTIONS.filter(q => q.difficulty === difficulty);
};
