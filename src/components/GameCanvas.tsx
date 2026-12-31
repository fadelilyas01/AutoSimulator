import React, { useRef, useEffect, useCallback, useState } from 'react';
import {
  GameState,
  CarStats,
  GameEvent,
  Gear,
  IndicatorState,
  Jurisdiction,
  WeatherCondition,
} from '../types';
import TouchControls, { TouchAction } from './TouchControls';
import {
  MAX_SPEED,
  ACCELERATION,
  BRAKING,
  FRICTION,
  TURN_SPEED,
  CAR_WIDTH,
  ROAD_WIDTH,
} from '../constants';
import { useAudioEngine } from '../hooks/useAudioEngine';
import { useTrafficSystem } from '../hooks/useTrafficSystem';
import { useScenery } from '../hooks/useScenery';
import {
  drawCar,
  drawRoadSign,
  drawTrafficLight,
  drawScenery,
  drawPedestrian,
  drawCrossing,
  drawStopPavementLine,
  drawSchoolBus,
  drawEmergencyVehicle,
} from '../utils/drawingUtils';
import { drawWeather, initWeather } from '../utils/weatherUtils';

interface GameCanvasProps {
  gameState: GameState;
  jurisdiction: Jurisdiction;
  sessionKey: number;
  selectedGear: Gear;
  isMuted: boolean;
  onGearChange: (gear: Gear) => void;
  onStatsUpdate: (stats: CarStats, deltaTimeMs: number) => void;
  onEvent: (event: GameEvent, context: string) => void;
  onTogglePause: () => void;
}

const STATS_SYNC_INTERVAL_MS = 80; // ~12.5 Hz React UI sync

const GameCanvas: React.FC<GameCanvasProps> = ({
  gameState,
  jurisdiction,
  sessionKey,
  selectedGear,
  isMuted,
  onGearChange,
  onStatsUpdate,
  onEvent,
  onTogglePause,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewportRef = useRef({ width: 1000, height: 700 });

  // Vehicle & simulation refs
  const carPos = useRef({ x: 50, y: 0 });
  const speed = useRef(0);
  const distanceMeters = useRef(0);
  const fuel = useRef(100);
  const gear = useRef<Gear>('P');
  const indicators = useRef<IndicatorState>('off');
  const roadOffset = useRef(0);
  const lastTime = useRef(0);
  const statsSyncAccumMs = useRef(0);
  const animationFrameId = useRef<number>(0);
  const keysPressed = useRef<Set<string>>(new Set());
  const touchPressed = useRef<Record<TouchAction, boolean>>({
    left: false,
    right: false,
    accelerate: false,
    brake: false,
  });
  const eventCooldownMs = useRef(0);

  // Weather & horn refs
  const weatherCondition = useRef<WeatherCondition>('sunny');
  const weatherTimerMs = useRef(0);
  const hornTimer = useRef(0);
  const [liveBanner, setLiveBanner] = useState<string | null>(null);
  const lastBannerRef = useRef<string | null>(null);

  const { initAudio, suspendAudio, playHorn, updateAudio } = useAudioEngine(
    weatherCondition,
    isMuted
  );
  const {
    traffic,
    trafficLights,
    roadSigns,
    pedestrians,
    crossings,
    hazards,
    currentSpeedLimit,
    resetTraffic,
    spawnRoadHazard,
    spawnTraffic,
    spawnOncomingTraffic,
    spawnTrafficLight,
    spawnRoadSign,
    updateTrafficLogic,
  } = useTrafficSystem(onEvent);
  const { scenery, updateScenery, resetScenery } = useScenery();

  // Keep gear ref synced with Dashboard clicks
  useEffect(() => {
    gear.current = selectedGear;
    if (selectedGear === 'P') {
      speed.current = 0;
    }
  }, [selectedGear]);

  // Reset simulation on new session
  useEffect(() => {
    carPos.current = { x: 50, y: 0 };
    speed.current = 0;
    distanceMeters.current = 0;
    fuel.current = 100;
    gear.current = 'P';
    indicators.current = 'off';
    roadOffset.current = 0;
    weatherCondition.current = 'sunny';
    weatherTimerMs.current = 0;
    hornTimer.current = 0;
    eventCooldownMs.current = 0;
    resetTraffic();
    resetScenery();
  }, [sessionKey, resetTraffic, resetScenery]);

  // Suspend audio when leaving active gameplay
  useEffect(() => {
    if (gameState !== GameState.PLAYING) {
      suspendAudio();
    }
  }, [gameState, suspendAudio]);

  // Responsive HiDPI Canvas sizing via ResizeObserver
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const cssWidth = Math.max(320, Math.floor(rect.width));
      const cssHeight = Math.max(320, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(cssWidth * dpr);
      canvas.height = Math.floor(cssHeight * dpr);
      viewportRef.current = { width: cssWidth, height: cssHeight };
      initWeather(cssWidth);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Keyboard controls (zero KeyD conflict, AZERTY/QWERTY compatible)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== GameState.PLAYING && gameState !== GameState.PAUSED) return;

      if (e.code === 'Escape' && !e.repeat) {
        onTogglePause();
        return;
      }

      if (gameState !== GameState.PLAYING) return;

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }

      keysPressed.current.add(e.code);

      // Gear shortcuts: 1=P, 2=R, 3=N, 4=D (and P/R/N/D when arrows are used)
      if (e.code === 'Digit1' || e.code === 'KeyP') {
        gear.current = 'P';
        speed.current = 0;
        onGearChange('P');
      } else if (e.code === 'Digit2' || e.code === 'KeyR') {
        gear.current = 'R';
        onGearChange('R');
      } else if (e.code === 'Digit3' || e.code === 'KeyN') {
        gear.current = 'N';
        onGearChange('N');
      } else if (e.code === 'Digit4' || e.code === 'KeyD') {
        gear.current = 'D';
        onGearChange('D');
      }

      // Indicators: Q/E (QWERTY) or A/E (AZERTY) via e.key
      const lowerKey = e.key.toLowerCase();
      if ((lowerKey === 'q' || lowerKey === 'a') && !e.repeat) {
        indicators.current = indicators.current === 'left' ? 'off' : 'left';
      } else if (lowerKey === 'e' && !e.repeat) {
        indicators.current = indicators.current === 'right' ? 'off' : 'right';
      }

      if (e.code === 'KeyH' && !e.repeat) {
        playHorn();
        hornTimer.current = 30;
        onEvent(GameEvent.HORN_USED, 'Klaxon utilisé.');
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.code);
    };

    const handleBlur = () => {
      keysPressed.current.clear();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [gameState, onEvent, onGearChange, onTogglePause, playHorn]);

  // Main render & physics loop
  useEffect(() => {
    lastTime.current = 0;

    const loop = (timestamp: number) => {
      if (!lastTime.current) lastTime.current = timestamp;
      const rawDelta = timestamp - lastTime.current;
      const deltaTimeMs = Math.min(rawDelta, 50);
      const dtSec = deltaTimeMs / 1000;
      lastTime.current = timestamp;

      const { width: viewW, height: viewH } = viewportRef.current;
      const playerYScreen = Math.round(viewH * 0.74);

      if (gameState === GameState.PLAYING) {
        initAudio();

        // 1. Frame-rate independent physics
        const accelerating =
          keysPressed.current.has('ArrowUp') || touchPressed.current.accelerate;
        const braking =
          keysPressed.current.has('ArrowDown') ||
          keysPressed.current.has('Space') ||
          touchPressed.current.brake;

        const brakeGrip =
          weatherCondition.current === 'snowy'
            ? 0.55
            : weatherCondition.current === 'rainy'
              ? 0.8
              : 1.0;

        if (accelerating && fuel.current > 0) {
          if (gear.current === 'D') {
            speed.current = Math.min(speed.current + ACCELERATION * dtSec, MAX_SPEED);
          } else if (gear.current === 'R') {
            speed.current = Math.max(speed.current - ACCELERATION * dtSec, -MAX_SPEED / 3);
          }
        } else if (braking) {
          if (speed.current > 0)
            speed.current = Math.max(speed.current - BRAKING * brakeGrip * dtSec, 0);
          else if (speed.current < 0)
            speed.current = Math.min(speed.current + BRAKING * brakeGrip * dtSec, 0);
        } else {
          if (speed.current > 0) speed.current = Math.max(speed.current - FRICTION * dtSec, 0);
          else if (speed.current < 0) speed.current = Math.min(speed.current + FRICTION * dtSec, 0);
        }

        // Steering (Arrows or Touch — no conflict with gear D)
        if (Math.abs(speed.current) > 2) {
          const turnMult = speed.current > 0 ? 1 : -1;
          if (keysPressed.current.has('ArrowLeft') || touchPressed.current.left) {
            carPos.current.x -= TURN_SPEED * dtSec * turnMult;
          }
          if (keysPressed.current.has('ArrowRight') || touchPressed.current.right) {
            carPos.current.x += TURN_SPEED * dtSec * turnMult;
          }
        }

        // Distance & fuel consumption
        const speedMetersPerSec = Math.abs(speed.current) / 3.6;
        distanceMeters.current += speedMetersPerSec * dtSec;
        if (Math.abs(speed.current) > 1) {
          fuel.current = Math.max(0, fuel.current - (0.04 + Math.abs(speed.current) * 0.0012) * dtSec);
        }

        // Smooth road dash offset
        roadOffset.current = (roadOffset.current + speed.current * 9 * dtSec) % 80;

        // Road boundaries
        const limit = ROAD_WIDTH / 2 - CAR_WIDTH / 2 + 12;
        if (carPos.current.x < -limit) {
          carPos.current.x = -limit + 2;
          speed.current *= 0.85;
          if (Math.abs(speed.current) > 20 && eventCooldownMs.current <= 0) {
            onEvent(GameEvent.LANE_CHANGE_NO_SIGNAL, 'Sortie de voie sur le bas-côté gauche.');
            eventCooldownMs.current = 3000;
          }
        }
        if (carPos.current.x > limit) {
          carPos.current.x = limit - 2;
          speed.current *= 0.85;
          if (Math.abs(speed.current) > 20 && eventCooldownMs.current <= 0) {
            onEvent(GameEvent.LANE_CHANGE_NO_SIGNAL, 'Sortie de voie sur le bas-côté droit.');
            eventCooldownMs.current = 3000;
          }
        }

        if (eventCooldownMs.current > 0) {
          eventCooldownMs.current -= deltaTimeMs;
        }

        // 2. Weather cycle (every 24s, includes Québec/Ontario winter snow)
        weatherTimerMs.current += deltaTimeMs;
        if (weatherTimerMs.current > 24000) {
          weatherTimerMs.current = 0;
          const r = Math.random();
          if (r < 0.28) weatherCondition.current = 'snowy';
          else if (r < 0.52) weatherCondition.current = 'rainy';
          else if (r < 0.7) weatherCondition.current = 'foggy';
          else weatherCondition.current = 'sunny';
        }

        // 3. Traffic, real-world hazards & scenery
        spawnRoadHazard(deltaTimeMs);
        spawnTraffic(weatherCondition.current, deltaTimeMs);
        spawnOncomingTraffic(weatherCondition.current, deltaTimeMs);
        spawnTrafficLight();
        spawnRoadSign();

        const { collided, activeBanner } = updateTrafficLogic(
          deltaTimeMs,
          speed.current,
          carPos.current.x,
          playerYScreen
        );
        if (collided) {
          speed.current *= 0.35;
        }

        const bannerText =
          activeBanner ??
          (weatherCondition.current === 'snowy'
            ? 'CHAUSSÉE ENNEIGÉE — DISTANCE DE FREINAGE ALLONGÉE'
            : null);
        if (bannerText !== lastBannerRef.current) {
          lastBannerRef.current = bannerText;
          setLiveBanner(bannerText);
        }

        updateScenery(deltaTimeMs, speed.current);
        updateAudio(speed.current);

        // 4. Throttled React state sync (~12.5 Hz)
        statsSyncAccumMs.current += deltaTimeMs;
        if (statsSyncAccumMs.current >= STATS_SYNC_INTERVAL_MS) {
          const syncDelta = statsSyncAccumMs.current;
          statsSyncAccumMs.current = 0;
          onStatsUpdate(
            {
              speed: Math.abs(Math.round(speed.current)),
              distance: Math.round(distanceMeters.current),
              fuel: Math.round(fuel.current),
              gear: gear.current,
              indicators: indicators.current,
              speedLimit: currentSpeedLimit.current,
              weather: weatherCondition.current,
            },
            syncDelta
          );
        }
      }

      // 5. Render HiDPI Canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const dpr = canvas.width / viewW;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, viewW, viewH);

          ctx.save();
          ctx.translate(viewW / 2, 0);

          // Procedural roadside terrain
          ctx.fillStyle = '#1C2E26';
          ctx.fillRect(-viewW / 2, 0, viewW, viewH);

          // Concrete curb & gravel shoulder
          ctx.fillStyle = '#3B4252';
          ctx.fillRect(-ROAD_WIDTH / 2 - 22, 0, ROAD_WIDTH + 44, viewH);
          ctx.fillStyle = '#4C566A';
          ctx.fillRect(-ROAD_WIDTH / 2 - 6, 0, ROAD_WIDTH + 12, viewH);

          // Asphalt road surface with subtle depth gradient
          const asphaltGrad = ctx.createLinearGradient(-ROAD_WIDTH / 2, 0, ROAD_WIDTH / 2, 0);
          asphaltGrad.addColorStop(0, '#222731');
          asphaltGrad.addColorStop(0.5, '#2A303D');
          asphaltGrad.addColorStop(1, '#222731');
          ctx.fillStyle = asphaltGrad;
          ctx.fillRect(-ROAD_WIDTH / 2, 0, ROAD_WIDTH, viewH);

          const isNorthAmerica = jurisdiction === 'qc' || jurisdiction === 'on';

          if (isNorthAmerica) {
            // Double yellow solid centerline separating oncoming left lane (MTQ / MTO standard)
            ctx.setLineDash([]);
            ctx.strokeStyle = '#FACC15';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-ROAD_WIDTH / 6 - 3, 0);
            ctx.lineTo(-ROAD_WIDTH / 6 - 3, viewH);
            ctx.moveTo(-ROAD_WIDTH / 6 + 3, 0);
            ctx.lineTo(-ROAD_WIDTH / 6 + 3, viewH);
            ctx.stroke();

            // White dashed separator between same-direction lanes
            ctx.strokeStyle = 'rgba(241, 245, 249, 0.85)';
            ctx.lineWidth = 3.5;
            ctx.setLineDash([36, 44]);
            ctx.lineDashOffset = -roadOffset.current;
            ctx.beginPath();
            ctx.moveTo(ROAD_WIDTH / 6, -80);
            ctx.lineTo(ROAD_WIDTH / 6, viewH + 80);
            ctx.stroke();
          } else {
            // European white dashed lane separators
            ctx.strokeStyle = 'rgba(241, 245, 249, 0.8)';
            ctx.lineWidth = 3.5;
            ctx.setLineDash([36, 44]);
            ctx.lineDashOffset = -roadOffset.current;
            ctx.beginPath();
            ctx.moveTo(-ROAD_WIDTH / 6, -80);
            ctx.lineTo(-ROAD_WIDTH / 6, viewH + 80);
            ctx.moveTo(ROAD_WIDTH / 6, -80);
            ctx.lineTo(ROAD_WIDTH / 6, viewH + 80);
            ctx.stroke();
          }

          // Solid road edge lines
          ctx.setLineDash([]);
          ctx.strokeStyle = 'rgba(241, 245, 249, 0.9)';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(-ROAD_WIDTH / 2 + 4, 0);
          ctx.lineTo(-ROAD_WIDTH / 2 + 4, viewH);
          ctx.moveTo(ROAD_WIDTH / 2 - 4, 0);
          ctx.lineTo(ROAD_WIDTH / 2 - 4, viewH);
          ctx.stroke();

          // Entities
          scenery.current.forEach((item) => {
            drawScenery(ctx, item.x, item.y, item.type);
          });

          crossings.current.forEach((crossing) => {
            drawCrossing(ctx, crossing.y, ROAD_WIDTH);
          });

          roadSigns.current.forEach((sign) => {
            if (sign.type === 'stop') {
              drawStopPavementLine(ctx, sign.y, jurisdiction);
            }
            drawRoadSign(
              ctx,
              ROAD_WIDTH / 2 + 28,
              sign.y,
              sign.type,
              weatherCondition.current,
              jurisdiction
            );
          });

          // Real-World Hazards (School Bus & Emergency Corridor)
          hazards.current.forEach((hazard) => {
            if (hazard.kind === 'school_bus') {
              drawSchoolBus(ctx, hazard.x, hazard.y, hazard.active, jurisdiction);
            } else {
              drawEmergencyVehicle(ctx, hazard.x, hazard.y);
            }
          });

          traffic.current.forEach((car) => {
            drawCar(
              ctx,
              car.x,
              car.y,
              car.color,
              car.indicators,
              false,
              weatherCondition.current !== 'sunny',
              false,
              weatherCondition.current,
              0,
              car.direction === 'opposite'
            );
          });

          trafficLights.current.forEach((light) => {
            drawTrafficLight(ctx, light.y, light.state);
          });

          pedestrians.current.forEach((ped) => {
            drawPedestrian(ctx, ped.x, ped.y, ped.state);
          });

          // Player car
          drawCar(
            ctx,
            carPos.current.x,
            playerYScreen,
            '#10B981',
            indicators.current,
            keysPressed.current.has('ArrowDown') || keysPressed.current.has('Space'),
            true,
            true,
            weatherCondition.current,
            hornTimer.current,
            false
          );

          if (hornTimer.current > 0) hornTimer.current--;

          ctx.restore();

          // Weather overlay in CSS pixel space
          drawWeather(
            ctx,
            { width: viewW, height: viewH } as HTMLCanvasElement,
            weatherCondition.current,
            speed.current
          );
        }
      }

      animationFrameId.current = requestAnimationFrame(loop);
    };

    animationFrameId.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId.current);
  }, [
    gameState,
    jurisdiction,
    initAudio,
    onEvent,
    onStatsUpdate,
    spawnRoadHazard,
    spawnOncomingTraffic,
    spawnRoadSign,
    spawnTraffic,
    spawnTrafficLight,
    updateAudio,
    updateScenery,
    updateTrafficLogic,
  ]);

  const handleTouchControl = useCallback((action: TouchAction, pressed: boolean) => {
    touchPressed.current[action] = pressed;
  }, []);

  const handleTouchIndicator = useCallback((side: 'left' | 'right') => {
    indicators.current = indicators.current === side ? 'off' : side;
  }, []);

  const handleTouchHorn = useCallback(() => {
    playHorn();
    hornTimer.current = 30;
    onEvent(GameEvent.HORN_USED, 'Klaxon utilisé.');
  }, [playHorn, onEvent]);

  return (
    <div ref={containerRef} className="w-full h-full relative bg-canvas-bg">
      <canvas
        ref={canvasRef}
        aria-label="Simulateur de conduite sur route"
        className="w-full h-full block"
      />
      {gameState === GameState.PLAYING && liveBanner && (
        <div
          role="status"
          aria-live="assertive"
          className="absolute top-16 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-lg bg-danger/90 text-white text-xs font-mono font-bold tracking-wide shadow-md pointer-events-none text-center max-w-[90%]"
        >
          {liveBanner}
        </div>
      )}
      {gameState === GameState.PLAYING && (
        <TouchControls
          onControlChange={handleTouchControl}
          onIndicatorToggle={handleTouchIndicator}
          onHorn={handleTouchHorn}
        />
      )}
    </div>
  );
};

export default GameCanvas;
