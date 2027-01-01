import * as THREE from 'three';
import { Jurisdiction } from '../../types';
import { RoadFeature3D } from '../../data/guidedRoutes';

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

/**
 * Builds the Three.js prop group for a given 3D road situation.
 */
export function buildFeatureProps(feature: RoadFeature3D, jurisdiction: Jurisdiction): THREE.Group {
  const group = new THREE.Group();

  if (feature === 'roundabout') {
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

  if (
    feature === 'four_way_stop' ||
    feature === 'dark_traffic_light' ||
    feature === 'left_turn' ||
    feature === 'cyclist_turn'
  ) {
    const crossRoad = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 11),
      new THREE.MeshStandardMaterial({ color: 0x2a313e, roughness: 0.9 })
    );
    crossRoad.rotation.x = -Math.PI / 2;
    crossRoad.position.set(0, 0.015, -3);
    group.add(crossRoad);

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

  const leadCar = createSimpleCarMesh(0x64748b);
  leadCar.position.set(feature === 'highway_merge' ? -1.8 : 2.1, 0, -6);
  const sign = createRoadSign3D(jurisdiction === 'fr' ? 0xffffff : 0xfacc15, 'diamond');
  sign.position.set(5.8, 0, 5);
  group.add(leadCar, sign);
  return group;
}
