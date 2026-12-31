import { IndicatorState, Jurisdiction, RoadSignType, WeatherCondition } from '../types';
import { ROAD_WIDTH, CAR_WIDTH, CAR_HEIGHT } from '../constants';

const SPEED_SIGN_VALUES: Partial<Record<RoadSignType, string>> = {
  speed_30: '30',
  speed_50: '50',
  speed_70: '70',
  speed_90: '90',
  speed_110: '110',
};

export const drawRoadSign = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  type: RoadSignType,
  weather: WeatherCondition,
  jurisdiction: Jurisdiction = 'qc'
) => {
  ctx.save();
  ctx.translate(x, y);

  if (weather === 'foggy') {
    ctx.globalAlpha = 0.8;
  }

  const isNorthAmerica = jurisdiction === 'qc' || jurisdiction === 'on';

  // Metal pole
  ctx.fillStyle = '#9CA3AF';
  ctx.fillRect(-3, 0, 6, 56);

  // Sign plate
  ctx.translate(0, -28);
  ctx.scale(1.15, 1.15);

  const speedValue = SPEED_SIGN_VALUES[type];

  if (type === 'stop') {
    ctx.beginPath();
    const r = 20;
    const angleOffset = Math.PI / 8;
    for (let i = 0; i < 8; i++) {
      const angle = angleOffset + i * (Math.PI / 4);
      ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
    }
    ctx.closePath();
    ctx.fillStyle = '#DC2626';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = jurisdiction === 'qc' ? 'bold 8.5px sans-serif' : 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(jurisdiction === 'qc' ? 'ARRÊT' : 'STOP', 0, 1);
  } else if (speedValue && isNorthAmerica) {
    // North American rectangular white MAXIMUM speed plate
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-16, -22, 32, 42, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#111827';
    ctx.font = 'bold 5.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MAXIMUM', 0, -13);

    ctx.font = speedValue.length >= 3 ? 'bold 13px sans-serif' : 'bold 16px sans-serif';
    ctx.fillText(speedValue, 0, 5);
  } else if (speedValue) {
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#DC2626';
    ctx.stroke();

    ctx.fillStyle = '#111827';
    ctx.font = speedValue.length >= 3 ? 'bold 13px sans-serif' : 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(speedValue, 0, 1);
  } else if (type === 'no_entry') {
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#DC2626';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-14, -4, 28, 8);
  } else if (type === 'no_overtaking') {
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#DC2626';
    ctx.stroke();

    ctx.fillStyle = '#1F2937';
    ctx.fillRect(2, -8, 8, 14);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(-10, -8, 8, 14);
  } else if (type === 'end_no_overtaking') {
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#111827';
    ctx.stroke();

    ctx.fillStyle = '#9CA3AF';
    ctx.fillRect(2, -8, 8, 14);
    ctx.fillRect(-10, -8, 8, 14);

    ctx.beginPath();
    ctx.moveTo(-12, 12);
    ctx.lineTo(12, -12);
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 3.5;
    ctx.stroke();
  } else if (type === 'yield') {
    ctx.beginPath();
    const r = 21;
    ctx.moveTo(0, r);
    ctx.lineTo(-r * 0.9, -r * 0.65);
    ctx.lineTo(r * 0.9, -r * 0.65);
    ctx.closePath();

    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#DC2626';
    ctx.stroke();
  } else {
    // Danger triangles
    ctx.beginPath();
    const r = 21;
    ctx.moveTo(0, -r);
    ctx.lineTo(r, r * 0.85);
    ctx.lineTo(-r, r * 0.85);
    ctx.closePath();

    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#DC2626';
    ctx.stroke();

    ctx.fillStyle = '#111827';
    if (type === 'danger_school') {
      ctx.beginPath();
      ctx.arc(-5, 0, 2.5, 0, Math.PI * 2);
      ctx.arc(5, 4, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'danger_pedestrian') {
      ctx.beginPath();
      ctx.arc(0, -4, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-2, -1, 4, 9);
    } else if (type === 'danger_general') {
      ctx.font = 'bold 19px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', 0, 5);
    } else if (type === 'priority_right') {
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#111827';
      ctx.beginPath();
      ctx.moveTo(-5, -2);
      ctx.lineTo(5, 8);
      ctx.moveTo(5, -2);
      ctx.lineTo(-5, 8);
      ctx.stroke();
    }
  }

  ctx.restore();
};

export const drawTrafficLight = (
  ctx: CanvasRenderingContext2D,
  y: number,
  state: 'green' | 'yellow' | 'red'
) => {
  ctx.save();

  // Overhead gantry
  ctx.fillStyle = '#181B21';
  ctx.fillRect(-ROAD_WIDTH / 2 - 20, y - 96, ROAD_WIDTH + 40, 12);

  // Side poles
  ctx.fillStyle = '#3F4654';
  ctx.fillRect(-ROAD_WIDTH / 2 - 20, y - 96, 8, 96);
  ctx.fillRect(ROAD_WIDTH / 2 + 12, y - 96, 8, 96);

  // Stop line on asphalt
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.fillRect(-ROAD_WIDTH / 2 + 8, y, ROAD_WIDTH - 16, 8);

  const boxW = 78;
  const boxH = 28;
  const boxX = -boxW / 2;
  const boxY = y - 88;

  ctx.fillStyle = '#111317';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = '#3D4554';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  const radius = 7.5;
  const spacing = 24;
  const lights: Array<{ active: boolean; on: string; off: string }> = [
    { active: state === 'red', on: '#EF4444', off: '#451212' },
    { active: state === 'yellow', on: '#F59E0B', off: '#452A0A' },
    { active: state === 'green', on: '#10B981', off: '#0B3B2B' },
  ];

  lights.forEach((light, index) => {
    ctx.beginPath();
    ctx.arc(boxX + 15 + spacing * index, boxY + boxH / 2, radius, 0, Math.PI * 2);
    ctx.fillStyle = light.active ? light.on : light.off;
    if (light.active) {
      ctx.shadowColor = light.on;
      ctx.shadowBlur = 14;
    }
    ctx.fill();
    ctx.shadowBlur = 0;
  });

  ctx.restore();
};

export const drawCar = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  indicators: IndicatorState,
  braking: boolean,
  headlights: boolean,
  isPlayer: boolean,
  weather: WeatherCondition,
  hornAnimationFrame = 0,
  facingDown = false
) => {
  ctx.save();
  ctx.translate(x, y);
  if (facingDown) {
    ctx.rotate(Math.PI);
  }

  // Horn pulse rings
  if (hornAnimationFrame > 0 && isPlayer) {
    ctx.save();
    const intensity = hornAnimationFrame / 30;
    const expansion = (1 - intensity) * 70;
    ctx.strokeStyle = `rgba(241, 243, 245, ${intensity * 0.85})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -CAR_HEIGHT / 2, 18 + expansion, -Math.PI * 0.82, -Math.PI * 0.18);
    ctx.stroke();
    ctx.restore();
  }

  // Headlight beams
  if (headlights || weather !== 'sunny') {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const beamLength = weather === 'foggy' ? 220 : 340;
    const beamIntensity = weather === 'sunny' ? 0.22 : 0.45;

    const beamGradient = ctx.createLinearGradient(0, -CAR_HEIGHT / 2 + 4, 0, -beamLength);
    beamGradient.addColorStop(0, `rgba(255, 250, 220, ${beamIntensity})`);
    beamGradient.addColorStop(1, 'rgba(255, 250, 220, 0)');
    ctx.fillStyle = beamGradient;

    ctx.beginPath();
    ctx.moveTo(-14, -CAR_HEIGHT / 2 + 4);
    ctx.lineTo(-52, -beamLength);
    ctx.lineTo(0, -beamLength);
    ctx.lineTo(-4, -CAR_HEIGHT / 2 + 4);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(14, -CAR_HEIGHT / 2 + 4);
    ctx.lineTo(52, -beamLength);
    ctx.lineTo(0, -beamLength);
    ctx.lineTo(4, -CAR_HEIGHT / 2 + 4);
    ctx.fill();
    ctx.restore();
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 2, CAR_WIDTH / 2 + 3, CAR_HEIGHT / 2 + 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wheels
  ctx.fillStyle = '#111317';
  const wheelW = 7;
  const wheelH = 15;
  const wheelOffsetX = CAR_WIDTH / 2 - 2;
  ctx.fillRect(-wheelOffsetX - wheelW, -CAR_HEIGHT / 2 + 4, wheelW, wheelH);
  ctx.fillRect(wheelOffsetX, -CAR_HEIGHT / 2 + 4, wheelW, wheelH);
  ctx.fillRect(-wheelOffsetX - wheelW, CAR_HEIGHT / 2 - 19, wheelW, wheelH);
  ctx.fillRect(wheelOffsetX, CAR_HEIGHT / 2 - 19, wheelW, wheelH);

  // Side mirrors
  ctx.fillStyle = color;
  ctx.fillRect(-CAR_WIDTH / 2 - 4, -CAR_HEIGHT / 2 + 19, 4, 6);
  ctx.fillRect(CAR_WIDTH / 2, -CAR_HEIGHT / 2 + 19, 4, 6);

  // Body
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(-CAR_WIDTH / 2, -CAR_HEIGHT / 2, CAR_WIDTH, CAR_HEIGHT, 8);
  ctx.fill();

  // Roof shading
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.beginPath();
  ctx.roundRect(-CAR_WIDTH / 2 + 4, -CAR_HEIGHT / 2 + 12, CAR_WIDTH - 8, CAR_HEIGHT - 24, 5);
  ctx.fill();

  // Windshield & glass reflection
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(-CAR_WIDTH / 2 + 5, -CAR_HEIGHT / 2 + 17, CAR_WIDTH - 10, 14);
  ctx.fillStyle = 'rgba(226, 232, 240, 0.22)';
  ctx.beginPath();
  ctx.moveTo(-CAR_WIDTH / 2 + 6, -CAR_HEIGHT / 2 + 18);
  ctx.lineTo(-CAR_WIDTH / 2 + 16, -CAR_HEIGHT / 2 + 18);
  ctx.lineTo(-CAR_WIDTH / 2 + 10, -CAR_HEIGHT / 2 + 30);
  ctx.lineTo(-CAR_WIDTH / 2 + 6, -CAR_HEIGHT / 2 + 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(-CAR_WIDTH / 2 + 6, CAR_HEIGHT / 2 - 16, CAR_WIDTH - 12, 9);

  // Front headlights
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(-CAR_WIDTH / 2 + 4, -CAR_HEIGHT / 2 + 1, 9, 4);
  ctx.fillRect(CAR_WIDTH / 2 - 13, -CAR_HEIGHT / 2 + 1, 9, 4);

  // Rear brake lights
  ctx.fillStyle = braking ? '#EF4444' : '#7F1D1D';
  if (braking) {
    ctx.shadowColor = '#EF4444';
    ctx.shadowBlur = 12;
  }
  ctx.fillRect(-CAR_WIDTH / 2 + 4, CAR_HEIGHT / 2 - 5, 9, 4);
  ctx.fillRect(CAR_WIDTH / 2 - 13, CAR_HEIGHT / 2 - 5, 9, 4);
  ctx.shadowBlur = 0;

  // Turn indicators
  if (indicators !== 'off' && Math.floor(Date.now() / 320) % 2 === 0) {
    ctx.fillStyle = '#F59E0B';
    ctx.shadowColor = '#F59E0B';
    ctx.shadowBlur = 10;
    if (indicators === 'left') {
      ctx.fillRect(-CAR_WIDTH / 2 - 2, -CAR_HEIGHT / 2 + 2, 4, 8);
      ctx.fillRect(-CAR_WIDTH / 2 - 2, CAR_HEIGHT / 2 - 10, 4, 8);
    } else {
      ctx.fillRect(CAR_WIDTH / 2 - 2, -CAR_HEIGHT / 2 + 2, 4, 8);
      ctx.fillRect(CAR_WIDTH / 2 - 2, CAR_HEIGHT / 2 - 10, 4, 8);
    }
    ctx.shadowBlur = 0;
  }

  ctx.restore();
};

export const drawScenery = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  type: 'tree' | 'bush'
) => {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.beginPath();
  ctx.ellipse(4, 6, 20, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  if (type === 'tree') {
    ctx.fillStyle = '#4B5563';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#166534';
    ctx.beginPath();
    ctx.arc(0, -10, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#15803D';
    ctx.beginPath();
    ctx.arc(-5, -14, 14, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#14532D';
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.arc(9, 4, 11, 0, Math.PI * 2);
    ctx.arc(-9, 4, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
};

export const drawPedestrian = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  state: 'waiting' | 'crossing' | 'done'
) => {
  if (state === 'done') return;

  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(2, 12, 8, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FBBF24';
  ctx.beginPath();
  ctx.arc(0, -10, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = state === 'crossing' ? '#2563EB' : '#64748B';
  ctx.fillRect(-5, -4, 10, 14);

  ctx.fillStyle = '#1E293B';
  if (state === 'crossing') {
    const legOffset = Math.sin(Date.now() / 100) * 3;
    ctx.fillRect(-4, 10, 3, 8 + legOffset);
    ctx.fillRect(1, 10, 3, 8 - legOffset);
  } else {
    ctx.fillRect(-4, 10, 3, 8);
    ctx.fillRect(1, 10, 3, 8);
  }

  ctx.restore();
};

export const drawCrossing = (ctx: CanvasRenderingContext2D, y: number, roadWidth: number) => {
  ctx.save();
  const stripeWidth = 28;
  const stripeHeight = 10;
  const gap = 14;
  const numStripes = Math.floor((roadWidth - 20) / (stripeWidth + gap));
  const startX = -roadWidth / 2 + 16;

  ctx.fillStyle = 'rgba(241, 243, 245, 0.9)';
  for (let i = 0; i < numStripes; i++) {
    ctx.fillRect(startX + i * (stripeWidth + gap), y - stripeHeight / 2, stripeWidth, stripeHeight);
  }
  ctx.restore();
};

export const drawStopPavementLine = (
  ctx: CanvasRenderingContext2D,
  y: number,
  jurisdiction: Jurisdiction = 'qc'
) => {
  ctx.save();
  // White stop bar across right-hand travel lanes
  ctx.fillStyle = 'rgba(241, 245, 249, 0.92)';
  ctx.fillRect(-ROAD_WIDTH / 6 + 6, y, (ROAD_WIDTH * 2) / 3 - 14, 7);

  ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(jurisdiction === 'qc' ? 'ARRÊT' : 'STOP', ROAD_WIDTH / 6, y + 14);
  ctx.restore();
};

export const drawSchoolBus = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  flashingActive: boolean,
  jurisdiction: Jurisdiction = 'qc'
) => {
  ctx.save();
  ctx.translate(x, y);

  const busW = 50;
  const busH = 112;

  // Red 5m stopping zone behind bus when flashing
  if (flashingActive) {
    ctx.fillStyle = 'rgba(220, 38, 38, 0.16)';
    ctx.fillRect(-ROAD_WIDTH / 2 - x + 8, busH / 2 + 4, ROAD_WIDTH - 16, 75);
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(-ROAD_WIDTH / 2 - x + 8, busH / 2 + 78);
    ctx.lineTo(ROAD_WIDTH / 2 - x - 8, busH / 2 + 78);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.roundRect(-busW / 2 - 2, -busH / 2 + 3, busW + 4, busH + 4, 8);
  ctx.fill();

  // Yellow body
  ctx.fillStyle = '#EAB308';
  ctx.beginPath();
  ctx.roundRect(-busW / 2, -busH / 2, busW, busH, 7);
  ctx.fill();
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Roof escape hatches
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.fillRect(-10, -24, 20, 14);
  ctx.fillRect(-10, 12, 20, 14);

  // Windshield
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(-busW / 2 + 5, -busH / 2 + 8, busW - 10, 14);

  // Label
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 8px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(jurisdiction === 'qc' ? 'ÉCOLIERS' : 'SCHOOL', 0, 44);

  // Flashing red alternating beacons + stop arm
  if (flashingActive) {
    const phase = Math.floor(Date.now() / 240) % 2 === 0;
    ctx.fillStyle = phase ? '#EF4444' : '#7F1D1D';
    ctx.shadowColor = '#EF4444';
    ctx.shadowBlur = phase ? 16 : 0;
    ctx.beginPath();
    ctx.arc(-14, busH / 2 - 4, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = !phase ? '#EF4444' : '#7F1D1D';
    ctx.shadowBlur = !phase ? 16 : 0;
    ctx.beginPath();
    ctx.arc(14, busH / 2 - 4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Extended left red STOP arm
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-busW / 2 - 12, -22, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
};

export const drawEmergencyVehicle = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
  ctx.save();
  ctx.translate(x, y);

  // Safety buffer corridor zone on adjacent right lane
  ctx.fillStyle = 'rgba(59, 130, 246, 0.14)';
  ctx.fillRect(-105, -85, 82, 170);
  ctx.strokeStyle = 'rgba(96, 165, 250, 0.75)';
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 5]);
  ctx.strokeRect(-105, -85, 82, 170);
  ctx.setLineDash([]);

  // Cruiser body
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.roundRect(-20, -36, 40, 72, 7);
  ctx.fill();
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(-18, -14, 36, 26);

  // Windshield
  ctx.fillStyle = '#334155';
  ctx.fillRect(-15, -24, 30, 10);

  // Alternating Red/Blue Lightbar
  const phase = Math.floor(Date.now() / 160) % 2 === 0;
  ctx.fillStyle = phase ? '#EF4444' : '#3B82F6';
  ctx.shadowColor = phase ? '#EF4444' : '#3B82F6';
  ctx.shadowBlur = 18;
  ctx.fillRect(-14, -4, 13, 6);

  ctx.fillStyle = phase ? '#3B82F6' : '#EF4444';
  ctx.shadowColor = phase ? '#3B82F6' : '#EF4444';
  ctx.fillRect(1, -4, 13, 6);
  ctx.shadowBlur = 0;

  ctx.restore();
};
