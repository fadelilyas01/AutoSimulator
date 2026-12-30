import { useRef, useCallback } from 'react';
import { LANE_WIDTH, DEFAULT_SPEED_LIMIT, ROAD_WIDTH, CAR_WIDTH, CAR_HEIGHT } from '../constants';
import {
  GameEvent,
  RoadSign,
  RoadSignType,
  TrafficCar,
  TrafficLight,
  Pedestrian,
  PedestrianCrossing,
  WeatherCondition,
} from '../types';

const ROAD_SIGN_TYPES: RoadSignType[] = [
  'stop',
  'speed_30',
  'speed_50',
  'speed_70',
  'speed_90',
  'speed_110',
  'yield',
  'danger_school',
  'no_entry',
  'no_overtaking',
  'danger_pedestrian',
  'danger_general',
  'priority_right',
  'end_no_overtaking',
];

const SIGN_QUIZ_TYPES = new Set<RoadSignType>([
  'stop',
  'speed_50',
  'yield',
  'no_entry',
  'danger_school',
  'no_overtaking',
  'danger_pedestrian',
  'danger_general',
  'priority_right',
  'end_no_overtaking',
]);

export const useTrafficSystem = (onEvent: (event: GameEvent, context: string) => void) => {
  const traffic = useRef<TrafficCar[]>([]);
  const trafficLights = useRef<TrafficLight[]>([]);
  const roadSigns = useRef<RoadSign[]>([]);
  const pedestrians = useRef<Pedestrian[]>([]);
  const crossings = useRef<PedestrianCrossing[]>([]);
  const currentSpeedLimit = useRef<number>(DEFAULT_SPEED_LIMIT);

  const nextId = useRef(1);
  const trafficSpawnTimerMs = useRef(0);
  const oncomingSpawnTimerMs = useRef(0);
  const speedingCooldownMs = useRef(0);
  const crashCooldownMs = useRef(0);

  const resetTraffic = useCallback(() => {
    traffic.current = [];
    trafficLights.current = [];
    roadSigns.current = [];
    pedestrians.current = [];
    crossings.current = [];
    currentSpeedLimit.current = DEFAULT_SPEED_LIMIT;
    trafficSpawnTimerMs.current = 0;
    oncomingSpawnTimerMs.current = 0;
    speedingCooldownMs.current = 0;
    crashCooldownMs.current = 0;
  }, []);

  const spawnTraffic = useCallback((weatherCondition: WeatherCondition, deltaTimeMs: number) => {
    trafficSpawnTimerMs.current += deltaTimeMs;
    if (trafficSpawnTimerMs.current < 2200) return;
    trafficSpawnTimerMs.current = 0;

    const lane = Math.floor(Math.random() * 2); // 0 (center) or 1 (right)
    const tooClose = traffic.current.some(
      (t) => t.direction === 'same' && t.lane === lane && t.y < -350
    );
    if (tooClose) return;

    let baseSpeed = 45 + Math.random() * 25;
    if (weatherCondition === 'rainy') baseSpeed *= 0.8;
    if (weatherCondition === 'foggy') baseSpeed *= 0.7;

    traffic.current.push({
      id: nextId.current++,
      x: lane * LANE_WIDTH,
      y: -750,
      lane,
      targetLane: lane,
      speed: baseSpeed,
      color: ['#C2410C', '#0F766E', '#B45309', '#4338CA', '#9D174D'][
        Math.floor(Math.random() * 5)
      ],
      type: Math.random() > 0.8 ? 'truck' : 'sedan',
      indicators: 'off',
      laneChangeDelay: 0,
      laneChangeProgress: 0,
      direction: 'same',
    });
  }, []);

  const spawnOncomingTraffic = useCallback(
    (weatherCondition: WeatherCondition, deltaTimeMs: number) => {
      oncomingSpawnTimerMs.current += deltaTimeMs;
      if (oncomingSpawnTimerMs.current < 1900) return;
      oncomingSpawnTimerMs.current = 0;

      const lane = -1;
      const tooClose = traffic.current.some(
        (t) => t.direction === 'opposite' && t.y < -200
      );
      if (tooClose) return;

      let baseSpeed = 55 + Math.random() * 30;
      if (weatherCondition === 'rainy') baseSpeed *= 0.85;
      if (weatherCondition === 'foggy') baseSpeed *= 0.75;

      traffic.current.push({
        id: nextId.current++,
        x: lane * LANE_WIDTH,
        y: -850,
        lane,
        targetLane: lane,
        speed: baseSpeed,
        color: ['#1D4ED8', '#6D28D9', '#0E7490', '#4D7C0F', '#B91C1C'][
          Math.floor(Math.random() * 5)
        ],
        type: Math.random() > 0.75 ? 'truck' : 'sedan',
        indicators: 'off',
        laneChangeDelay: 0,
        laneChangeProgress: 0,
        direction: 'opposite',
      });
    },
    []
  );

  const spawnTrafficLight = useCallback(() => {
    if (trafficLights.current.length > 0) return;
    const lightId = nextId.current++;
    trafficLights.current.push({
      id: lightId,
      y: -1800,
      state: 'green',
      timer: 0,
      hasPassed: false,
    });
    crossings.current.push({
      id: nextId.current++,
      y: -1765,
      linkedLightId: lightId,
      hasPassed: false,
    });
  }, []);

  const spawnRoadSign = useCallback(() => {
    if (roadSigns.current.length > 0) return;
    const type = ROAD_SIGN_TYPES[Math.floor(Math.random() * ROAD_SIGN_TYPES.length)];
    roadSigns.current.push({
      id: nextId.current++,
      type,
      y: -1300,
      hasPassed: false,
    });
  }, []);

  const updateTrafficLogic = useCallback(
    (
      deltaTimeMs: number,
      playerSpeed: number,
      playerX: number,
      playerYScreen: number
    ): { collided: boolean } => {
      const clampedMs = Math.min(deltaTimeMs, 50);
      const dtSec = clampedMs / 1000;
      const moveY = playerSpeed * 9 * dtSec;
      let collided = false;

      if (speedingCooldownMs.current > 0) speedingCooldownMs.current -= clampedMs;
      if (crashCooldownMs.current > 0) crashCooldownMs.current -= clampedMs;

      // Speeding check
      if (playerSpeed > currentSpeedLimit.current + 6 && speedingCooldownMs.current <= 0) {
        speedingCooldownMs.current = 6000;
        onEvent(
          GameEvent.SPEEDING,
          `Vitesse de ${Math.round(playerSpeed)} km/h dans une zone limitée à ${currentSpeedLimit.current} km/h.`
        );
      }

      // 1. Traffic lights (time-based transitions)
      trafficLights.current.forEach((light) => {
        light.y += moveY;
        light.timer += clampedMs;

        if (light.state === 'green' && light.timer > 5000) {
          light.state = 'yellow';
          light.timer = 0;
        } else if (light.state === 'yellow' && light.timer > 1500) {
          light.state = 'red';
          light.timer = 0;
          const linkedCrossing = crossings.current.find((c) => c.linkedLightId === light.id);
          if (
            linkedCrossing &&
            pedestrians.current.filter((p) => p.crossingId === linkedCrossing.id).length < 3
          ) {
            const numPeds = 1 + Math.floor(Math.random() * 2);
            for (let i = 0; i < numPeds; i++) {
              const fromLeft = Math.random() > 0.5;
              pedestrians.current.push({
                id: nextId.current++,
                x: fromLeft ? -ROAD_WIDTH / 2 - 28 : ROAD_WIDTH / 2 + 28,
                y: linkedCrossing.y,
                targetX: fromLeft ? ROAD_WIDTH / 2 + 28 : -ROAD_WIDTH / 2 - 28,
                speed: 75 + Math.random() * 35, // px/sec
                state: 'waiting',
                crossingId: linkedCrossing.id,
              });
            }
          }
        } else if (light.state === 'red' && light.timer > 6000) {
          light.state = 'green';
          light.timer = 0;
        }

        if (!light.hasPassed && light.y > playerYScreen - 20) {
          light.hasPassed = true;
          if (light.state === 'red' && playerSpeed > 5) {
            onEvent(GameEvent.STOP_SIGN_IGNORED, 'Franchissement de feu rouge.');
          }
        }
      });
      trafficLights.current = trafficLights.current.filter((l) => l.y < 1400);

      // 2. Pedestrian crossings
      crossings.current.forEach((crossing) => {
        crossing.y += moveY;
      });
      crossings.current = crossings.current.filter((c) => c.y < 1400);

      // 3. Pedestrians
      pedestrians.current.forEach((ped) => {
        ped.y += moveY;

        const linkedLight = trafficLights.current.find((l) => {
          const crossing = crossings.current.find((c) => c.id === ped.crossingId);
          return crossing && crossing.linkedLightId === l.id;
        });

        if (ped.state === 'waiting' && linkedLight && linkedLight.state === 'red') {
          ped.state = 'crossing';
        }

        if (ped.state === 'crossing') {
          const dir = ped.targetX > ped.x ? 1 : -1;
          ped.x += dir * ped.speed * dtSec;
          if (Math.abs(ped.x - ped.targetX) < 6) {
            ped.state = 'done';
          }
        }

        if (ped.state === 'crossing') {
          const overlapX = Math.abs(ped.x - playerX) < (CAR_WIDTH + 20) / 2;
          const overlapY = Math.abs(ped.y - playerYScreen) < (CAR_HEIGHT + 26) / 2;
          if (overlapX && overlapY) {
            collided = true;
            onEvent(GameEvent.PEDESTRIAN_HIT, 'Collision avec un piéton sur passage protégé.');
            ped.state = 'done';
          }
        }
      });
      pedestrians.current = pedestrians.current.filter((p) => p.y < 1400 && p.state !== 'done');

      // 4. Road signs
      roadSigns.current.forEach((sign) => {
        sign.y += moveY;

        // Check right shoulder collision with sign pole
        const signX = ROAD_WIDTH / 2 + 28;
        const hitSign =
          !sign.hasPassed &&
          Math.abs(playerX - signX) < CAR_WIDTH / 2 + 12 &&
          Math.abs(sign.y - playerYScreen) < CAR_HEIGHT / 2 + 12;

        if (hitSign) {
          sign.hasPassed = true;
          collided = true;
          const quizSign = SIGN_QUIZ_TYPES.has(sign.type) ? sign.type : 'speed_50';
          onEvent(GameEvent.SIGN_COLLISION, quizSign);
          return;
        }

        if (!sign.hasPassed && sign.y > playerYScreen) {
          sign.hasPassed = true;
          let msg = '';
          switch (sign.type) {
            case 'stop':
              msg = 'Panneau STOP.';
              break;
            case 'speed_30':
              currentSpeedLimit.current = 30;
              msg = 'Limitation 30 km/h.';
              break;
            case 'speed_50':
              currentSpeedLimit.current = 50;
              msg = 'Limitation 50 km/h.';
              break;
            case 'speed_70':
              currentSpeedLimit.current = 70;
              msg = 'Limitation 70 km/h.';
              break;
            case 'speed_90':
              currentSpeedLimit.current = 90;
              msg = 'Limitation 90 km/h.';
              break;
            case 'speed_110':
              currentSpeedLimit.current = 110;
              msg = 'Limitation 110 km/h.';
              break;
            case 'yield':
              msg = 'Panneau Cédez le Passage.';
              break;
            case 'danger_school':
              msg = 'Panneau Attention École.';
              break;
            case 'no_entry':
              msg = 'Panneau Sens Interdit.';
              break;
            case 'no_overtaking':
              msg = 'Panneau Interdiction de Doubler.';
              break;
            case 'danger_pedestrian':
              msg = 'Panneau Danger Piétons.';
              break;
            case 'danger_general':
              msg = 'Panneau Danger.';
              break;
            case 'priority_right':
              msg = 'Panneau Priorité à Droite.';
              break;
            case 'end_no_overtaking':
              msg = "Fin d'Interdiction de Doubler.";
              break;
          }
          onEvent(GameEvent.SIGN_PASSED, msg);
        }
      });
      roadSigns.current = roadSigns.current.filter((s) => s.y < 1400);

      // 5. Traffic cars movement & collision detection
      traffic.current.forEach((car) => {
        if (car.direction === 'same') {
          const speedDiff = playerSpeed - car.speed;
          car.y += speedDiff * 9 * dtSec;

          let distanceToAhead = Infinity;
          traffic.current.forEach((other) => {
            if (
              car.id !== other.id &&
              other.direction === 'same' &&
              other.lane === car.targetLane &&
              other.y < car.y
            ) {
              const dist = car.y - other.y;
              if (dist > 0 && dist < distanceToAhead) distanceToAhead = dist;
            }
          });

          trafficLights.current.forEach((light) => {
            if (light.y < car.y && (light.state === 'red' || light.state === 'yellow')) {
              const dist = car.y - light.y;
              if (dist < 380 && dist > 0) {
                distanceToAhead = Math.min(distanceToAhead, dist - 50);
              }
            }
          });

          if (distanceToAhead < 140) {
            car.speed = Math.max(0, car.speed - 45 * dtSec);
          } else if (car.speed < 75) {
            car.speed += 12 * dtSec;
          }
        } else {
          // Oncoming traffic travels downward towards the player
          car.y += (car.speed + playerSpeed) * 6.5 * dtSec;
        }

        // Player-to-traffic AABB collision
        const hitX = Math.abs(car.x - playerX) < CAR_WIDTH - 6;
        const hitY = Math.abs(car.y - playerYScreen) < CAR_HEIGHT - 8;
        if (hitX && hitY && !car.hasCollided && crashCooldownMs.current <= 0) {
          car.hasCollided = true;
          crashCooldownMs.current = 2000;
          collided = true;
          onEvent(
            GameEvent.CRASH,
            car.direction === 'opposite'
              ? 'Collision frontale avec un véhicule arrivant en sens inverse.'
              : 'Collision avec un véhicule sur la chaussée.'
          );
        }
      });

      traffic.current = traffic.current.filter((c) => c.y < 1400 && c.y > -1200);

      return { collided };
    },
    [onEvent]
  );

  return {
    traffic,
    trafficLights,
    roadSigns,
    pedestrians,
    crossings,
    currentSpeedLimit,
    resetTraffic,
    spawnTraffic,
    spawnOncomingTraffic,
    spawnTrafficLight,
    spawnRoadSign,
    updateTrafficLogic,
  };
};
