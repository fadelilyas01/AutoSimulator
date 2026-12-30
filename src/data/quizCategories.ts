// Categories thématiques pour le code de la route
export type QuizCategory = 'signalisation' | 'priorites' | 'circulation' | 'situations' | 'partage';

export interface CategoryInfo {
  id: QuizCategory;
  name: string;
  description: string;
  icon: string; // Lucide icon name
  color: string;
  questionCount: number;
}

export const QUIZ_CATEGORIES: CategoryInfo[] = [
  {
    id: 'signalisation',
    name: 'Signalisation',
    description: 'Panneaux d\'interdiction, obligation, danger et indication',
    icon: 'Octagon',
    color: '#EF4444', // Red
    questionCount: 0, // Will be calculated
  },
  {
    id: 'priorites',
    name: 'Priorités',
    description: 'Intersections, rond-points, priorité à droite',
    icon: 'GitBranch',
    color: '#F59E0B', // Amber
    questionCount: 0,
  },
  {
    id: 'circulation',
    name: 'Circulation',
    description: 'Vitesse, dépassement, distances de sécurité',
    icon: 'Gauge',
    color: '#3B82F6', // Blue
    questionCount: 0,
  },
  {
    id: 'situations',
    name: 'Situations',
    description: 'Météo, nuit, autoroute, urgences',
    icon: 'CloudRain',
    color: '#8B5CF6', // Purple
    questionCount: 0,
  },
  {
    id: 'partage',
    name: 'Partage de la Route',
    description: 'Piétons, cyclistes, zones 30, bus',
    icon: 'Users',
    color: '#10B981', // Green
    questionCount: 0,
  },
];

// Map existing question types to categories
export const TYPE_TO_CATEGORY: Record<string, QuizCategory> = {
  // Signalisation
  'stop': 'signalisation',
  'no_entry': 'signalisation',
  'speed_50': 'signalisation',
  'no_overtaking': 'signalisation',
  'end_no_overtaking': 'signalisation',
  'one_way': 'signalisation',
  'turn_left_mandatory': 'signalisation',
  'danger_general': 'signalisation',
  
  // Priorités
  'yield': 'priorites',
  'priority_right': 'priorites',
  'roundabout': 'priorites',
  'traffic_light': 'priorites',
  
  // Circulation (vitesse, dépassement)
  'speed_30': 'circulation',
  'speed_70': 'circulation',
  'speed_90': 'circulation',
  'speed_110': 'circulation',
  
  // Situations dangereuses
  'danger_school': 'situations',
  
  // Partage de la route
  'danger_pedestrian': 'partage',
};

// Get category for a question
export const getCategoryForType = (type: string): QuizCategory => {
  return TYPE_TO_CATEGORY[type] || 'signalisation';
};
