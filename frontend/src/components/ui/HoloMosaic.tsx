import { useEffect, useRef } from 'react';

export interface HoloMosaicProps {
  color?: string;
  metalColor?: string;
  spectrum?: 'full' | 'indigo';
  tileSize?: number;
  gap?: number;
  scatter?: number;
  tilt?: number;
  saturation?: number;
  intensity?: number;
  ripple?: number;
  glitter?: number;
  sheen?: number;
  grain?: number;
  speed?: number;
  intro?: boolean;
  mouseInteraction?: boolean;
  flipOnClick?: boolean;
  className?: string;
}

interface RippleWave {
  x: number;
  y: number;
  startTime: number;
}

interface TileFlip {
  col: number;
  row: number;
  startTime: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (clean.length === 6) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return [15, 23, 42];
}

export default function HoloMosaic({
  color = '#0f172a',
  metalColor = '#c7d2fe',
  spectrum = 'full',
  tileSize = 1,
  gap = 0.08,
  scatter = 0.3,
  tilt = 0.35,
  saturation = 0.14,
  intensity = 1.25,
  ripple = 0.6,
  glitter = 0.85,
  sheen = 0.8,
  grain = 0.08,
  speed = 0.5,
  intro = true,
  mouseInteraction = true,
  flipOnClick = true,
  className = '',
}: HoloMosaicProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });
  const ripplesRef = useRef<RippleWave[]>([]);
  const flipsRef = useRef<TileFlip[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const baseRgb = hexToRgb(color);
    const metalRgb = hexToRgb(metalColor);
    const pixelTileSize = Math.max(24, Math.round(tileSize * 42));
    const mountTime = performance.now();

    let width = 0;
    let height = 0;
    let animId = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (observer && canvas.parentElement) observer.observe(canvas.parentElement);
    window.addEventListener('resize', resize);

    const draw = (nowMs: number) => {
      if (width === 0 || height === 0) {
        if (!prefersReducedMotion) animId = requestAnimationFrame(draw);
        return;
      }

      ctx.fillStyle = `rgb(${baseRgb[0]}, ${baseRgb[1]}, ${baseRgb[2]})`;
      ctx.fillRect(0, 0, width, height);

      const cols = Math.ceil(width / pixelTileSize) + 1;
      const rows = Math.ceil(height / pixelTileSize) + 1;
      const t = nowMs * 0.001 * speed;
      const elapsedIntro = (nowMs - mountTime) * 0.001;
      const pointer = pointerRef.current;

      ripplesRef.current = ripplesRef.current.filter((r) => nowMs - r.startTime < 1500);
      flipsRef.current = flipsRef.current.filter((f) => nowMs - f.startTime < 750);

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const seed = Math.sin(col * 12.9898 + row * 78.233) * 43758.5453;
          const hash = seed - Math.floor(seed);

          // Staggered intro flip-in animation
          let introScale = 1;
          if (intro && !prefersReducedMotion && elapsedIntro < 1.6) {
            const delay = (col * 0.03 + row * 0.04 + hash * 0.2);
            const prog = Math.max(0, Math.min(1, (elapsedIntro - delay) / 0.45));
            introScale = Math.abs(Math.cos((1 - prog) * Math.PI * 0.5));
          }

          // Click flip scale for clicked tile
          let clickScale = 1;
          for (const flip of flipsRef.current) {
            if (flip.col === col && flip.row === row) {
              const prog = (nowMs - flip.startTime) / 750;
              clickScale = Math.max(0.08, Math.abs(Math.cos(prog * Math.PI)));
            }
          }

          const x = col * pixelTileSize;
          const y = row * pixelTileSize;
          const cx = x + pixelTileSize * 0.5;
          const cy = y + pixelTileSize * 0.5;

          const scatterPhase = (hash - 0.5) * scatter * 6.28;
          const wave = Math.sin(t * 1.4 + col * 0.42 + row * 0.36 + scatterPhase);

          let cursorBoost = 0;
          let tiltAngle = wave * tilt;
          if (mouseInteraction && pointer.active) {
            const dx = cx - pointer.x;
            const dy = cy - pointer.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 220) {
              cursorBoost = Math.pow(1 - dist / 220, 1.8);
              tiltAngle += (dx + dy) * 0.004 * tilt;
            }
          }

          let rippleBoost = 0;
          for (const rWave of ripplesRef.current) {
            const age = (nowMs - rWave.startTime) / 1000;
            const radius = age * 360;
            const dx = cx - rWave.x;
            const dy = cy - rWave.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const band = Math.abs(dist - radius);
            if (band < 68) {
              rippleBoost = Math.max(
                rippleBoost,
                (1 - band / 68) * Math.max(0, 1 - age / 1.5) * ripple,
              );
            }
          }

          // Sweeping diagonal metallic sheen band
          const sheenPos = ((t * 140) % (width + height + 240)) - 120;
          const diagDist = Math.abs(cx + cy * 0.65 - sheenPos);
          const sheenBand = diagDist < 150 ? (1 - diagDist / 150) * sheen * 0.35 : 0;

          const energy = Math.min(
            1.4,
            (0.14 + (wave * 0.5 + 0.5) * 0.16 + cursorBoost * 0.65 + rippleBoost * 0.75 + sheenBand) *
              intensity,
          );

          // Blend metallic Slate-Indigo-Emerald spectrum keeping current color scheme
          const bandVal = (wave * 0.5 + 0.5 + tiltAngle * 0.3 + hash * 0.28 + cursorBoost * 0.35) % 1;
          let accentR = 79;
          let accentG = 70;
          let accentB = 229;
          if (spectrum === 'full' && bandVal > 0.74) {
            // Emerald facet
            accentR = 16;
            accentG = 185;
            accentB = 129;
          } else if (bandVal > 0.4) {
            // Soft lavender-indigo
            accentR = 129;
            accentG = 140;
            accentB = 248;
          }

          const satWeight = Math.min(1, 0.35 + saturation * 2.5);
          const tileR = Math.round(metalRgb[0] * (1 - satWeight) + accentR * satWeight);
          const tileG = Math.round(metalRgb[1] * (1 - satWeight) + accentG * satWeight);
          const tileB = Math.round(metalRgb[2] * (1 - satWeight) + accentB * satWeight);

          const pad = pixelTileSize * Math.min(0.25, gap * 0.85);
          const drawW = (pixelTileSize - pad * 2) * introScale * clickScale;
          const drawH = (pixelTileSize - pad * 2) * introScale;
          const drawX = cx - drawW * 0.5;
          const drawY = cy - drawH * 0.5;

          if (drawW > 1 && drawH > 1) {
            ctx.fillStyle = `rgba(${tileR}, ${tileG}, ${tileB}, ${Math.min(0.45, energy * 0.24).toFixed(3)})`;
            ctx.fillRect(drawX, drawY, drawW, drawH);

            // Metallic diagonal bevel highlight
            if (energy > 0.24) {
              ctx.fillStyle = `rgba(${metalRgb[0]}, ${metalRgb[1]}, ${metalRgb[2]}, ${Math.min(0.22, energy * 0.11).toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(drawX, drawY);
              ctx.lineTo(drawX + drawW, drawY);
              ctx.lineTo(drawX, drawY + drawH * 0.65);
              ctx.closePath();
              ctx.fill();
            }

            // Glitter sparkle micro-points
            if (glitter > 0 && hash > 0.86 && energy > 0.28) {
              const sparkleAlpha =
                (Math.sin(t * 4.5 + hash * 40) * 0.5 + 0.5) * glitter * 0.55;
              ctx.fillStyle = `rgba(224, 231, 255, ${sparkleAlpha.toFixed(3)})`;
              ctx.fillRect(drawX + drawW * (0.2 + hash * 0.5), drawY + drawH * 0.28, 2, 2);
            }

            // Crisp tile outline
            ctx.strokeStyle = `rgba(148, 163, 184, ${(0.08 + cursorBoost * 0.24).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.strokeRect(drawX, drawY, drawW, drawH);
          }
        }
      }

      // Subtle tactile film grain overlay
      if (grain > 0 && !prefersReducedMotion) {
        const grainCount = Math.floor((width * height) / 2600);
        ctx.fillStyle = `rgba(255, 255, 255, ${(grain * 0.45).toFixed(3)})`;
        for (let i = 0; i < grainCount; i += 1) {
          const gx = ((Math.sin(i * 91.7 + t * 13) * 0.5 + 0.5) * width);
          const gy = ((Math.cos(i * 53.3 + t * 9) * 0.5 + 0.5) * height);
          ctx.fillRect(gx, gy, 1.2, 1.2);
        }
      }

      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(draw);
      }
    };

    const handleMove = (e: PointerEvent) => {
      if (!mouseInteraction) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      pointerRef.current = {
        x,
        y,
        active: x >= 0 && y >= 0 && x <= rect.width && y <= rect.height,
      };
    };

    const handleDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && y >= 0 && x <= rect.width && y <= rect.height) {
        if (ripple > 0) {
          ripplesRef.current.push({ x, y, startTime: performance.now() });
        }
        if (flipOnClick) {
          flipsRef.current.push({
            col: Math.floor(x / pixelTileSize),
            row: Math.floor(y / pixelTileSize),
            startTime: performance.now(),
          });
        }
      }
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
    };
  }, [
    color,
    metalColor,
    spectrum,
    tileSize,
    gap,
    scatter,
    tilt,
    saturation,
    intensity,
    ripple,
    glitter,
    sheen,
    grain,
    speed,
    intro,
    mouseInteraction,
    flipOnClick,
  ]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
