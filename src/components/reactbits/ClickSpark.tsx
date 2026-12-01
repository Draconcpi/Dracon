'use client';

import { useEffect, useRef } from 'react';

interface ClickSparkProps {
  colors?: string[];
  sparkSize?: number;
  sparkRadius?: number;
  sparkCount?: number;
  /** Milliseconds. */
  duration?: number;
}

interface Spark {
  x: number;
  y: number;
  angle: number;
  reach: number;
  spin: number;
  color: string;
  start: number;
}

interface Ring {
  x: number;
  y: number;
  color: string;
  start: number;
}

const EMBER_AND_STARLIGHT = ['#fdba74', '#f5d0fe', '#c084fc', '#fff7ed'];
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** Four-pointed star with pinched waist. */
function starPath(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, rotation: number) {
  const pinch = radius * 0.2;
  ctx.beginPath();
  ctx.moveTo(x + Math.cos(rotation) * radius, y + Math.sin(rotation) * radius);
  for (let i = 1; i <= 4; i++) {
    const a = rotation + (i * Math.PI) / 2;
    const mid = a - Math.PI / 4;
    ctx.quadraticCurveTo(x + Math.cos(mid) * pinch, y + Math.sin(mid) * pinch, x + Math.cos(a) * radius, y + Math.sin(a) * radius);
  }
  ctx.closePath();
}

/**
 * Adapted from React Bits "ClickSpark": every click scatters little four-point stars and a ripple.
 * One fixed viewport canvas listens on the window, so the whole site sparkles without wrapping it.
 */
export default function ClickSpark({
  colors = EMBER_AND_STARLIGHT,
  sparkSize = 9,
  sparkRadius = 54,
  sparkCount = 10,
  duration = 700,
}: ClickSparkProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let sparks: Spark[] = [];
    let rings: Ring[] = [];
    let raf = 0;
    let ratio = 1;

    const resize = () => {
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * ratio);
      canvas.height = Math.round(window.innerHeight * ratio);
    };

    const draw = (now: number) => {
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      rings = rings.filter((ring) => {
        const p = (now - ring.start) / (duration * 0.8);
        if (p >= 1) return false;
        ctx.globalAlpha = Math.pow(1 - p, 2) * 0.7;
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 1.5 * (1 - p) + 0.4;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, 4 + sparkRadius * 0.75 * easeOut(p), 0, Math.PI * 2);
        ctx.stroke();
        return true;
      });

      sparks = sparks.filter((spark) => {
        const p = (now - spark.start) / duration;
        if (p >= 1) return false;
        const distance = sparkRadius * spark.reach * easeOut(p);
        const x = spark.x + Math.cos(spark.angle) * distance;
        // A touch of gravity so the stardust settles
        const y = spark.y + Math.sin(spark.angle) * distance + 14 * p * p;
        const radius = sparkSize * Math.pow(Math.sin(Math.PI * Math.min(1, p * 1.1)), 0.7);
        if (radius <= 0.1) return true;
        ctx.globalAlpha = 1 - p * p;
        ctx.fillStyle = spark.color;
        ctx.shadowColor = spark.color;
        ctx.shadowBlur = 10;
        starPath(ctx, x, y, radius, spark.angle + spark.spin * p * Math.PI);
        ctx.fill();
        ctx.shadowBlur = 0;
        return true;
      });

      ctx.globalAlpha = 1;
      raf = sparks.length || rings.length ? requestAnimationFrame(draw) : 0;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const now = performance.now();
      const offset = Math.floor(Math.random() * colors.length);
      for (let i = 0; i < sparkCount; i++) {
        sparks.push({
          x: event.clientX,
          y: event.clientY,
          angle: (i / sparkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.5,
          reach: 0.7 + Math.random() * 0.6,
          spin: Math.random() - 0.5,
          color: colors[(i + offset) % colors.length],
          start: now,
        });
      }
      rings.push({ x: event.clientX, y: event.clientY, color: colors[offset], start: now });
      if (!raf) raf = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [colors, sparkSize, sparkRadius, sparkCount, duration]);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-[120] h-full w-full" />;
}
