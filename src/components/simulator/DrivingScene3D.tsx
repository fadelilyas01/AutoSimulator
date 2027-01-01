import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Jurisdiction, WeatherCondition } from '../../types';
import { ManeuverType, RoadFeature3D } from '../../data/guidedRoutes';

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

function createSimpleCarMesh(colorHex: number, isPolice = false): THREE.Group {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35, metalness: 0.25 });
  const cabinMat = new THREE.MeshStandardMaterial({
    color: isPolice ? 0xf8fafc : colorHex,
    roughness: 0.3,
    metalness: 0.2,
  });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.1, metalness: 0.6 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.65, 4.2), bodyMat);
  body.position.y = 0.55;
  group.add(body);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.55, 2.2), cabinMat);
  cabin.position.set(0, 1.12, -0.15);
  group.add(cabin);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.67, 0.42, 2.24), glassMat);
  windshield.position.set(0, 1.12, -0.15);
  windshield.scale.set(0.95, 0.8, 0.92);
  group.add(windshield);

  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const [wx, wz] of [
    [-0.95, 1.25],
    [0.95, 1.25],
    [-0.95, -1.25],
    [0.95, -1.25],
  ]) {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(wx, 0.32, wz);
    group.add(w);
  }

  // Tail lights
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.8,
  });
  const leftTail = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.08), tailMat);
  leftTail.position.set(-0.65, 0.6, 2.12);
  const rightTail = leftTail.clone();
  rightTail.position.x = 0.65;
  group.add(leftTail, rightTail);

  if (isPolice) {
    const redBeacon = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.18, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 2 })
    );
    redBeacon.position.set(-0.26, 1.48, -0.1);
    redBeacon.name = 'beaconRed';

    const blueBeacon = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.18, 0.22),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 2 })
    );
    blueBeacon.position.set(0.26, 1.48, -0.1);
    blueBeacon.name = 'beaconBlue';

    group.add(redBeacon, blueBeacon);
  }

  return group;
}

function createSchoolBusMesh(): THREE.Group {
  const group = new THREE.Group();
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.35 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.4, 8.2), yellowMat);
  body.position.y = 1.6;
  group.add(body);

  const rearWindow = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.9, 0.1), darkMat);
  rearWindow.position.set(0, 2.1, 4.11);
  group.add(rearWindow);

  // Alternating flashing red beacons
  const beaconMatL = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 2.2,
  });
  const beaconMatR = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 0.2,
  });

  const leftLamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), beaconMatL);
  leftLamp.position.set(-0.9, 2.6, 4.12);
  leftLamp.name = 'busLampL';

  const rightLamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), beaconMatR);
  rightLamp.position.set(0.9, 2.6, 4.12);
  rightLamp.name = 'busLampR';

  // Red STOP arm extended to left
  const stopArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.38, 0.08, 8),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x991b1b, emissiveIntensity: 0.6 })
  );
  stopArm.rotation.x = Math.PI / 2;
  stopArm.position.set(-1.65, 1.5, 1.4);

  group.add(leftLamp, rightLamp, stopArm);
  return group;
}

function createSignTexture(
  bgColor: string,
  textColor: string,
  line1: string,
  line2?: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = textColor;
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, 236, 236);

    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (line2) {
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText(line1, 128, 92);
      ctx.font = 'bold 74px sans-serif';
      ctx.fillText(line2, 128, 174);
    } else {
      ctx.font = 'bold 58px sans-serif';
      ctx.fillText(line1, 128, 128);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createRoadSign3D(
  colorHex: number,
  shape: 'octagon' | 'diamond' | 'pentagon' | 'rect',
  label?: { bg: string; fg: string; line1: string; line2?: string }
): THREE.Group {
  const group = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 3.0, 8),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.5, roughness: 0.4 })
  );
  pole.position.y = 1.5;
  group.add(pole);

  let plateGeo: THREE.BufferGeometry;
  if (shape === 'octagon') {
    plateGeo = new THREE.CylinderGeometry(0.58, 0.58, 0.07, 8);
    plateGeo.rotateX(Math.PI / 2);
  } else if (shape === 'diamond') {
    plateGeo = new THREE.BoxGeometry(0.85, 0.85, 0.07);
    plateGeo.rotateZ(Math.PI / 4);
  } else if (shape === 'pentagon') {
    plateGeo = new THREE.CylinderGeometry(0.58, 0.58, 0.07, 5);
    plateGeo.rotateX(Math.PI / 2);
  } else {
    plateGeo = new THREE.BoxGeometry(0.86, 1.08, 0.07);
  }

  const plateMat = label
    ? new THREE.MeshStandardMaterial({
        map: createSignTexture(label.bg, label.fg, label.line1, label.line2),
        roughness: 0.35,
      })
    : new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.3 });

  const plate = new THREE.Mesh(plateGeo, plateMat);
  plate.position.y = 2.75;
  group.add(plate);
  return group;
}

function buildFeatureProps(feature: RoadFeature3D, jurisdiction: Jurisdiction): THREE.Group {
  const group = new THREE.Group();

  if (feature === 'roundabout') {
    // Circular central island + blue sign + circulating car
    const island = new THREE.Mesh(
      new THREE.CylinderGeometry(5.5, 5.8, 0.35, 32),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.9 })
    );
    island.position.set(0, 0.17, -7);
    const curb = new THREE.Mesh(
      new THREE.TorusGeometry(5.7, 0.2, 8, 32),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.7 })
    );
    curb.rotation.x = Math.PI / 2;
    curb.position.set(0, 0.2, -7);

    const ringRoad = new THREE.Mesh(
      new THREE.RingGeometry(5.7, 12.5, 36),
      new THREE.MeshStandardMaterial({ color: 0x2a313e, roughness: 0.85, side: THREE.DoubleSide })
    );
    ringRoad.rotation.x = -Math.PI / 2;
    ringRoad.position.set(0, 0.02, -7);

    const circulatingCar = createSimpleCarMesh(0x2563eb);
    circulatingCar.position.set(-7.6, 0, -5);
    circulatingCar.rotation.y = Math.PI * 0.35;
    circulatingCar.name = 'orbitCar';

    const sign = createRoadSign3D(0x1d4ed8, 'rect');
    sign.position.set(5.4, 0, 5.5);

    group.add(ringRoad, island, curb, circulatingCar, sign);
    return group;
  }

  if (feature === 'school_bus') {
    const bus = createSchoolBusMesh();
    bus.position.set(2.1, 0, -2);
    group.add(bus);
    return group;
  }

  if (feature === 'emergency_corridor') {
    const police = createSimpleCarMesh(0x0f172a, true);
    police.position.set(4.5, 0, -2);
    const sign = createRoadSign3D(0xffffff, 'rect', {
      bg: '#ffffff',
      fg: '#0f172a',
      line1: 'CORRIDOR',
      line2: '←',
    });
    sign.position.set(6.2, 0, 9);
    group.add(police, sign);
    return group;
  }

  if (feature === 'school_zone') {
    const sign = createRoadSign3D(0xd9f99d, 'rect', {
      bg: '#d9f99d',
      fg: '#0f172a',
      line1: 'ÉCOLE',
      line2: jurisdiction === 'on' ? '40' : '30',
    });
    sign.position.set(5.6, 0, 4);
    const schoolBuilding = new THREE.Mesh(
      new THREE.BoxGeometry(10, 6.5, 14),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 })
    );
    schoolBuilding.position.set(13, 3.25, -4);
    // Yellow crosswalk bars
    for (let x = -4.5; x <= 4.5; x += 1.5) {
      const bar = new THREE.Mesh(
        new THREE.PlaneGeometry(0.7, 3.0),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      bar.rotation.x = -Math.PI / 2;
      bar.position.set(x, 0.03, 0);
      group.add(bar);
    }
    group.add(sign, schoolBuilding);
    return group;
  }

  if (feature === 'construction') {
    const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });
    for (let i = 0; i < 6; i++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 10), coneMat);
      cone.position.set(2.4 + (i < 2 ? 0.8 : 0), 0.42, 6 - i * 3.2);
      group.add(cone);
    }
    const sign = createRoadSign3D(0xf97316, 'rect', {
      bg: '#f97316',
      fg: '#0f172a',
      line1: 'TRAVAUX',
      line2: '60',
    });
    sign.position.set(5.8, 0, 9);
    group.add(sign);
    return group;
  }

  if (feature === 'crosswalk') {
    for (let x = -4.5; x <= 4.5; x += 1.5) {
      const stripe = new THREE.Mesh(
        new THREE.PlaneGeometry(0.75, 3.2),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc })
      );
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(x, 0.03, 0);
      group.add(stripe);
    }
    // Pedestrian figure stepping onto crossing
    const ped = new THREE.Group();
    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 0.95, 10),
      new THREE.MeshStandardMaterial({ color: 0x2563eb })
    );
    torso.position.y = 0.95;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24 })
    );
    head.position.y = 1.65;
    ped.add(torso, head);
    ped.position.set(3.2, 0, 0);
    group.add(ped);
    return group;
  }

  // Intersection features: four_way_stop, dark_traffic_light, left_turn, cyclist_turn, highway_merge, winter_ice
  if (
    feature === 'four_way_stop' ||
    feature === 'dark_traffic_light' ||
    feature === 'left_turn' ||
    feature === 'cyclist_turn'
  ) {
    // Crossroad asphalt
    const crossRoad = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 11),
      new THREE.MeshStandardMaterial({ color: 0x2a313e, roughness: 0.9 })
    );
    crossRoad.rotation.x = -Math.PI / 2;
    crossRoad.position.set(0, 0.015, -3);
    group.add(crossRoad);

    // White stop bar
    const stopBar = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 0.6),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    stopBar.rotation.x = -Math.PI / 2;
    stopBar.position.set(2.4, 0.03, 3.2);
    group.add(stopBar);

    if (feature === 'four_way_stop') {
      const sign = createRoadSign3D(0xdc2626, 'rect', {
        bg: '#dc2626',
        fg: '#ffffff',
        line1: jurisdiction === 'qc' ? 'ARRÊT' : 'STOP',
      });
      sign.position.set(5.8, 0, 3.6);
      const carRight = createSimpleCarMesh(0x3b82f6);
      carRight.rotation.y = Math.PI / 2;
      carRight.position.set(7.5, 0, -5.2);
      group.add(sign, carRight);
    } else {
      // Overhead traffic light gantry
      const postMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5 });
      const leftPost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 5.4, 8), postMat);
      leftPost.position.set(-6.4, 2.7, -3);
      const rightPost = leftPost.clone();
      rightPost.position.x = 6.4;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.25, 0.25), postMat);
      bar.position.set(0, 5.3, -3);
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.75, 0.45),
        new THREE.MeshStandardMaterial({ color: 0x111827 })
      );
      box.position.set(0, 5.0, -3);
      group.add(leftPost, rightPost, bar, box);

      if (feature !== 'dark_traffic_light') {
        const activeColor = feature === 'cyclist_turn' ? 0xef4444 : 0x10b981;
        const lamp = new THREE.Mesh(
          new THREE.SphereGeometry(0.22, 12, 12),
          new THREE.MeshStandardMaterial({
            color: activeColor,
            emissive: activeColor,
            emissiveIntensity: 2,
          })
        );
        lamp.position.set(feature === 'cyclist_turn' ? -0.65 : 0.65, 5.0, -2.75);
        group.add(lamp);
      }

      if (feature === 'left_turn') {
        const oncoming = createSimpleCarMesh(0xdc2626);
        oncoming.position.set(-2.2, 0, -14);
        group.add(oncoming);
      }
      if (feature === 'cyclist_turn') {
        const cyclist = new THREE.Mesh(
          new THREE.BoxGeometry(0.5, 1.5, 1.6),
          new THREE.MeshStandardMaterial({ color: 0xfacc15 })
        );
        cyclist.position.set(4.5, 0.75, 3.0);
        group.add(cyclist);
      }
    }
    return group;
  }

  // Highway merge or winter ice
  const leadCar = createSimpleCarMesh(0x64748b);
  leadCar.position.set(feature === 'highway_merge' ? -1.8 : 2.1, 0, -6);
  const sign = createRoadSign3D(jurisdiction === 'fr' ? 0xffffff : 0xfacc15, 'diamond');
  sign.position.set(5.8, 0, 5);
  group.add(leadCar, sign);
  return group;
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
