export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAME_OVER = 'GAME_OVER',
  QUIZ = 'QUIZ',
}

export type Jurisdiction = 'qc' | 'on' | 'fr';
export type Language = 'fr' | 'en';
export type Personality = 'strict' | 'zen' | 'technical';
export type WeatherCondition = 'sunny' | 'rainy' | 'foggy' | 'snowy';
export type Gear = 'P' | 'R' | 'N' | 'D';
export type IndicatorState = 'left' | 'right' | 'off';

export interface ExamSectionSpec {
  id: string;
  label: string;
  passThresholdPct: number;
  targetCount: number;
}

export interface JurisdictionConfig {
  id: Jurisdiction;
  name: string;
  shortName: string;
  authority: string;
  subtitle: string;
  pointsMode: 'demerit' | 'license';
  maxPoints: number;
  pointsLabel: string;
  examTitle: string;
  examDurationSeconds: number;
  examSummary: string;
  sections: ExamSectionSpec[];
}

export enum GameEvent {
  START = 'START',
  CRASH = 'CRASH',
  SPEEDING = 'SPEEDING',
  STOP_SIGN_IGNORED = 'STOP_SIGN_IGNORED',
  GOOD_STOP = 'GOOD_STOP',
  IDLE_TOO_LONG = 'IDLE_TOO_LONG',
  LANE_CHANGE_NO_SIGNAL = 'LANE_CHANGE_NO_SIGNAL',
  SIGN_PASSED = 'SIGN_PASSED',
  SIGN_COLLISION = 'SIGN_COLLISION',
  HORN_USED = 'HORN_USED',
  PEDESTRIAN_HIT = 'PEDESTRIAN_HIT',
}

export interface CarStats {
  speed: number;
  distance: number;
  fuel: number;
  gear: Gear;
  indicators: IndicatorState;
  speedLimit: number;
  weather: WeatherCondition;
}

export interface InstructorMessage {
  id: string;
  text: string;
  type: 'info' | 'warning' | 'error' | 'success';
}

export interface SceneryItem {
  id: number;
  x: number;
  y: number;
  type: 'tree' | 'bush';
}

export type RoadSignType =
  | 'stop'
  | 'speed_30'
  | 'speed_50'
  | 'speed_70'
  | 'speed_90'
  | 'speed_110'
  | 'yield'
  | 'danger_school'
  | 'no_entry'
  | 'no_overtaking'
  | 'danger_pedestrian'
  | 'danger_general'
  | 'priority_right'
  | 'end_no_overtaking';

export type QuizSignType =
  | RoadSignType
  | 'traffic_light'
  | 'roundabout'
  | 'one_way'
  | 'turn_left_mandatory'
  | 'qc_arret'
  | 'qc_max_50'
  | 'qc_no_right_on_red'
  | 'qc_school_zone'
  | 'qc_slippery'
  | 'qc_deer'
  | 'qc_corridor'
  | 'qc_flashing_green'
  | 'qc_construction'
  | 'on_stop'
  | 'on_yield'
  | 'on_no_u_turn'
  | 'on_railway'
  | 'on_school_bus'
  | 'on_streetcar'
  | 'on_max_80'
  | 'on_merge'
  | 'on_hov';

export type RoadSceneType =
  | 'four_way_stop'
  | 'roundabout_2lane'
  | 'school_bus_undivided'
  | 'school_bus_divided'
  | 'emergency_corridor'
  | 'truck_blind_spot'
  | 'mirror_cyclist'
  | 'highway_merge'
  | 'streetcar_stop'
  | 'uncontrolled_crosswalk'
  | 'broken_traffic_light'
  | 'winter_skid';

export interface QuizQuestion {
  id: number;
  type: QuizSignType;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface OfficialQuestion {
  id: string;
  jurisdiction: Jurisdiction;
  section: string;
  category: string;
  signType?: QuizSignType;
  subPlate?: string;
  sceneType?: RoadSceneType;
  realLifeTag?: string;
  isEliminatory?: boolean;
  scenario?: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  reference?: string;
  timeLimit?: number;
  difficulty: 'facile' | 'moyen' | 'difficile';
}

export interface RoadSign {
  id: number;
  type: RoadSignType;
  y: number;
  hasPassed: boolean;
  stoppedProperly?: boolean;
}

export interface RoadHazard {
  id: number;
  kind: 'school_bus' | 'emergency_corridor';
  x: number;
  y: number;
  active: boolean;
  timerMs: number;
  resolved: boolean;
}

export interface TrafficLight {
  id: number;
  y: number;
  state: 'green' | 'yellow' | 'red';
  timer: number;
  hasPassed: boolean;
}

export interface TrafficCar {
  id: number;
  x: number;
  y: number;
  lane: number;
  targetLane: number;
  speed: number;
  color: string;
  type: 'sedan' | 'truck';
  indicators: IndicatorState;
  laneChangeDelay: number;
  laneChangeProgress: number;
  direction: 'same' | 'opposite';
  hasCollided?: boolean;
}

export interface Pedestrian {
  id: number;
  x: number;
  y: number;
  targetX: number;
  speed: number;
  state: 'waiting' | 'crossing' | 'done';
  crossingId: number;
}

export interface PedestrianCrossing {
  id: number;
  y: number;
  linkedLightId: number | null;
  hasPassed: boolean;
}

export type QuizMode = 'libre' | 'thematique' | 'examen' | 'scenario' | 'revisions' | 'pratique';

export interface ExamRecord {
  date: string;
  jurisdiction: Jurisdiction;
  passed: boolean;
  score: number;
  total: number;
}

export interface RouteCompletion {
  bestPct: number;
  completedAt: string;
}

export interface UserProgress {
  totalQuestionsAnswered: number;
  correctAnswers: number;
  categoryStats: Record<string, { answered: number; correct: number }>;
  weakQuestions: string[];
  examAttempts: number;
  examPassed: boolean;
  practicalExamPassed: boolean;
  completedRoutes: Record<string, RouteCompletion>;
  examHistory: ExamRecord[];
  lastSessionDate: string;
}

export const DEFAULT_PROGRESS: UserProgress = {
  totalQuestionsAnswered: 0,
  correctAnswers: 0,
  categoryStats: {},
  weakQuestions: [],
  examAttempts: 0,
  examPassed: false,
  practicalExamPassed: false,
  completedRoutes: {},
  examHistory: [],
  lastSessionDate: '',
};
