import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Jurisdiction, WeatherCondition } from '../../types';
import { ManeuverType, RoadFeature3D } from '../../data/guidedRoutes';
import { buildFeatureProps } from './sceneBuilders';

export type SimPhase = 'cruising' | 'decision' | 'maneuver';

interface DrivingScene3DProps {
  jurisdiction: Jurisdiction;
  feature: RoadFeature3D;
  weather: WeatherCondition;
  phase: SimPhase;
  maneuver: ManeuverType;
  approachSpeed: number;
  targetSpeed: number;
  onReachDecisionPoint: () => void;
  onManeuverComplete: () => void;
  onTelemetry: (speedKmh: number, distanceMeters: number, steerAngleDeg: number) => void;
}

const DrivingScene3D: React.FC<DrivingScene3DProps> = ({
  jurisdiction,
  feature,
  weather,
  phase,
  maneuver,
  approachSpeed,
  targetSpeed,
  onReachDecisionPoint,
  onManeuverComplete,
  onTelemetry,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);

  const propsRef = useRef({
    phase,
    maneuver,
    approachSpeed,
    targetSpeed,
    onReachDecisionPoint,
    onManeuverComplete,
    onTelemetry,
  });

  useEffect(() => {
    propsRef.current = {
      phase,
      maneuver,
      approachSpeed,
      targetSpeed,
      onReachDecisionPoint,
      onManeuverComplete,
      onTelemetry,
    };
  }, [
    phase,
    maneuver,
    approachSpeed,
    targetSpeed,
    onReachDecisionPoint,
    onManeuverComplete,
    onTelemetry,
  ]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 800, container.clientHeight || 450);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const skyPalette: Record<WeatherCondition, { sky: number; fog: number; density: number }> = {
      sunny: { sky: 0x8ec5fc, fog: 0xc2dff9, density: 0.0085 },
      rainy: { sky: 0x475569, fog: 0x64748b, density: 0.015 },
      foggy: { sky: 0x94a3b8, fog: 0xcbd5e1, density: 0.028 },
      snowy: { sky: 0xb8c7d9, fog: 0xdbe6f2, density: 0.018 },
    };
    const pal = skyPalette[weather];
    scene.background = new THREE.Color(pal.sky);
    scene.fog = new THREE.FogExp2(pal.fog, pal.density);

    const camera = new THREE.PerspectiveCamera(
      62,
      (container.clientWidth || 800) / (container.clientHeight || 450),
      0.2,
      260
    );
    camera.position.set(2.1, 1.65, 0);

    // Lighting
    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x334155, 1.15);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffffff, 1.1);
    sun.position.set(18, 32, 14);
    scene.add(sun);

    // Ground & Road
    const groundColor = weather === 'snowy' ? 0xdbe4ee : 0x264637;
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(360, 420),
      new THREE.MeshStandardMaterial({ color: groundColor, roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.02, -120);
    scene.add(ground);

    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(11.6, 420),
      new THREE.MeshStandardMaterial({
        color: weather === 'snowy' ? 0x3b4554 : 0x252b36,
        roughness: weather === 'rainy' || weather === 'snowy' ? 0.45 : 0.88,
      })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0, -120);
    scene.add(road);

    // Curbs / Sidewalks
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
    const leftCurb = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 420), curbMat);
    leftCurb.position.set(-6.9, 0.08, -120);
    const rightCurb = leftCurb.clone();
    rightCurb.position.x = 6.9;
    scene.add(leftCurb, rightCurb);

    // Double yellow North American centerline (or white dashed for FR)
    const isNorthAmerica = jurisdiction === 'qc' || jurisdiction === 'on';
    if (isNorthAmerica) {
      const yellowMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      const lineL = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 420), yellowMat);
      lineL.rotation.x = -Math.PI / 2;
      lineL.position.set(-0.14, 0.012, -120);
      const lineR = lineL.clone();
      lineR.position.x = 0.14;
      scene.add(lineL, lineR);
    }

    // Scrolling dashed road markers & roadside scenery
    const scrollingGroup = new THREE.Group();
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xf1f5f9 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({
      color: weather === 'snowy' ? 0x94a3b8 : 0x15803d,
      roughness: 0.85,
    });
    const buildingColors = [0x475569, 0x64748b, 0x334155, 0x7c8aa0];

    const SEGMENT_COUNT = 20;
    const SEGMENT_STEP = 14;
    const segments: THREE.Group[] = [];

    for (let i = 0; i < SEGMENT_COUNT; i++) {
      const seg = new THREE.Group();
      seg.position.z = -i * SEGMENT_STEP;

      // White lane dash on right side
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 4.5), dashMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(isNorthAmerica ? 3.2 : 0, 0.012, 0);
      seg.add(dash);

      // Trees & occasional buildings on both sides
      for (const side of [-1, 1]) {
        const tree = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.8, 6), trunkMat);
        trunk.position.y = 0.9;
        const crown = new THREE.Mesh(new THREE.ConeGeometry(1.3, 3.6, 7), leafMat);
        crown.position.y = 3.2;
        tree.add(trunk, crown);
        tree.position.set(side * (9.5 + (i % 3) * 1.4), 0, 0);
        seg.add(tree);

        if (i % 3 === 0) {
          const bH = 5 + ((i * 7) % 8);
          const bldg = new THREE.Mesh(
            new THREE.BoxGeometry(7, bH, 9),
            new THREE.MeshStandardMaterial({
              color: buildingColors[i % buildingColors.length],
              roughness: 0.8,
            })
          );
          bldg.position.set(side * 16.5, bH / 2, -2);
          seg.add(bldg);
        }
      }

      scrollingGroup.add(seg);
      segments.push(seg);
    }
    scene.add(scrollingGroup);

    // Feature 3D Props (approaching from -115m down to -16m)
    const featureGroup = buildFeatureProps(feature, jurisdiction);
    let eventZ = -110;
    featureGroup.position.z = eventZ;
    scene.add(featureGroup);

    // 3D Weather Particles (Snow or Rain)
    let particlePoints: THREE.Points | null = null;
    if (weather === 'snowy' || weather === 'rainy') {
      const count = 450;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 40;
        positions[i * 3 + 1] = Math.random() * 18;
        positions[i * 3 + 2] = -Math.random() * 90;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const pMat = new THREE.PointsMaterial({
        color: weather === 'snowy' ? 0xf8fafc : 0x93c5fd,
        size: weather === 'snowy' ? 0.24 : 0.14,
        transparent: true,
        opacity: 0.8,
      });
      particlePoints = new THREE.Points(pGeo, pMat);
      scene.add(particlePoints);
    }

    // Simulation state
    let currentSpeedKmh = propsRef.current.approachSpeed;
    let laneX = 2.1;
    let steerAngle = 0;
    let reachedDecision = false;
    let maneuverTimer = 0;
    let telemetryAccum = 0;
    let lastTs = performance.now();
    let frameId = 0;

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(300, container.clientWidth);
      const h = Math.max(240, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const animate = (now: number) => {
      frameId = requestAnimationFrame(animate);
      if (document.hidden) {
        lastTs = now;
        return;
      }
      const dtSec = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      const {
        phase: curPhase,
        maneuver: curManeuver,
        approachSpeed: appSpeed,
        targetSpeed: tgtSpeed,
        onReachDecisionPoint: notifyDecision,
        onManeuverComplete: notifyDone,
        onTelemetry: notifyTelemetry,
      } = propsRef.current;

      if (curPhase === 'cruising') {
        const distRemaining = Math.max(0, -eventZ - 16);
        const desiredSpeed = distRemaining < 28 ? Math.max(12, (distRemaining / 28) * appSpeed) : appSpeed;
        currentSpeedKmh += (desiredSpeed - currentSpeedKmh) * Math.min(1, dtSec * 3.5);
        laneX += (2.1 - laneX) * Math.min(1, dtSec * 3);
        steerAngle *= 0.9;

        if (!reachedDecision && eventZ >= -16.5) {
          reachedDecision = true;
          currentSpeedKmh = 0;
          notifyDecision();
        }
      } else if (curPhase === 'decision') {
        currentSpeedKmh += (0 - currentSpeedKmh) * Math.min(1, dtSec * 8);
        steerAngle *= 0.85;
      } else if (curPhase === 'maneuver') {
        maneuverTimer += dtSec;
        const postSpeed = Math.max(22, tgtSpeed || 35);
        currentSpeedKmh += (postSpeed - currentSpeedKmh) * Math.min(1, dtSec * 2.5);

        if (curManeuver === 'change_lane_left') {
          const targetX = -1.6;
          laneX += (targetX - laneX) * Math.min(1, dtSec * 2.8);
          steerAngle = (targetX - laneX) * -14;
        } else if (curManeuver === 'yield_roundabout') {
          const arcX = 2.1 + Math.sin(maneuverTimer * 1.4) * 3.0;
          laneX += (arcX - laneX) * Math.min(1, dtSec * 3);
          steerAngle = Math.cos(maneuverTimer * 1.4) * 26;
        } else {
          laneX += (2.1 - laneX) * Math.min(1, dtSec * 3);
          steerAngle *= 0.9;
        }

        if (maneuverTimer > 2.6) {
          notifyDone();
          maneuverTimer = 0;
        }
      }

      // Advance world based on speed (m/s)
      const speedMs = (currentSpeedKmh / 3.6) * 1.15;
      const moveZ = speedMs * dtSec;

      eventZ += moveZ;
      featureGroup.position.z = eventZ;

      segments.forEach((seg) => {
        seg.position.z += moveZ;
        if (seg.position.z > 14) {
          seg.position.z -= SEGMENT_COUNT * SEGMENT_STEP;
        }
      });

      // Animate flashing emergency/bus beacons & orbiting roundabout car
      const flashPhase = Math.floor(now / 200) % 2 === 0;
      const beaconRed = featureGroup.getObjectByName('beaconRed') as THREE.Mesh | undefined;
      const beaconBlue = featureGroup.getObjectByName('beaconBlue') as THREE.Mesh | undefined;
      if (beaconRed && beaconBlue) {
        (beaconRed.material as THREE.MeshStandardMaterial).emissiveIntensity = flashPhase ? 2.6 : 0.2;
        (beaconBlue.material as THREE.MeshStandardMaterial).emissiveIntensity = flashPhase ? 0.2 : 2.6;
      }

      const busL = featureGroup.getObjectByName('busLampL') as THREE.Mesh | undefined;
      const busR = featureGroup.getObjectByName('busLampR') as THREE.Mesh | undefined;
      if (busL && busR) {
        const activeFlash = curPhase !== 'maneuver';
        (busL.material as THREE.MeshStandardMaterial).emissiveIntensity =
          activeFlash && flashPhase ? 2.6 : 0.15;
        (busR.material as THREE.MeshStandardMaterial).emissiveIntensity =
          activeFlash && !flashPhase ? 2.6 : 0.15;
      }

      const orbitCar = featureGroup.getObjectByName('orbitCar');
      if (orbitCar) {
        const angle = now * 0.00075;
        orbitCar.position.set(Math.cos(angle) * 8.2, 0, -7 + Math.sin(angle) * 8.2);
        orbitCar.rotation.y = -angle;
      }

      // Weather particles animation
      if (particlePoints) {
        const pos = particlePoints.geometry.attributes.position as THREE.BufferAttribute;
        const fallSpeed = weather === 'snowy' ? 4.5 : 22;
        for (let i = 0; i < pos.count; i++) {
          let py = pos.getY(i) - fallSpeed * dtSec;
          let pz = pos.getZ(i) + moveZ * 0.9;
          if (py < 0) py = 18;
          if (pz > 4) pz = -86;
          pos.setY(i, py);
          pos.setZ(i, pz);
        }
        pos.needsUpdate = true;
      }

      // Smooth first-person cockpit camera
      camera.position.x = laneX;
      camera.position.y = 1.65 + (currentSpeedKmh > 5 ? Math.sin(now * 0.015) * 0.015 : 0);
      camera.lookAt(laneX + steerAngle * 0.04, 1.35, -24);

      renderer.render(scene, camera);

      telemetryAccum += dtSec;
      if (telemetryAccum >= 0.08) {
        telemetryAccum = 0;
        notifyTelemetry(Math.round(currentSpeedKmh), Math.max(0, Math.round(-eventZ - 16)), steerAngle);
      }
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const disposeMat = (m: THREE.Material) => {
            if ('map' in m && m.map instanceof THREE.Texture) {
              m.map.dispose();
            }
            m.dispose();
          };
          if (Array.isArray(obj.material)) obj.material.forEach(disposeMat);
          else disposeMat(obj.material);
        }
      });
      renderer.dispose();
    };
  }, [feature, jurisdiction, weather]);

  if (webglError) {
    return (
      <div className="w-full h-full bg-cockpit-bg flex items-center justify-center p-6 text-center text-cockpit-muted text-sm">
        Le rendu WebGL 3D n&apos;est pas disponible sur cet appareil. Utilisez les quiz interactifs
        avec scènes illustrées.
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full relative" />;
};

export default DrivingScene3D;
