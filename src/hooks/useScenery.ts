import { useRef, useCallback } from 'react';
import { SceneryItem } from '../types';
import { ROAD_WIDTH } from '../constants';

export const useScenery = () => {
  const scenery = useRef<SceneryItem[]>([]);
  const nextId = useRef(0);
  const spawnTimer = useRef(0);

  const resetScenery = useCallback(() => {
    scenery.current = [];
    spawnTimer.current = 0;
  }, []);

  const updateScenery = useCallback((deltaTimeMs: number, speed: number) => {
    const clampedMs = Math.min(deltaTimeMs, 50);
    const dtSec = clampedMs / 1000;
    const moveDistance = speed * 9 * dtSec;

    scenery.current.forEach((item) => {
      item.y += moveDistance;
    });

    scenery.current = scenery.current.filter((item) => item.y < 1200);

    spawnTimer.current += clampedMs;
    const spawnRate = speed > 10 ? Math.max(180, 14000 / speed) : 700;

    if (spawnTimer.current > spawnRate) {
      spawnTimer.current = 0;
      const side = Math.random() > 0.5 ? 1 : -1;
      const xOffset = ROAD_WIDTH / 2 + 55 + Math.random() * 220;

      scenery.current.push({
        id: nextId.current++,
        x: side * xOffset,
        y: -100,
        type: Math.random() > 0.65 ? 'bush' : 'tree',
      });
    }
  }, []);

  return { scenery, updateScenery, resetScenery };
};
