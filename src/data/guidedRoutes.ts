import { Jurisdiction, QuizSignType, WeatherCondition } from '../types';

export type RoadFeature3D =
  | 'school_zone'
  | 'school_bus'
  | 'crosswalk'
  | 'cyclist_turn'
  | 'roundabout'
  | 'four_way_stop'
  | 'dark_traffic_light'
  | 'left_turn'
  | 'highway_merge'
  | 'emergency_corridor'
  | 'construction'
  | 'winter_ice';

export type DrivingSkill =
  | 'Vitesse & Zones'
  | 'Carrefours & Giratoires'
  | 'Anticipation'
  | 'Partage de la route';

export type ManeuverType = 'slow_down' | 'full_stop' | 'change_lane_left' | 'yield_roundabout' | 'accelerate_merge';

export interface GuidedWaypoint {
  id: string;
  title: string;
  feature: RoadFeature3D;
  skill: DrivingSkill;
  weather: WeatherCondition;
  approachSpeed: number;
  speedLimitBefore: number;
  targetSpeedAfter: number;
  maneuver: ManeuverType;
  mirrorStatus: string;
  mirrorAlert: boolean;
  signType: QuizSignType;
  subPlate?: string;
  context: string;
  question: string;
  options: string[];
  correctIndex: number;
  goodFeedback: string;
  badConsequence: string;
  explanation: string;
  reference: string;
  demeritPenalty: number;
}

export interface GuidedRoute {
  id: string;
  title: string;
  subtitle: string;
  durationLabel: string;
  difficulty: 'Essentiel' | 'Intermédiaire' | 'Avancé';
  waypoints: GuidedWaypoint[];
}

export function getGuidedRoutes(jurisdiction: Jurisdiction): GuidedRoute[] {
  const isQC = jurisdiction === 'qc';
  const isON = jurisdiction === 'on';
  const schoolLimit = isON ? 40 : 30;
  const busDistance = isON ? 'au moins 20 mètres' : 'plus de 5 mètres';
  const stopSignType: QuizSignType = isQC ? 'qc_arret' : isON ? 'on_stop' : 'stop';

  return [
    {
      id: 'city_school',
      title: 'Trajet 1 · Ville & Zones Scolaires',
      subtitle: 'Vitesse en zone scolaire, autobus scolaire, passage piéton et cycliste en angle mort.',
      durationLabel: '~4 min · 4 situations',
      difficulty: 'Essentiel',
      waypoints: [
        {
          id: 'w_school_zone',
          title: 'Entrée en zone scolaire',
          feature: 'school_zone',
          skill: 'Vitesse & Zones',
          weather: 'sunny',
          approachSpeed: 50,
          speedLimitBefore: 50,
          targetSpeedAfter: schoolLimit,
          maneuver: 'slow_down',
          mirrorStatus: 'Voiture à distance normale derrière',
          mirrorAlert: false,
          signType: 'qc_school_zone',
          subPlate: `MAX ${schoolLimit} · LUN–VEN`,
          context: `Vous roulez à 50 km/h en milieu urbain. Un panneau pentagonal jaune-vert annonce une zone scolaire active avec des enfants près du trottoir.`,
          question: `Quelle vitesse et quel comportement devez-vous adopter immédiatement ?`,
          options: [
            `Maintenir 50 km/h tant qu'aucun enfant n'est sur la chaussée`,
            `Ralentir dès le panneau à ${schoolLimit} km/h maximum et balayer visuellement les trottoirs`,
            `Ralentir seulement 50 mètres après le panneau`,
            `Klaxonner pour avertir les enfants de votre arrivée`,
          ],
          correctIndex: 1,
          goodFeedback: `Vitesse ramenée à ${schoolLimit} km/h en douceur. Votre distance d'arrêt est réduite de moitié.`,
          badConsequence: `À 50 km/h au lieu de ${schoolLimit} km/h, votre distance d'arrêt double et l'amende est majorée en zone scolaire.`,
          explanation: `Dans une zone scolaire, la limite réduite (${schoolLimit} km/h) s'applique dès le panneau. Les enfants sont imprévisibles : adaptez votre allure avant d'entrer dans la zone.`,
          reference: isQC ? 'CSR, art. 329 (Zone scolaire)' : isON ? 'MTO — Community Safety / School Zone' : 'Code de la route — Zone 30',
          demeritPenalty: 2,
        },
        {
          id: 'w_school_bus',
          title: 'Autobus scolaire à l’arrêt',
          feature: 'school_bus',
          skill: 'Partage de la route',
          weather: 'sunny',
          approachSpeed: 40,
          speedLimitBefore: 50,
          targetSpeedAfter: 0,
          maneuver: 'full_stop',
          mirrorStatus: 'Trafic fluide derrière — freinage progressif possible',
          mirrorAlert: false,
          signType: 'on_school_bus',
          context: `Devant vous, un autobus scolaire jaune s'immobilise, allume ses feux rouges intermittents et déploie son panneau d'arrêt latéral.`,
          question: `Que devez-vous faire face à cet autobus scolaire ?`,
          options: [
            `Le contourner lentement à 15 km/h par la voie de gauche`,
            `Vous immobiliser complètement à ${busDistance} derrière l'autobus jusqu'à l'extinction des feux rouges`,
            `Ralentir à 20 km/h en klaxonnant`,
            `Passer rapidement avant que les enfants ne descendent`,
          ],
          correctIndex: 1,
          goodFeedback: `Arrêt complet sécuritaire respecté. Vous repartez dès que les feux rouges s'éteignent et que le bras se replie.`,
          badConsequence: `Infraction gravissime : risque majeur pour les écoliers et perte lourde de points d'inaptitude (9 pts QC / 6 pts ON).`,
          explanation: `Lorsque les feux rouges d'un autobus scolaire clignotent, l'arrêt complet est obligatoire à ${busDistance} jusqu'à l'arrêt complet du clignotement.`,
          reference: isQC ? 'CSR, art. 460 (9 points)' : isON ? 'HTA, s. 175 (6 demerit points)' : 'Prudence transport scolaire',
          demeritPenalty: 4,
        },
        {
          id: 'w_crosswalk',
          title: 'Passage pour piétons',
          feature: 'crosswalk',
          skill: 'Partage de la route',
          weather: 'rainy',
          approachSpeed: 45,
          speedLimitBefore: 50,
          targetSpeedAfter: 0,
          maneuver: 'full_stop',
          mirrorStatus: 'Véhicule derrière à 3 secondes',
          mirrorAlert: false,
          signType: 'danger_pedestrian',
          context: `Sous la pluie, vous approchez d'un passage pour piétons. Un piéton s'engage sur le bord de la chaussée pour traverser.`,
          question: `Quelle est votre obligation immédiate ?`,
          options: [
            `Continuer s'il n'est pas encore au milieu de votre voie`,
            `Freiner progressivement sur chaussée mouillée et vous immobiliser complètement pour le laisser traverser`,
            `Faire un appel de phares pour qu'il attende`,
            `Changer de voie pour passer devant lui`,
          ],
          correctIndex: 1,
          goodFeedback: `Freinage anticipé sous la pluie et arrêt complet avant la ligne. Le piéton traverse en sécurité.`,
          badConsequence: `Refus de priorité piéton : danger immédiat d'impact et sanction immédiate à l'examen pratique.`,
          explanation: `Dès qu'un piéton s'engage ou manifeste l'intention de traverser sur un passage protégé, le conducteur doit immobiliser son véhicule.`,
          reference: isQC ? 'CSR, art. 410' : isON ? 'HTA, s. 140 (Crosswalks)' : 'Code de la route, art. R415-11',
          demeritPenalty: 3,
        },
        {
          id: 'w_cyclist_turn',
          title: 'Virage à droite & Angle mort',
          feature: 'cyclist_turn',
          skill: 'Anticipation',
          weather: 'sunny',
          approachSpeed: 35,
          speedLimitBefore: 50,
          targetSpeedAfter: 0,
          maneuver: 'full_stop',
          mirrorStatus: 'ALERTE RÉTRO DROIT : Cycliste en approche rapide !',
          mirrorAlert: true,
          signType: 'qc_no_right_on_red',
          context: `Vous voulez tourner à droite à l'intersection. Votre rétroviseur droit signale un cycliste qui remonte la piste cyclable à votre droite.`,
          question: `Quelle est la manœuvre sécuritaire avant de tourner à droite ?`,
          options: [
            `Tourner rapidement devant le cycliste avant qu'il n'arrive`,
            `Activer votre clignotant droit, vérifier l'angle mort droit et céder le passage au cycliste avant de tourner`,
            `Vous serrer complètement contre le trottoir pour lui bloquer le passage`,
            `Tourner sans clignotant pour ne pas l'inquiéter`,
          ],
          correctIndex: 1,
          goodFeedback: `Clignotant + vérification d'angle mort + priorité au cycliste : manœuvre irréprochable.`,
          badConsequence: `Collision latérale (« right hook ») avec le cycliste dans votre angle mort — faute éliminatoire à l'examen.`,
          explanation: `Avant tout virage à droite, vérifiez systématiquement le rétroviseur droit ET l'angle mort par-dessus l'épaule, et cédez le passage aux cyclistes qui poursuivent tout droit.`,
          reference: isQC ? 'CSR, art. 349 & 372' : isON ? 'MTO — Sharing the Road with Cyclists' : 'Code de la route, art. R415-4',
          demeritPenalty: 3,
        },
      ],
    },
    {
      id: 'intersections_roundabouts',
      title: 'Trajet 2 · Ronds-Points & Carrefours',
      subtitle: 'Carrefour giratoire, 4-arrêts simultanés, feu en panne et virage à gauche face au trafic.',
      durationLabel: '~4 min · 4 situations',
      difficulty: 'Intermédiaire',
      waypoints: [
        {
          id: 'w_roundabout',
          title: 'Entrée dans un rond-point (Carrefour giratoire)',
          feature: 'roundabout',
          skill: 'Carrefours & Giratoires',
          weather: 'sunny',
          approachSpeed: 45,
          speedLimitBefore: 50,
          targetSpeedAfter: 15,
          maneuver: 'yield_roundabout',
          mirrorStatus: 'Voie libre derrière — véhicule bleu déjà sur l’anneau à gauche',
          mirrorAlert: false,
          signType: 'roundabout',
          context: `Vous arrivez à un carrefour giratoire. Un véhicule circule déjà sur l'anneau à votre gauche et s'approche de votre entrée.`,
          question: `Comment devez-vous aborder ce rond-point ?`,
          options: [
            `Accélérer pour entrer avant lui car vous venez de sa droite`,
            `Ralentir, céder le passage au véhicule déjà sur l'anneau (venant de gauche), puis vous insérer en sens antihoraire`,
            `Vous arrêter obligatoirement même si l'anneau est totalement vide`,
            `Tourner par la gauche directement au plus court`,
          ],
          correctIndex: 1,
          goodFeedback: `Cédez-le-passage fluide au véhicule sur l'anneau, insertion douce puis clignotant droit avant de sortir.`,
          badConsequence: `Refus de priorité dans le carrefour giratoire : risque élevé de collision latérale.`,
          explanation: `Dans un carrefour giratoire, les véhicules déjà engagés sur l'anneau ont toujours la priorité. Ralentissez, cédez à gauche, et signalez à droite juste avant votre sortie.`,
          reference: isQC ? 'SAAQ — Carrefours giratoires' : isON ? 'MTO — Roundabouts' : 'Code de la route, art. R415-10',
          demeritPenalty: 3,
        },
        {
          id: 'w_four_way_stop',
          title: 'Carrefour à 4 arrêts simultanés',
          feature: 'four_way_stop',
          skill: 'Carrefours & Giratoires',
          weather: 'sunny',
          approachSpeed: 40,
          speedLimitBefore: 50,
          targetSpeedAfter: 0,
          maneuver: 'full_stop',
          mirrorStatus: 'Voiture arrêtée derrière vous',
          mirrorAlert: false,
          signType: stopSignType,
          subPlate: '4 ARRÊTS / ALL-WAY',
          context: `Vous vous immobilisez à un carrefour à 4 arrêts exactement au même moment qu'une voiture arrivant de votre droite.`,
          question: `Qui a la priorité de passage pour repartir en premier ?`,
          options: [
            `Vous, parce que vous allez tout droit`,
            `Le véhicule situé à votre droite`,
            `Le véhicule le plus imposant`,
            `Celui qui accélère le plus vite`,
          ],
          correctIndex: 1,
          goodFeedback: `Priorité cédée au véhicule de droite, puis démarrage sécuritaire après vérification.`,
          badConsequence: `Non-respect de la règle d'arrivée simultanée à un arrêt toutes directions : risque de collision au centre du carrefour.`,
          explanation: `À un carrefour à arrêts multiples, le premier arrivé passe en premier. En cas d'arrivée simultanée, cédez toujours le passage au véhicule venant de votre droite.`,
          reference: isQC ? 'CSR, art. 369' : isON ? 'MTO — All-Way Stops' : 'Priorité à droite',
          demeritPenalty: 3,
        },
        {
          id: 'w_dark_light',
          title: 'Feux de circulation éteints (Panne)',
          feature: 'dark_traffic_light',
          skill: 'Anticipation',
          weather: 'foggy',
          approachSpeed: 50,
          speedLimitBefore: 50,
          targetSpeedAfter: 0,
          maneuver: 'full_stop',
          mirrorStatus: 'Visibilité réduite (brouillard) — freinez tôt',
          mirrorAlert: true,
          signType: 'traffic_light',
          context: `Dans le brouillard, vous arrivez à un grand carrefour dont tous les feux tricolores sont complètement éteints suite à une panne électrique.`,
          question: `Comment devez-vous franchir cette intersection ?`,
          options: [
            `Passer sans vous arrêter si vous êtes sur le boulevard principal`,
            `Immobiliser complètement le véhicule et traiter l'intersection comme un arrêt obligatoire dans toutes les directions`,
            `Passer à 30 km/h en allumant vos feux de détresse`,
            `Faire demi-tour immédiatement`,
          ],
          correctIndex: 1,
          goodFeedback: `Arrêt complet respecté : l'intersection est franchie selon la règle des 4 arrêts en toute sécurité.`,
          badConsequence: `Franchir un carrefour aux feux éteints sans s'arrêter expose à une collision perpendiculaire sévère.`,
          explanation: `Un feu de circulation éteint ou défectueux équivaut légalement à un arrêt obligatoire dans toutes les directions (All-Way Stop).`,
          reference: isQC ? 'CSR, art. 367' : isON ? 'MTO — Traffic Signals Out' : 'Prudence intersection',
          demeritPenalty: 3,
        },
        {
          id: 'w_left_turn',
          title: 'Virage à gauche face au trafic',
          feature: 'left_turn',
          skill: 'Carrefours & Giratoires',
          weather: 'sunny',
          approachSpeed: 35,
          speedLimitBefore: 50,
          targetSpeedAfter: 0,
          maneuver: 'full_stop',
          mirrorStatus: 'Feu vert fixe — véhicule arrivant en face tout droit',
          mirrorAlert: false,
          signType: 'turn_left_mandatory',
          context: `Au feu vert fixe, vous souhaitez tourner à gauche. Une voiture arrive en sens inverse et continue tout droit dans l'intersection.`,
          question: `Que devez-vous faire avant de tourner à gauche ?`,
          options: [
            `Tourner immédiatement car le feu est vert`,
            `Garder vos roues droites en attendant, céder le passage au véhicule venant en face et aux piétons, puis tourner lorsque la voie est libre`,
            `Braquer vos roues à gauche tout en attendant au milieu de la voie`,
            `Klaxonner pour demander le passage`,
          ],
          correctIndex: 1,
          goodFeedback: `Roues gardées droites en attente (évite d'être projeté dans la voie inverse en cas de choc arrière) et priorité cédée.`,
          badConsequence: `Couper devant un véhicule venant en face est l'une des causes les plus fréquentes de collisions graves aux intersections.`,
          explanation: `En tournant à gauche au feu vert fixe, cédez toujours le passage à la circulation en sens inverse et aux piétons. Gardez les roues droites jusqu'au moment de tourner.`,
          reference: isQC ? 'CSR, art. 350' : isON ? 'HTA, s. 141 (Left Turns)' : 'Code de la route, art. R415-4',
          demeritPenalty: 3,
        },
      ],
    },
    {
      id: 'highway_winter',
      title: 'Trajet 3 · Autoroute, Corridor & Hiver',
      subtitle: 'Insertion autoroute 100 km/h, corridor de sécurité, chantier orange et glace noire.',
      durationLabel: '~4 min · 4 situations',
      difficulty: 'Avancé',
      waypoints: [
        {
          id: 'w_highway_merge',
          title: 'Voie d’accélération autoroutière',
          feature: 'highway_merge',
          skill: 'Vitesse & Zones',
          weather: 'sunny',
          approachSpeed: 65,
          speedLimitBefore: 100,
          targetSpeedAfter: 100,
          maneuver: 'accelerate_merge',
          mirrorStatus: 'Trafic fluide à 100 km/h sur la voie de droite',
          mirrorAlert: false,
          signType: 'on_merge',
          context: `Vous êtes dans la voie d'accélération d'une autoroute où les véhicules circulent à 100 km/h.`,
          question: `Quelle est la bonne méthode pour vous insérer sur l'autoroute ?`,
          options: [
            `Vous arrêter au bout de la bretelle pour attendre un grand espace`,
            `Accélérer pour atteindre la vitesse du trafic (~100 km/h), signaler, vérifier l'angle mort gauche et vous insérer en douceur`,
            `Entrer à 60 km/h en forçant le véhicule derrière à freiner`,
            `Franchir immédiatement la ligne continue dès le début de la bretelle`,
          ],
          correctIndex: 1,
          goodFeedback: `Accélération progressive à 100 km/h, clignotant + angle mort : insertion parfaitement fluide.`,
          badConsequence: `S'arrêter ou entrer trop lentement sur une autoroute crée un différentiel de vitesse très dangereux.`,
          explanation: `La voie d'accélération sert à égaler la vitesse du flux autoroutier afin de s'insérer sans perturber la circulation.`,
          reference: isQC ? 'SAAQ — Conduite sur autoroute' : isON ? 'MTO — Freeway Merging' : 'Insertion autoroute',
          demeritPenalty: 2,
        },
        {
          id: 'w_corridor',
          title: 'Corridor de sécurité (Move Over)',
          feature: 'emergency_corridor',
          skill: 'Anticipation',
          weather: 'rainy',
          approachSpeed: 90,
          speedLimitBefore: 100,
          targetSpeedAfter: 65,
          maneuver: 'change_lane_left',
          mirrorStatus: 'Voie de gauche libre — changement de voie sécuritaire',
          mirrorAlert: false,
          signType: 'qc_corridor',
          subPlate: isON ? 'SLOW DOWN · MOVE OVER' : 'RALENTIR · CHANGER DE VOIE',
          context: `Un véhicule de police est immobilisé sur l'accotement droit avec ses gyrophares rouge et bleu allumés. La voie de gauche est libre.`,
          question: `Que vous impose la loi du corridor de sécurité ?`,
          options: [
            `Rester dans la voie de droite à 90 km/h`,
            `Ralentir, signaler à gauche, vérifier l'angle mort et changer de voie pour laisser une voie tampon libre`,
            `Freiner brusquement et vous arrêter sur la voie de droite`,
            `Accélérer pour dégager la zone plus vite`,
          ],
          correctIndex: 1,
          goodFeedback: `Ralentissement et déport propre sur la voie de gauche : corridor de sécurité parfaitement respecté.`,
          badConsequence: `Mise en danger des intervenants d'urgence : amende lourde et 4 points d'inaptitude (QC) / 3 points (ON).`,
          explanation: `À l'approche d'un véhicule d'urgence ou d'une dépanneuse immobilisé gyrophares allumés, ralentissez et libérez la voie adjacente dès que sécuritaire.`,
          reference: isQC ? 'CSR, art. 406.1 (Corridor)' : isON ? 'HTA, s. 159 (Move Over)' : 'Corridor de sécurité',
          demeritPenalty: 4,
        },
        {
          id: 'w_construction',
          title: 'Zone de travaux routiers',
          feature: 'construction',
          skill: 'Vitesse & Zones',
          weather: 'sunny',
          approachSpeed: 90,
          speedLimitBefore: 100,
          targetSpeedAfter: 60,
          maneuver: 'slow_down',
          mirrorStatus: 'Trafic qui ralentit derrière',
          mirrorAlert: false,
          signType: 'qc_construction',
          subPlate: 'MAX 60 · AMENDES DOUBLÉES',
          context: `Des panneaux orange et des cônes annoncent un chantier actif avec une limite temporaire de 60 km/h.`,
          question: `Comment devez-vous adapter votre conduite à l'entrée du chantier ?`,
          options: [
            `Maintenir 90 km/h tant que vous ne voyez pas d'ouvrier sur la voie`,
            `Réduire votre vitesse à 60 km/h dès le début de la zone et augmenter votre distance de sécurité`,
            `Dépasser les voitures lentes avant le rétrécissement`,
            `Allumer vos feux de détresse en roulant à 80 km/h`,
          ],
          correctIndex: 1,
          goodFeedback: `Décélération fluide à 60 km/h avant le rétrécissement : travailleurs et usagers en sécurité.`,
          badConsequence: `Excès de vitesse en zone de chantier : amendes doublées automatiquement et risque grave pour les travailleurs.`,
          explanation: `Les limites temporaires de chantier ont force de loi. Les amendes sont doublées au Québec et en Ontario dès que des travailleurs sont présents.`,
          reference: isQC ? 'CSR, art. 303.1 & 516.1' : isON ? 'HTA — Construction Zones' : 'Zone de travaux',
          demeritPenalty: 2,
        },
        {
          id: 'w_winter_ice',
          title: 'Tempête de neige & Glace noire',
          feature: 'winter_ice',
          skill: 'Anticipation',
          weather: 'snowy',
          approachSpeed: 80,
          speedLimitBefore: 90,
          targetSpeedAfter: 55,
          maneuver: 'slow_down',
          mirrorStatus: 'CHAUSSEE GLACÉE — Freinage 2× plus long',
          mirrorAlert: true,
          signType: 'qc_slippery',
          context: `La neige tombe fort et la chaussée brille (glace noire). Un véhicule roule devant vous et une courbe approche.`,
          question: `Quelle conduite hivernale sécuritaire devez-vous adopter ?`,
          options: [
            `Maintenir 80 km/h car la limite affichée est de 90 km/h`,
            `Réduire nettement votre vitesse, porter la marge de sécurité à 4–6 secondes et éviter tout freinage ou coup de volant brusque`,
            `Activer le régulateur de vitesse (cruise control) pour garder une allure stable`,
            `Mettre vos feux de route (hautes) pour mieux voir dans la neige`,
          ],
          correctIndex: 1,
          goodFeedback: `Vitesse adaptée aux conditions hivernales et marge de 5 secondes maintenue : adhérence préservée.`,
          badConsequence: `Perte d'adhérence sur glace noire ! Le régulateur de vitesse et les freinages brusques aggravent le dérapage.`,
          explanation: `Les limites de vitesse valent pour des conditions idéales. Sur neige/glace, réduisez votre vitesse, désactivez le régulateur, utilisez les feux de croisement et gardez 4 à 6 secondes de marge.`,
          reference: isQC ? 'SAAQ — Conduite hivernale' : isON ? 'MTO — Winter Driving' : 'Conduite sur neige/verglas',
          demeritPenalty: 2,
        },
      ],
    },
  ];
}
