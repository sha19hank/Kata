import { useEffect, useRef } from 'react';

interface Ripple {
  x: number;
  y: number;
  startTime: number;
}

interface HoloMosaicProps {
  className?: string;
  tileSize?: number;
}

/**
 * Interactive holographic mosaic canvas background tuned to Karyakram's
 * Slate + Indigo + Emerald palette. Supports cursor-proximity prism glow,
 * click-wave ripples, and reduced-motion accessibility.
 */
export function HoloMosaic({ className = '', tileSize = 36 }: HoloMosaicProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });
  const ripplesRef = useRef<Ripple[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let animationId = 0;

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

    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (observer && canvas.parentElement) {
      observer.observe(canvas.parentElement);
    }
    window.addEventListener('resize', resize);

    const drawFrame = (nowMs: number) => {
      if (width === 0 || height === 0) {
        if (!prefersReducedMotion) {
          animationId = requestAnimationFrame(drawFrame);
        }
        return;
      }

      ctx.clearRect(0, 0, width, height);

      const cols = Math.ceil(width / tileSize) + 1;
      const rows = Math.ceil(height / tileSize) + 1;
      const t = nowMs * 0.001;
      const pointer = pointerRef.current;

      // Prune finished click ripples (> 1.4s)
      ripplesRef.current = ripplesRef.current.filter((r) => nowMs - r.startTime < 1400);

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const x = col * tileSize;
          const y = row * tileSize;
          const cx = x + tileSize * 0.5;
          const cy = y + tileSize * 0.5;

          // Deterministic phase per tile for subtle holographic mosaic shimmer
          const seed = Math.sin(col * 12.9898 + row * 78.233) * 43758.5453;
          const hash = seed - Math.floor(seed);
          const wave = Math.sin(t * 1.1 + col * 0.45 + row * 0.35 + hash * 6.28);

          // Cursor proximity boost
          let cursorBoost = 0;
          if (pointer.active) {
            const dx = cx - pointer.x;
            const dy = cy - pointer.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 190) {
              cursorBoost = Math.pow(1 - dist / 190, 2);
            }
          }

          // Click wave ripple boost
          let rippleBoost = 0;
          for (const ripple of ripplesRef.current) {
            const elapsed = (nowMs - ripple.startTime) / 1000;
            const radius = elapsed * 320;
            const dx = cx - ripple.x;
            const dy = cy - ripple.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const band = Math.abs(dist - radius);
            if (band < 60) {
              rippleBoost = Math.max(
                rippleBoost,
                (1 - band / 60) * Math.max(0, 1 - elapsed / 1.4),
              );
            }
          }

          const intensity = Math.min(
            1,
            0.09 + (wave * 0.5 + 0.5) * 0.14 + cursorBoost * 0.58 + rippleBoost * 0.55,
          );

          // Palette shift across Indigo (#4f46e5 / #818cf8), Slate-Blue (#334155), and Emerald (#10b981)
          const spectrum = (wave * 0.5 + 0.5 + cursorBoost * 0.4 + hash * 0.3) % 1;
          let r = 79;
          let g = 70;
          let b = 229;
          if (spectrum > 0.72) {
            // Emerald accent facets
            r = 16;
            g = 185;
            b = 129;
          } else if (spectrum > 0.38) {
            // Bright soft indigo-violet
            r = 129;
            g = 140;
            b = 248;
          }

          const inset = 1.5;
          const size = tileSize - inset * 2;

          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(intensity * 0.42).toFixed(3)})`;
          ctx.fillRect(x + inset, y + inset, size, size);

          // Subtle diagonal holographic facet glint on brighter tiles
          if (intensity > 0.28) {
            ctx.fillStyle = `rgba(255, 255, 255, ${((intensity - 0.25) * 0.14).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(x + inset, y + inset);
            ctx.lineTo(x + inset + size, y + inset);
            ctx.lineTo(x + inset, y + inset + size * 0.65);
            ctx.closePath();
            ctx.fill();
          }

          // Crisp tile border
          ctx.strokeStyle = `rgba(148, 163, 184, ${(0.07 + cursorBoost * 0.25).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.strokeRect(x + inset, y + inset, size, size);
        }
      }

      if (!prefersReducedMotion) {
        animationId = requestAnimationFrame(drawFrame);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      pointerRef.current = { x, y, active: inside };
    };

    const handlePointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && y >= 0 && x <= rect.width && y <= rect.height) {
        ripplesRef.current.push({ x, y, startTime: performance.now() });
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    animationId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(animationId);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [tileSize]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}

