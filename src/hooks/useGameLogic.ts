import { useState, useCallback, useRef, useEffect } from 'react';
import { GameEvent, Jurisdiction } from '../types';
import { JURISDICTIONS } from '../data/jurisdictions';

const INFRACTION_POINTS: Partial<Record<GameEvent, number>> = {
  [GameEvent.SPEEDING]: 2,
  [GameEvent.STOP_SIGN_IGNORED]: 3,
  [GameEvent.LANE_CHANGE_NO_SIGNAL]: 1,
  [GameEvent.CRASH]: 4,
  [GameEvent.PEDESTRIAN_HIT]: 4,
  [GameEvent.SIGN_COLLISION]: 2,
  [GameEvent.HORN_USED]: 0,
  [GameEvent.IDLE_TOO_LONG]: 1,
};

export interface Mission {
  id: string;
  title: string;
  description: string;
  durationSeconds: number;
  isComplete: boolean;
  progress: number;
}

const MISSIONS: Mission[] = [
  {
    id: 'survival_30',
    title: 'Conduite sans faute',
    description: 'Conduisez 30 secondes sans aucune infraction.',
    durationSeconds: 30,
    isComplete: false,
    progress: 0,
  },
  {
    id: 'maintain_speed',
    title: 'Allure régulière',
    description: 'Maintenez une vitesse entre 40 et 60 km/h pendant 20s.',
    durationSeconds: 20,
    isComplete: false,
    progress: 0,
  },
  {
    id: 'eco_driving',
    title: 'Éco-conduite',
    description: 'Roulez sans dépasser 50 km/h pendant 35s.',
    durationSeconds: 35,
    isComplete: false,
    progress: 0,
  },
];

export const useGameLogic = (jurisdiction: Jurisdiction) => {
  const jConfig = JURISDICTIONS[jurisdiction];
  const initialPoints = jConfig.pointsMode === 'demerit' ? 0 : jConfig.maxPoints;

  const [points, setPoints] = useState(initialPoints);
  const [currentMission, setCurrentMission] = useState<Mission | null>(null);
  const [completedMissions, setCompletedMissions] = useState<string[]>([]);
  const [infractions, setInfractions] = useState<GameEvent[]>([]);
  const [isGameOver, setIsGameOver] = useState(false);
  const [missionSuccess, setMissionSuccess] = useState(false);

  const completedRef = useRef<string[]>([]);
  const currentMissionRef = useRef<Mission | null>(null);
  const completingRef = useRef(false);
  const nextMissionTimeoutRef = useRef<number | null>(null);
  const noInfractionTimerRef = useRef(0);
  const speedCompliantTimerRef = useRef(0);

  const clearPendingTimeout = useCallback(() => {
    if (nextMissionTimeoutRef.current !== null) {
      window.clearTimeout(nextMissionTimeoutRef.current);
      nextMissionTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    setPoints(initialPoints);
  }, [initialPoints]);

  useEffect(() => {
    return () => clearPendingTimeout();
  }, [clearPendingTimeout]);

  const startNextMission = useCallback(() => {
    clearPendingTimeout();
    const available = MISSIONS.filter((m) => !completedRef.current.includes(m.id));
    if (available.length === 0) {
      currentMissionRef.current = null;
      setCurrentMission(null);
      setMissionSuccess(true);
      completingRef.current = false;
      return;
    }
    const next = available[0];
    const missionState: Mission = { ...next, progress: 0, isComplete: false };
    currentMissionRef.current = missionState;
    setCurrentMission(missionState);
    completingRef.current = false;
    noInfractionTimerRef.current = 0;
    speedCompliantTimerRef.current = 0;
  }, [clearPendingTimeout]);

  const handleInfraction = useCallback(
    (event: GameEvent) => {
      const penalty = INFRACTION_POINTS[event] ?? 0;
      if (penalty <= 0) return;

      setInfractions((prev) => [...prev, event]);
      setPoints((prev) => {
        if (jConfig.pointsMode === 'demerit') {
          const next = Math.min(jConfig.maxPoints, prev + penalty);
          if (next >= jConfig.maxPoints) {
            setIsGameOver(true);
          }
          return next;
        }
        const next = Math.max(0, prev - penalty);
        if (next === 0) {
          setIsGameOver(true);
        }
        return next;
      });
      noInfractionTimerRef.current = 0;
    },
    [jConfig.pointsMode, jConfig.maxPoints]
  );

  const updateMission = useCallback(
    (deltaTimeMs: number, currentSpeed: number) => {
      const mission = currentMissionRef.current;
      if (!mission || isGameOver || completingRef.current) return;

      const dtSec = Math.min(deltaTimeMs, 500) / 1000;
      let progressPct = mission.progress;

      if (mission.id === 'survival_30') {
        if (currentSpeed > 5) {
          noInfractionTimerRef.current += dtSec;
        }
        progressPct = (noInfractionTimerRef.current / mission.durationSeconds) * 100;
      } else if (mission.id === 'maintain_speed') {
        if (currentSpeed >= 40 && currentSpeed <= 60) {
          speedCompliantTimerRef.current += dtSec;
        }
        progressPct = (speedCompliantTimerRef.current / mission.durationSeconds) * 100;
      } else if (mission.id === 'eco_driving') {
        if (currentSpeed > 5 && currentSpeed <= 50) {
          speedCompliantTimerRef.current += dtSec;
        }
        progressPct = (speedCompliantTimerRef.current / mission.durationSeconds) * 100;
      }

      const clamped = Math.min(100, progressPct);
      const updated: Mission = { ...mission, progress: clamped };
      currentMissionRef.current = updated;
      setCurrentMission(updated);

      if (clamped >= 100) {
        completingRef.current = true;
        const doneMission: Mission = { ...updated, isComplete: true, progress: 100 };
        currentMissionRef.current = doneMission;
        setCurrentMission(doneMission);

        if (!completedRef.current.includes(mission.id)) {
          completedRef.current = [...completedRef.current, mission.id];
          setCompletedMissions(completedRef.current);
        }

        clearPendingTimeout();
        nextMissionTimeoutRef.current = window.setTimeout(() => {
          nextMissionTimeoutRef.current = null;
          startNextMission();
        }, 1800);
      }
    },
    [isGameOver, clearPendingTimeout, startNextMission]
  );

  const resetGame = useCallback(() => {
    clearPendingTimeout();
    setPoints(initialPoints);
    setIsGameOver(false);
    setMissionSuccess(false);
    setInfractions([]);
    completedRef.current = [];
    setCompletedMissions([]);
    currentMissionRef.current = null;
    setCurrentMission(null);
    completingRef.current = false;
    noInfractionTimerRef.current = 0;
    speedCompliantTimerRef.current = 0;
  }, [clearPendingTimeout, initialPoints]);

  return {
    points,
    currentMission,
    completedMissions,
    infractions,
    isGameOver,
    missionSuccess,
    handleInfraction,
    updateMission,
    startNextMission,
    resetGame,
  };
};
