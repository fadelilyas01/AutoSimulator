import { QuizQuestion } from '../types';

export const QUIZ_DATA: QuizQuestion[] = [
  {
    id: 1,
    type: 'stop',
    question: "Que devez-vous faire en présence de ce panneau ?",
    options: [
      "Ralentir et passer si personne n'arrive",
      "Marquer l'arrêt absolu, même si la voie est libre",
      "Passer sans s'arrêter",
      "Klaxonner et passer"
    ],
    correctIndex: 1,
    explanation: "Le panneau STOP (octogone rouge) impose l'arrêt ABSOLU du véhicule à la ligne d'effet. Vous devez vérifier à gauche et à droite avant de repartir."
  },
  {
    id: 2,
    type: 'no_entry',
    question: "Quelle est la signification de ce panneau ?",
    options: [
      "Stationnement interdit",
      "Arrêt interdit",
      "Sens interdit",
      "Fin de limitation de vitesse"
    ],
    correctIndex: 2,
    explanation: "Le cercle rouge à fond rouge avec une barre blanche horizontale indique un SENS INTERDIT. Aucun véhicule ne peut entrer dans cette rue par ce côté, c'est extrêmement dangereux."
  },
  {
    id: 3,
    type: 'speed_50',
    question: "Que signifie ce panneau cerclé de rouge ?",
    options: [
      "Vitesse minimale obligatoire de 50 km/h",
      "Vitesse conseillée de 50 km/h",
      "Interdiction de dépasser 50 km/h",
      "Distance de sécurité de 50 mètres"
    ],
    correctIndex: 2,
    explanation: "C'est un panneau d'interdiction (cercle rouge). Il indique la vitesse MAXIMALE autorisée. En agglomération, sauf indication contraire, la vitesse est limitée à 50 km/h."
  },
  {
    id: 4,
    type: 'yield',
    question: "Comment aborder une intersection avec ce panneau ?",
    options: [
      "Je suis prioritaire",
      "Je dois céder le passage à droite et à gauche",
      "Je dois m'arrêter obligatoirement",
      "Je passe rapidement"
    ],
    correctIndex: 1,
    explanation: "C'est un 'Cédez le passage'. Contrairement au STOP, l'arrêt n'est pas obligatoire si la voie est libre, mais vous devez laisser la priorité à tous les véhicules sur la voie transversale."
  },
  {
    id: 5,
    type: 'danger_school',
    question: "Que signale ce panneau triangulaire ?",
    options: [
      "Passage piéton obligatoire",
      "Endroit fréquenté par des enfants (école)",
      "Interdiction de courir",
      "Zone de rencontre"
    ],
    correctIndex: 1,
    explanation: "Les panneaux triangulaires bordés de rouge signalent un DANGER. Celui-ci prévient de la proximité d'une école ou d'une aire de jeux. La vigilance doit être maximale car les enfants peuvent être imprévisibles."
  },
  {
    id: 6,
    type: 'no_overtaking',
    question: "Quelle manœuvre est interdite par ce panneau ?",
    options: [
      "Tourner à gauche",
      "Dépasser tous les véhicules à moteur (sauf 2 roues)",
      "Stationner sur la chaussée",
      "Rouler à deux de front"
    ],
    correctIndex: 1,
    explanation: "Ce panneau interdit le dépassement de tous les véhicules à moteur autres que les deux-roues sans side-car. Vous devez rester dans votre file derrière les autres véhicules."
  },
  {
    id: 7,
    type: 'danger_pedestrian',
    question: "À l'approche de ce panneau, que devez-vous faire ?",
    options: [
      "Accélérer pour passer avant les piétons",
      "Klaxonner pour avertir",
      "Ralentir et être prêt à s'arrêter",
      "Rien, les piétons n'ont pas la priorité"
    ],
    correctIndex: 2,
    explanation: "Ce panneau signale un danger : un passage pour piétons est proche. Vous devez ralentir et être prêt à vous arrêter si un piéton s'engage ou manifeste l'intention de traverser."
  },
  {
    id: 8,
    type: 'danger_general',
    question: "Que signifie ce point d'exclamation ?",
    options: [
      "Arrêt obligatoire",
      "Danger indéterminé / Autres dangers",
      "Idée géniale en approche",
      "Route prioritaire"
    ],
    correctIndex: 1,
    explanation: "C'est un panneau de danger 'Autres dangers'. Il signale un danger pour lequel il n'existe pas de panneau spécifique. Redoublez de vigilance et ralentissez."
  },
  {
    id: 9,
    type: 'priority_right',
    question: "À la prochaine intersection...",
    options: [
      "J'ai la priorité",
      "Je dois céder le passage à gauche",
      "Je dois céder le passage aux véhicules venant de droite",
      "Personne n'a la priorité"
    ],
    correctIndex: 2,
    explanation: "Ce panneau 'Croix de Saint-André' indique une intersection où la règle de la Priorité à Droite s'applique. Vous devez laisser passer les véhicules venant de votre droite."
  },
  {
    id: 10,
    type: 'end_no_overtaking',
    question: "Que m'autorise ce panneau ?",
    options: [
      "À dépasser à nouveau si les conditions le permettent",
      "À rouler à contresens",
      "À stationner n'importe où",
      "À klaxonner"
    ],
    correctIndex: 0,
    explanation: "C'est une fin d'interdiction de dépasser. La signalisation précédente qui interdisait le dépassement prend fin à hauteur du panneau."
  },
  {
    id: 11,
    type: 'traffic_light',
    question: "Le feu est à l'orange. Que devez-vous faire ?",
    options: [
      "Accélérer pour passer avant le rouge",
      "M'arrêter, sauf si je ne peux plus le faire en sécurité",
      "Passer, car l'orange signifie 'Attention' mais pas 'Arrêt'",
      "Klaxonner"
    ],
    correctIndex: 1,
    explanation: "Au feu orange, l'arrêt est obligatoire. Toutefois, si vous êtes trop près pour vous arrêter en sécurité (risque de collision arrière), vous pouvez dégager l'intersection avec prudence."
  },
  {
    id: 12,
    type: 'roundabout',
    question: "En abordant ce panneau (Rond-point), qui a la priorité ?",
    options: [
      "Moi, car j'arrive de droite",
      "Les véhicules circulant déjà sur l'anneau",
      "Personne, c'est la règle de la courtoisie",
      "Les plus gros véhicules"
    ],
    correctIndex: 1,
    explanation: "Ce panneau indique un carrefour à sens giratoire. Vous devez céder le passage aux véhicules qui circulent déjà sur l'anneau (venant de gauche)."
  },
  {
    id: 13,
    type: 'one_way',
    question: "Ce panneau carré bleu indique :",
    options: [
      "Une obligation d'aller tout droit",
      "Une route à accès réglementé",
      "Une circulation en sens unique",
      "Une zone de rencontre"
    ],
    correctIndex: 2,
    explanation: "Le panneau carré bleu bordé de blanc avec une flèche indique que la circulation se fait en sens unique. Il est interdit de faire demi-tour."
  },
  {
    id: 14,
    type: 'turn_left_mandatory',
    question: "Que m'oblige à faire ce panneau bleu rond ?",
    options: [
      "Tourner à gauche obligatoirement",
      "Regarder à gauche",
      "Je peux aller tout droit ou à gauche",
      "C'est un panneau de danger"
    ],
    correctIndex: 0,
    explanation: "Les panneaux ronds à fond bleu sont des panneaux d'OBLIGATION. La flèche vers la gauche signifie que vous êtes obligé de tourner à gauche à la prochaine intersection."
  }
];