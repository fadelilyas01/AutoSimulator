import { WeatherCondition } from '../types';

interface PrecipitationParticle {
  x: number;
  y: number;
  length: number;
  speed: number;
  radius: number;
  drift: number;
}

const particles: PrecipitationParticle[] = [];

export const initWeather = (width: number) => {
  particles.length = 0;
  for (let i = 0; i < 110; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * 800,
      length: 10 + Math.random() * 18,
      speed: 12 + Math.random() * 10,
      radius: 1.5 + Math.random() * 2.5,
      drift: (Math.random() - 0.5) * 1.4,
    });
  }
};

export const drawWeather = (
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  condition: WeatherCondition,
  gameSpeed: number
) => {
  const width = canvas.width;
  const height = canvas.height;

  if (condition === 'sunny') return;
  if (particles.length === 0) initWeather(width);

  if (condition === 'rainy') {
    ctx.fillStyle = 'rgba(10, 20, 40, 0.22)';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(148, 197, 255, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();

    particles.forEach((p) => {
      p.y += p.speed;
      p.x -= gameSpeed * 0.08;

      if (p.y > height) {
        p.y = -20;
        p.x = Math.random() * width;
      }
      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;

      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - gameSpeed * 0.04, p.y + p.length);
    });

    ctx.stroke();
  } else if (condition === 'snowy') {
    // Cool winter atmosphere overlay
    ctx.fillStyle = 'rgba(203, 213, 225, 0.14)';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
    particles.forEach((p) => {
      p.y += p.speed * 0.26 + gameSpeed * 0.04;
      p.x += p.drift;

      if (p.y > height) {
        p.y = -10;
        p.x = Math.random() * width;
      }
      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (condition === 'foggy') {
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, 'rgba(203, 213, 225, 0.72)');
    gradient.addColorStop(1, 'rgba(203, 213, 225, 0.28)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }
};
