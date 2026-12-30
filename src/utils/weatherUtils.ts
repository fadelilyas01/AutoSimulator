import { WeatherCondition } from '../types';

interface RainDrop {
    x: number;
    y: number;
    length: number;
    speed: number;
}

const rainDrops: RainDrop[] = [];

export const initWeather = (width: number) => {
    if (rainDrops.length === 0) {
        for (let i = 0; i < 100; i++) {
            rainDrops.push({
                x: Math.random() * width,
                y: Math.random() * -600,
                length: 10 + Math.random() * 20,
                speed: 15 + Math.random() * 10
            });
        }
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

    if (condition === 'rainy') {
        // Dark Overlay
        ctx.fillStyle = 'rgba(0, 0, 20, 0.2)';
        ctx.fillRect(0, 0, width, height);

        // Raindrops
        if (rainDrops.length === 0) initWeather(width);

        ctx.strokeStyle = 'rgba(150, 180, 255, 0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath();

        rainDrops.forEach(drop => {
            drop.y += drop.speed;
            drop.x -= (gameSpeed * 0.1); // Wind effect

            if (drop.y > height) {
                drop.y = -20;
                drop.x = Math.random() * width;
            }
            if (drop.x < 0) drop.x = width;
            if (drop.x > width) drop.x = 0;

            ctx.moveTo(drop.x, drop.y);
            ctx.lineTo(drop.x - (gameSpeed * 0.05), drop.y + drop.length);
        });

        ctx.stroke();
    }
    else if (condition === 'foggy') {
        // Fog Overlay
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, 'rgba(200, 210, 220, 0.8)');
        gradient.addColorStop(1, 'rgba(200, 210, 220, 0.4)');

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
    }
};
