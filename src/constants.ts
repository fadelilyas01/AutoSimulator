import { CarStats } from './types';

export const MAX_SPEED = 120;
export const ACCELERATION = 30; // km/h per second
export const BRAKING = 75; // km/h per second
export const FRICTION = 8; // km/h per second
export const TURN_SPEED = 240; // px per second
export const LANE_WIDTH = 100;
export const ROAD_WIDTH = 300;
export const CAR_WIDTH = 40;
export const CAR_HEIGHT = 70;
export const DEFAULT_SPEED_LIMIT = 50;

export const INITIAL_STATS: CarStats = {
  speed: 0,
  distance: 0,
  fuel: 100,
  gear: 'P',
  indicators: 'off',
  speedLimit: DEFAULT_SPEED_LIMIT,
  weather: 'sunny',
};
